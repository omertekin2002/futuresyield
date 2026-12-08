#!/usr/bin/env python3
"""Build the static TRY-denominated VIOP market snapshot used by the dashboard."""

from __future__ import annotations

import argparse
import calendar
import json
import math
import re
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from dataclasses import dataclass
from datetime import date, datetime, timedelta, timezone
from functools import lru_cache
from importlib.metadata import version
from pathlib import Path
from typing import Any

if __package__:
    from . import tradingview_screener_stub
    from .market_calendar import ISTANBUL, market_closures, session_date
    from .snapshot_schema import validate_snapshot
else:  # run as `python scripts/update_data.py`
    import tradingview_screener_stub
    from market_calendar import ISTANBUL, market_closures, session_date
    from snapshot_schema import validate_snapshot

# borsapy imports tradingview_screener at load time; the package is gone from
# PyPI, so stand in for it when it isn't installed (the scanner is never used).
tradingview_screener_stub.install()

import borsapy as bp  # noqa: E402  (must follow the placeholder)


TROY_OUNCE_GRAMS = 31.1034768
# The spot trend is measured over each of these windows (calendar days), and
# the projection uses whichever gives the highest daily appreciation.
SPOT_TREND_LOOKBACKS = (365, 180, 30)
# borsapy's intraday spot bars, each stamped with its start.
SPOT_BAR = timedelta(minutes=15)


@dataclass(frozen=True)
class MarketConfig:
    """Describe one spot/futures market and its upstream symbol conventions."""

    key: str
    pair: str
    futures_symbol: str
    table_symbol: str
    spot_asset: str
    base_asset: str
    spot_unit: str
    curve_unit: str
    price_digits: int
    intraday_spot: bool = True
    # Base-asset units per futures contract. Markets that set it also get the
    # spot-trend projection and the expected profit of a short at the bid.
    contract_size: int | None = None


MARKET_CONFIGS = (
    MarketConfig(
        key="USDTRY",
        pair="USD/TRY",
        futures_symbol="USDTRY",
        table_symbol="USDTRY",
        spot_asset="USD",
        base_asset="USD",
        spot_unit="TRY per USD",
        curve_unit="TRY / USD",
        price_digits=4,
        contract_size=1_000,
    ),
    MarketConfig(
        key="EURTRY",
        pair="EUR/TRY",
        futures_symbol="EURTRY",
        table_symbol="EURTRY",
        spot_asset="EUR",
        base_asset="EUR",
        spot_unit="TRY per EUR",
        curve_unit="TRY / EUR",
        price_digits=4,
    ),
    MarketConfig(
        key="XAUTRY",
        pair="XAU/TRY",
        futures_symbol="XAUTRY",
        table_symbol="XAUTRYM",
        spot_asset="gram-altin",
        base_asset="XAU",
        spot_unit="TRY per gram",
        curve_unit="TRY / GR XAU",
        price_digits=2,
        intraday_spot=False,
    ),
)
MARKETS = {market.key: market for market in MARKET_CONFIGS}
DEFAULT_MARKET = MARKETS["USDTRY"]
MONTH_CODES = {
    "F": 1,
    "G": 2,
    "H": 3,
    "J": 4,
    "K": 5,
    "M": 6,
    "N": 7,
    "Q": 8,
    "U": 9,
    "V": 10,
    "X": 11,
    "Z": 12,
}
MONTH_TO_CODE = {month: code for code, month in MONTH_CODES.items()}


@lru_cache(maxsize=None)
def contract_pattern(futures_symbol: str) -> re.Pattern[str]:
    return re.compile(rf"^{re.escape(futures_symbol)}([FGHJKMNQUVXZ])(\d{{4}})$")


@lru_cache(maxsize=None)
def table_code_pattern(table_symbol: str) -> re.Pattern[str]:
    return re.compile(rf"^F_{re.escape(table_symbol)}(\d{{2}})(\d{{2}})$")


def finite_number(value: Any) -> float | None:
    """Return a JSON-safe float or None."""
    try:
        number = float(value)
    except (TypeError, ValueError):
        return None
    return number if math.isfinite(number) else None


def iso_timestamp(value: Any) -> str | None:
    """Normalize borsapy datetime and Unix timestamp values to Istanbul ISO time."""
    if value is None:
        return None

    parsed: datetime
    if isinstance(value, (int, float)):
        parsed = datetime.fromtimestamp(value, tz=timezone.utc)
    elif isinstance(value, datetime):
        parsed = value
    elif isinstance(value, str):
        try:
            parsed = datetime.fromisoformat(value)
        except ValueError:
            return None
    else:
        return None

    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=ISTANBUL)
    return parsed.astimezone(ISTANBUL).isoformat(timespec="seconds")


def maturity_date(year: int, month: int) -> date:
    """Calculate VİOP expiry: the month's final full domestic business day."""
    candidate = date(year, month, calendar.monthrange(year, month)[1])
    closures = market_closures(year)
    while candidate.weekday() >= 5 or candidate in closures:
        candidate -= timedelta(days=1)
    return candidate


def parse_contract_symbol(
    symbol: str,
    market: MarketConfig = DEFAULT_MARKET,
) -> tuple[int, int]:
    match = contract_pattern(market.futures_symbol).fullmatch(symbol.upper())
    if not match:
        raise ValueError(f"Unsupported {market.pair} contract symbol: {symbol}")
    month_code, year_text = match.groups()
    return int(year_text), MONTH_CODES[month_code]


def symbol_from_table_code(
    code: str,
    market: MarketConfig = DEFAULT_MARKET,
) -> str:
    match = table_code_pattern(market.table_symbol).fullmatch(code.upper())
    if not match:
        raise ValueError(f"Unsupported {market.pair} VİOP table code: {code}")
    month_text, short_year = match.groups()
    month = int(month_text)
    if month not in MONTH_TO_CODE:
        raise ValueError(f"Invalid month in VİOP table code: {code}")
    return f"{market.futures_symbol}{MONTH_TO_CODE[month]}20{short_year}"


def daily_yield_factor(
    contract_price: float | None,
    spot_price: float,
    days_left: int,
) -> float | None:
    """Return the gross daily factor: (contract / spot) ** (1 / days)."""
    if contract_price is None or contract_price <= 0 or spot_price <= 0 or days_left <= 0:
        return None
    return (contract_price / spot_price) ** (1 / days_left)


def compounded_yield_percent(factor: float | None, period_days: int) -> float | None:
    """Compound a gross daily factor and express the net result as a percentage.

    A factor too large to compound, such as a mis-scaled quote a day or two
    before expiry, gives None: one absurd quote must not stop the snapshot.
    """
    if factor is None or factor <= 0 or period_days <= 0:
        return None
    try:
        percent = (factor**period_days - 1) * 100
    except OverflowError:
        return None
    # Just under the overflow, the multiplication by 100 can still reach inf.
    return percent if math.isfinite(percent) else None


def projected_spot(
    spot_price: float | None,
    daily_factor: float | None,
    days: int,
) -> float | None:
    """Project spot forward: spot * daily_factor ** days."""
    if spot_price is None or daily_factor is None or days < 0:
        return None
    return spot_price * daily_factor**days


def short_expected_profit(
    bid: float | None,
    expected_spot: float | None,
    contract_size: int | None,
) -> float | None:
    """Return the TRY profit of one short sold at the bid and settled at expected spot."""
    if bid is None or expected_spot is None or contract_size is None:
        return None
    return (bid - expected_spot) * contract_size


def gold_try_per_gram(
    gold_usd_per_ounce: float | None,
    usd_try: float | None,
) -> float | None:
    """Convert ounce gold in USD to gram gold in TRY."""
    gold = finite_number(gold_usd_per_ounce)
    currency = finite_number(usd_try)
    if gold is None or currency is None or gold <= 0 or currency <= 0:
        return None
    return gold * currency / TROY_OUNCE_GRAMS


def bar_reading(frame: Any, position: int) -> dict[str, Any]:
    """Read one 15-minute bar with its day's open, high and low up to that bar.

    The day is the bar's own Istanbul date, so a bar read after midnight or at a
    weekend still opens and ranges over its own session's bars.
    """
    bar_at = frame.index[position]
    upto = frame.iloc[: position + 1]
    day = upto[upto.index.date == bar_at.date()]
    return {
        "at": bar_at,
        "close": finite_number(frame.iloc[position]["Close"]),
        "open": finite_number(day.iloc[0]["Open"]),
        "high": finite_number(day["High"].max()),
        "low": finite_number(day["Low"].min()),
    }


def spot_from_reading(
    market: MarketConfig,
    reading: dict[str, Any],
    source: str,
) -> dict[str, Any] | None:
    """Build a spot reference from one bar reading, or None without a close."""
    last = reading["close"]
    if last is None:
        return None
    open_price = reading["open"]
    change = last - open_price if open_price is not None else None
    change_percent = (
        change / open_price * 100 if change is not None and open_price else None
    )
    return {
        "symbol": market.pair,
        "last": last,
        "open": open_price,
        "high": reading["high"],
        "low": reading["low"],
        "change": change,
        "change_percent": change_percent,
        "updated_at": iso_timestamp(reading["at"]),
        "source": source,
    }


def gold_spot_from_reading(
    market: MarketConfig,
    gold: dict[str, Any],
    usd_spot: dict[str, Any],
) -> dict[str, Any]:
    """Combine an XAUUSD bar reading with a USD/TRY spot into TRY per gram."""
    usd_last = finite_number(usd_spot.get("last"))
    usd_open = finite_number(usd_spot.get("open")) or usd_last
    usd_high = finite_number(usd_spot.get("high")) or usd_last
    usd_low = finite_number(usd_spot.get("low")) or usd_last
    last = gold_try_per_gram(gold["close"], usd_last)
    open_price = gold_try_per_gram(gold["open"], usd_open)
    high = gold_try_per_gram(gold["high"], usd_high)
    low = gold_try_per_gram(gold["low"], usd_low)
    if last is None:
        raise RuntimeError("borsapy returned no usable intraday gold reference")

    change = last - open_price if open_price is not None else None
    change_percent = (
        change / open_price * 100 if change is not None and open_price else None
    )
    updated_candidates = [
        value
        for value in (iso_timestamp(gold["at"]), usd_spot.get("updated_at"))
        if value
    ]
    return {
        "symbol": market.pair,
        "last": last,
        "open": open_price,
        "high": high,
        "low": low,
        "change": change,
        "change_percent": change_percent,
        "updated_at": min(updated_candidates) if updated_candidates else None,
        "source": "Synthetic XAUUSD × USDTRY via borsapy FX",
    }


def fetch_gold_try_intraday(
    market: MarketConfig,
    usd_spot: dict[str, Any],
    frames: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Build a fresh TRY-per-gram gold reference from XAUUSD and USDTRY.

    ``frames`` collects the XAUUSD 15-minute frame, so the spot can be re-read
    at the futures' last trade without another request.
    """
    frame = bp.FX("XAU").history(period="1g", interval="15m")
    if frame.empty:
        raise RuntimeError("borsapy returned no XAUUSD history")

    spot = gold_spot_from_reading(market, bar_reading(frame, len(frame) - 1), usd_spot)
    if frames is not None:
        frames["XAU"] = frame
    return spot


def fetch_spot(
    market: MarketConfig = DEFAULT_MARKET,
    usd_spot: dict[str, Any] | None = None,
    frames: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Fetch the spot reference that matches one futures underlying.

    ``frames`` collects, by FX asset, each 15-minute frame a spot was read from.
    """
    if market.key == "XAUTRY" and usd_spot:
        try:
            return fetch_gold_try_intraday(market, usd_spot, frames)
        except Exception as exc:
            print(f"Warning: intraday {market.pair} spot unavailable: {exc}")

    fx = bp.FX(market.spot_asset)
    if market.intraday_spot:
        try:
            frame = fx.history(period="1g", interval="15m")
            if not frame.empty:
                spot = spot_from_reading(
                    market,
                    bar_reading(frame, len(frame) - 1),
                    "TradingView intraday via borsapy FX",
                )
                if spot is not None:
                    if frames is not None:
                        frames[market.spot_asset] = frame
                    return spot
        except Exception as exc:
            print(f"Warning: intraday {market.pair} spot unavailable: {exc}")

    raw = fx.current
    last = finite_number(raw.get("last"))
    if last is None:
        raise RuntimeError(f"borsapy returned no {market.pair} spot price")

    open_price = finite_number(raw.get("open"))
    change = last - open_price if open_price is not None else None
    change_percent = (
        change / open_price * 100 if change is not None and open_price else None
    )
    return {
        "symbol": market.pair,
        "last": last,
        "open": open_price,
        "high": finite_number(raw.get("high")),
        "low": finite_number(raw.get("low")),
        "change": change,
        "change_percent": change_percent,
        "updated_at": iso_timestamp(raw.get("update_time")),
        "source": raw.get("source") or "borsapy FX current fallback",
    }


def futures_clock(contracts: list[dict[str, Any]]) -> datetime | None:
    """Return the newest last-trade time among a market's priced contracts."""
    times = [
        datetime.fromisoformat(item["updated_at"])
        for item in contracts
        if item.get("last") is not None and item.get("updated_at")
    ]
    return max(times) if times else None


def bar_containing(frame: Any, moment: datetime) -> dict[str, Any] | None:
    """Read the 15-minute bar whose span holds ``moment``, or None if none does."""
    position = None
    for index, start in enumerate(frame.index):
        if start > moment:
            break
        position = index
    if position is None or moment >= frame.index[position] + SPOT_BAR:
        return None
    reading = bar_reading(frame, position)
    return reading if reading["close"] is not None else None


def spot_at(
    market: MarketConfig,
    clock: datetime,
    frames: dict[str, Any],
    source: str,
) -> dict[str, Any] | None:
    """Re-read a market's spot from the 15-minute bar that holds ``clock``."""
    if market.key == "XAUTRY":
        gold_frame, usd_frame = frames.get("XAU"), frames.get("USD")
        if gold_frame is None or usd_frame is None:
            return None
        gold, usd = bar_containing(gold_frame, clock), bar_containing(usd_frame, clock)
        if gold is None or usd is None:
            return None
        # Both legs come from the bars that hold the gold futures' own clock.
        usd_spot = {
            "last": usd["close"],
            "open": usd["open"],
            "high": usd["high"],
            "low": usd["low"],
            "updated_at": iso_timestamp(usd["at"]),
        }
        return gold_spot_from_reading(market, gold, usd_spot)

    frame = frames.get(market.spot_asset)
    reading = bar_containing(frame, clock) if frame is not None else None
    return spot_from_reading(market, reading, source) if reading else None


def align_spot(
    market: MarketConfig,
    spot: dict[str, Any],
    clock: datetime | None,
    frames: dict[str, Any],
) -> dict[str, Any]:
    """Match a spot taken well after the futures' last trade to that trade's bar.

    A spot bar that starts more than 15 minutes after ``clock`` is replaced by
    the bar that holds ``clock``, and the result records ``aligned_to`` and the
    newest bar as ``latest``. Otherwise, or when ``clock`` is unknown or no bar
    holds it, the spot is returned unchanged; a rate is never invented.
    """
    if clock is None:
        print(f"Warning: {market.pair} futures have no last-trade time; keeping the latest spot")
        return spot
    updated_at = spot.get("updated_at")
    if not updated_at or datetime.fromisoformat(updated_at) - clock <= SPOT_BAR:
        return spot

    aligned_to = iso_timestamp(clock)
    try:
        aligned = spot_at(market, clock, frames, spot["source"])
    except Exception as exc:
        print(f"Warning: {market.pair} spot could not be read at {aligned_to}: {exc}")
        return spot
    if aligned is None:
        print(
            f"Warning: no 15-minute {market.pair} spot bar holds the futures' "
            f"last trade at {aligned_to}; keeping the latest spot"
        )
        return spot
    aligned["aligned_to"] = aligned_to
    aligned["latest"] = {"last": spot["last"], "updated_at": updated_at}
    return aligned


def fetch_spot_window(
    market: MarketConfig,
    end_date: date,
    end_spot: float,
    lookback_days: int,
) -> dict[str, Any]:
    """Measure the spot's gross daily appreciation over one lookback window.

    The start is the last daily close on or before ``lookback_days`` calendar
    days before ``end_date``, so weekends and holidays stretch the window by
    the actual gap.
    """
    target = end_date - timedelta(days=lookback_days)
    frame = bp.FX(market.spot_asset).history(
        start=(target - timedelta(days=14)).isoformat(),
        end=(target + timedelta(days=1)).isoformat(),
    )
    closes = [
        (stamp.date(), finite_number(row["Close"]))
        for stamp, row in frame.iterrows()
        if stamp.date() <= target
    ]
    closes = [(day, close) for day, close in closes if close is not None and close > 0]
    if not closes:
        raise RuntimeError(f"borsapy returned no {market.pair} close near {target}")

    start_date, start_spot = closes[-1]
    days = (end_date - start_date).days
    factor = daily_yield_factor(end_spot, start_spot, days)
    return {
        "lookback_days": lookback_days,
        "start_date": start_date.isoformat(),
        "start_spot": start_spot,
        "end_date": end_date.isoformat(),
        "end_spot": end_spot,
        "days": days,
        "daily_factor": factor,
        "daily_percent": compounded_yield_percent(factor, 1),
        "monthly_percent": compounded_yield_percent(factor, 30),
        "annualized_percent": compounded_yield_percent(factor, 365),
    }


def fetch_spot_trend(
    market: MarketConfig,
    spot: dict[str, Any],
    today: date,
    lookbacks: tuple[int, ...] = SPOT_TREND_LOOKBACKS,
) -> dict[str, Any]:
    """Measure the spot trend over each lookback and keep the steepest.

    The top-level fields describe the window with the highest daily factor,
    the one the projection uses; ``windows`` lists every lookback in order,
    with ``daily_factor`` None for one whose history could not be read. A
    window that fails only drops out of the comparison; the trend fails when
    none of them can be measured.
    """
    end_spot = finite_number(spot.get("last"))
    if end_spot is None:
        raise RuntimeError(f"No current {market.pair} spot to measure the trend")
    updated_at = spot.get("updated_at")
    end_date = date.fromisoformat(updated_at[:10]) if updated_at else today

    windows = []
    for lookback_days in lookbacks:
        try:
            window = fetch_spot_window(market, end_date, end_spot, lookback_days)
        except Exception as exc:
            print(f"Warning: {market.pair} {lookback_days}-day spot trend unavailable: {exc}")
            window = {"lookback_days": lookback_days, "daily_factor": None}
        windows.append(window)

    measured = [window for window in windows if window["daily_factor"] is not None]
    if not measured:
        raise RuntimeError(
            f"No {market.pair} spot trend window could be measured "
            f"({', '.join(f'{days}d' for days in lookbacks)})"
        )
    # max() keeps the first of equal factors, so a tie goes to the longer window.
    chosen = max(measured, key=lambda window: window["daily_factor"])
    return {
        **chosen,
        "selection": "highest_daily_factor",
        "windows": windows,
        "source": "Daily close via borsapy FX history vs. current spot",
    }


def fetch_viop_tables() -> dict[str, dict[str, dict[str, Any]]]:
    """Fetch VİOP table fallbacks keyed by market and stream symbol."""
    rows = {market.key: {} for market in MARKET_CONFIGS}
    try:
        frame = bp.VIOP().futures
    except Exception as exc:  # Streaming remains the primary data path.
        print(f"Warning: VİOP table fallback unavailable: {exc}")
        return rows

    if frame.empty:
        return rows

    for raw in frame.to_dict(orient="records"):
        code = str(raw.get("code") or "").upper()
        for market in MARKET_CONFIGS:
            if not table_code_pattern(market.table_symbol).fullmatch(code):
                continue
            try:
                symbol = symbol_from_table_code(code, market)
            except ValueError:
                continue

            # In borsapy 0.10.2 these normalized names map to the live table as:
            # volume_tl -> absolute price change, volume_qty -> TRY turnover.
            last = finite_number(raw.get("price"))
            change = finite_number(raw.get("volume_tl"))
            turnover = finite_number(raw.get("volume_qty"))
            # A daily change as large as the price would mean a previous close
            # at or below zero, so volume_tl is no longer the price change and
            # the remap above has drifted upstream. Drop both remapped fields
            # rather than publish a volume as a change or a quantity as TRY.
            if change is not None and last is not None and abs(change) >= last:
                print(
                    f"Warning: VİOP table row {code} no longer matches the "
                    "borsapy 0.10.2 column remap; dropping its change and turnover"
                )
                change = None
                turnover = None
            rows[market.key][symbol] = {
                "symbol": symbol,
                "code": code,
                "description": str(raw.get("contract") or ""),
                "last": last,
                "change": change,
                "change_percent": finite_number(raw.get("change")),
                "turnover_try": turnover,
            }
            break
    return rows


def discover_contracts(
    market: MarketConfig,
    table_rows: dict[str, dict[str, Any]],
) -> list[dict[str, Any]]:
    """Union TradingView contract discovery with the published VİOP table."""
    discovered: dict[str, dict[str, Any]] = {}
    try:
        raw_contracts = bp.viop_contracts(market.futures_symbol, full_info=True)
    except Exception as exc:
        print(f"Warning: {market.pair} contract discovery unavailable: {exc}")
        raw_contracts = []

    for raw in raw_contracts:
        symbol = str(raw.get("symbol") or "").upper()
        if (
            raw.get("is_continuous")
            or not contract_pattern(market.futures_symbol).fullmatch(symbol)
        ):
            continue
        discovered[symbol] = {
            "symbol": symbol,
            "description": raw.get("description") or "",
        }

    for symbol, row in table_rows.items():
        discovered.setdefault(
            symbol,
            {"symbol": symbol, "description": row.get("description") or ""},
        )

    if not discovered:
        raise RuntimeError(f"borsapy returned no dated {market.pair} futures contracts")

    return sorted(
        discovered.values(),
        key=lambda item: parse_contract_symbol(item["symbol"], market),
    )


# TradingView sends a quote's last-trade time (``lp_time``) in its own packet a
# moment after the price, but ``wait_for_quote`` returns on the price. Each
# stream pass waits at most this long, in all, for the times still missing.
QUOTE_TIME_GRACE_SECONDS = 2.0
QUOTE_TIME_POLL_SECONDS = 0.05


def refresh_from_stream(
    stream: Any, quotes: dict[str, dict[str, Any]], symbol: str
) -> None:
    """Replace a received quote with the stream's cached one, if it still has a price.

    A refreshed quote that lost a time the received one had is ignored, so a
    known trade time is never dropped.
    """
    refreshed = stream.get_quote(symbol)
    if not refreshed or finite_number(refreshed.get("last")) is None:
        return
    if refreshed.get("timestamp") is None and quotes[symbol].get("timestamp") is not None:
        return
    quotes[symbol] = refreshed


def await_trade_times(
    stream: Any, quotes: dict[str, dict[str, Any]], symbols: list[str]
) -> None:
    """Give quotes received without a trade time a bounded wait for it.

    Only TradingView's own ``lp_time`` is ever kept: a quote whose time doesn't
    reach the stream's cache within the grace period keeps ``timestamp: None``.
    """
    missing = [symbol for symbol in symbols if quotes[symbol].get("timestamp") is None]
    if missing:
        deadline = time.monotonic() + QUOTE_TIME_GRACE_SECONDS
        while True:
            for symbol in missing:
                refresh_from_stream(stream, quotes, symbol)
            missing = [
                symbol for symbol in missing if quotes[symbol].get("timestamp") is None
            ]
            remaining = deadline - time.monotonic()
            if not missing or remaining <= 0:
                break
            time.sleep(min(QUOTE_TIME_POLL_SECONDS, remaining))
    # The cache holds every field received so far, which may be newer than
    # the packet wait_for_quote returned on.
    for symbol in symbols:
        if symbol not in missing:
            refresh_from_stream(stream, quotes, symbol)


def fetch_stream_quotes(symbols: list[str], timeout: float = 10.0) -> dict[str, dict[str, Any]]:
    """Fetch every contract concurrently, reconnecting once for missing quotes."""
    quotes: dict[str, dict[str, Any]] = {}
    for pass_number in range(1, 3):
        pending = [symbol for symbol in symbols if symbol not in quotes]
        if not pending:
            break

        stream = bp.TradingViewStream()
        try:
            stream.connect(timeout=timeout)
            for symbol in pending:
                stream.subscribe(symbol)

            with ThreadPoolExecutor(max_workers=min(16, len(pending))) as executor:
                futures = {
                    executor.submit(stream.wait_for_quote, symbol, timeout): symbol
                    for symbol in pending
                }
                for future in as_completed(futures):
                    symbol = futures[future]
                    try:
                        quote = future.result()
                        if finite_number(quote.get("last")) is not None:
                            quotes[symbol] = quote
                    except Exception as exc:
                        print(
                            f"Warning: no streaming quote for {symbol} "
                            f"(pass {pass_number}): {exc}"
                        )
        except Exception as exc:
            print(f"Warning: TradingView stream unavailable (pass {pass_number}): {exc}")
        finally:
            for symbol in pending:
                if symbol in quotes:
                    continue
                late_quote = stream.get_quote(symbol)
                if late_quote and finite_number(late_quote.get("last")) is not None:
                    quotes[symbol] = late_quote
            try:
                await_trade_times(
                    stream, quotes, [symbol for symbol in pending if symbol in quotes]
                )
            except Exception as exc:
                print(
                    f"Warning: could not wait for last-trade times "
                    f"(pass {pass_number}): {exc}"
                )
            try:
                stream.disconnect()
            except Exception as exc:
                print(
                    f"Warning: TradingView stream cleanup failed "
                    f"(pass {pass_number}): {exc}"
                )
    untimed = sum(1 for quote in quotes.values() if quote.get("timestamp") is None)
    if untimed:
        print(
            f"Warning: {untimed} of {len(quotes)} streaming quotes had no "
            f"last-trade time after {QUOTE_TIME_GRACE_SECONDS:.1f}s"
        )
    return quotes


def spot_terms(
    last: float | None, spot_last: float, days_left: int
) -> dict[str, float | None]:
    """A contract's premium and yields against one spot rate."""
    premium_percent = ((last / spot_last) - 1) * 100 if last is not None else None
    annualized_premium = (
        premium_percent * 365 / days_left
        if premium_percent is not None and days_left > 0
        else None
    )
    yield_factor = daily_yield_factor(last, spot_last, days_left)
    return {
        "premium_percent": premium_percent,
        "annualized_premium_percent": annualized_premium,
        "daily_yield_factor": yield_factor,
        "daily_yield_percent": compounded_yield_percent(yield_factor, 1),
        "monthly_yield_percent": compounded_yield_percent(yield_factor, 30),
        "annualized_yield_percent": compounded_yield_percent(yield_factor, 365),
    }


def normalize_contract(
    metadata: dict[str, Any],
    quote: dict[str, Any] | None,
    table_row: dict[str, Any] | None,
    spot_last: float,
    today: date,
    market: MarketConfig = DEFAULT_MARKET,
    trend_factor: float | None = None,
) -> dict[str, Any]:
    symbol = metadata["symbol"]
    year, month = parse_contract_symbol(symbol, market)
    expiry = maturity_date(year, month)
    quote = quote or {}
    table_row = table_row or {}

    last = finite_number(quote.get("last"))
    source = "TradingView via borsapy"
    if last is None:
        last = finite_number(table_row.get("last"))
        source = "İş Yatırım via borsapy" if last is not None else "borsapy"

    change = finite_number(quote.get("change"))
    if change is None:
        change = finite_number(table_row.get("change"))
    change_percent = finite_number(quote.get("change_percent"))
    if change_percent is None:
        change_percent = finite_number(table_row.get("change_percent"))

    days_left = (expiry - today).days
    bid = finite_number(quote.get("bid"))
    expected_spot = (
        projected_spot(spot_last, trend_factor, days_left)
        if market.contract_size is not None
        else None
    )

    return {
        "symbol": symbol,
        "code": table_row.get("code")
        or f"F_{market.table_symbol}{month:02d}{str(year)[2:]}",
        "label": f"{calendar.month_abbr[month]} {year}",
        "maturity_date": expiry.isoformat(),
        "days_to_maturity": days_left,
        "last": last,
        "change": change,
        "change_percent": change_percent,
        "open": finite_number(quote.get("open")),
        "high": finite_number(quote.get("high")),
        "low": finite_number(quote.get("low")),
        "bid": bid,
        "ask": finite_number(quote.get("ask")),
        "volume": finite_number(quote.get("volume")),
        "turnover_try": finite_number(table_row.get("turnover_try")),
        **spot_terms(last, spot_last, days_left),
        "expected_spot_at_maturity": expected_spot,
        "expected_short_profit_try": short_expected_profit(
            bid, expected_spot, market.contract_size
        ),
        # The quote's own trade time. A quote without one gets null, never the
        # snapshot time, so an untraded contract can't pass as fresh.
        "updated_at": iso_timestamp(quote.get("timestamp")),
        "status": "available" if last is not None else "unavailable",
        "source": source,
    }


def price_at_own_trades(
    market: MarketConfig,
    contracts: list[dict[str, Any]],
    spot: dict[str, Any],
    frames: dict[str, Any],
) -> list[dict[str, Any]]:
    """Price each contract that last traded well before its market's spot
    against the spot bar that holds its own last trade.

    A priced contract whose trade falls on the market's quote day (the day of
    its futures clock) and more than one bar before the spot's time gets that
    bar's spot as ``spot_at_trade``, with its premium and yields recomputed
    against it. The USD/TRY carry projection keeps the market spot. A contract
    with no trade time, an earlier-day trade or no bar holding its trade keeps
    the market spot and gets no ``spot_at_trade``; a rate is never invented.
    """
    clock = futures_clock(contracts)
    spot_updated_at = spot.get("updated_at")
    if clock is None or not spot_updated_at:
        return contracts
    spot_time = datetime.fromisoformat(spot_updated_at)
    quote_day = clock.astimezone(ISTANBUL).date()

    priced = []
    for contract in contracts:
        traded_at = contract.get("updated_at")
        if contract.get("last") is None or not traded_at:
            priced.append(contract)
            continue
        trade_time = datetime.fromisoformat(traded_at)
        if (
            trade_time.astimezone(ISTANBUL).date() != quote_day
            or spot_time - trade_time <= SPOT_BAR
        ):
            priced.append(contract)
            continue
        try:
            own = spot_at(market, trade_time, frames, spot.get("source") or "")
        except Exception as exc:
            print(
                f"Warning: {market.pair} spot could not be read at "
                f"{contract['symbol']}'s last trade {traded_at}: {exc}"
            )
            own = None
        if own is None or not own.get("updated_at"):
            priced.append(contract)
            continue
        priced.append({
            **contract,
            **spot_terms(contract["last"], own["last"], contract["days_to_maturity"]),
            "spot_at_trade": {"last": own["last"], "updated_at": own["updated_at"]},
        })
    return priced


def build_snapshot(now: datetime | None = None) -> dict[str, Any]:
    generated_at = (now or datetime.now(ISTANBUL)).astimezone(ISTANBUL)
    # Days left and everything built on them count from the session whose
    # quotes this snapshot holds: after midnight, at weekends or before the
    # 09:20 open that is the session that last closed, not the calendar day.
    market_day = session_date(generated_at)
    spots: dict[str, dict[str, Any]] = {}
    # The 15-minute frames the spots were read from, kept to re-read them later.
    frames: dict[str, Any] = {}
    currency_markets = tuple(
        market for market in MARKET_CONFIGS if market.key != "XAUTRY"
    )
    with ThreadPoolExecutor(max_workers=len(currency_markets)) as executor:
        futures = {
            executor.submit(fetch_spot, market, frames=frames): market
            for market in currency_markets
        }
        for future in as_completed(futures):
            market = futures[future]
            try:
                spots[market.key] = future.result()
            except Exception as exc:
                raise RuntimeError(f"Could not fetch {market.pair} spot: {exc}") from exc
    try:
        spots["XAUTRY"] = fetch_spot(MARKETS["XAUTRY"], spots["USDTRY"], frames=frames)
    except Exception as exc:
        raise RuntimeError(f"Could not fetch XAU/TRY spot: {exc}") from exc

    table_rows = fetch_viop_tables()
    metadata_by_market = {
        market.key: discover_contracts(market, table_rows[market.key])
        for market in MARKET_CONFIGS
    }
    symbols = [
        item["symbol"]
        for market in MARKET_CONFIGS
        for item in metadata_by_market[market.key]
    ]
    quotes = fetch_stream_quotes(symbols)

    market_snapshots: dict[str, dict[str, Any]] = {}
    for market in MARKET_CONFIGS:

        def market_contracts(
            spot_last: float, trend_factor: float | None, market: MarketConfig = market
        ) -> list[dict[str, Any]]:
            contracts = [
                normalize_contract(
                    item,
                    quotes.get(item["symbol"]),
                    table_rows[market.key].get(item["symbol"]),
                    spot_last,
                    market_day,
                    market,
                    trend_factor,
                )
                for item in metadata_by_market[market.key]
            ]
            return [item for item in contracts if item["days_to_maturity"] >= 0]

        # Price the futures against the spot from when they last traded, not
        # one taken hours after the session ended. The first pass only finds
        # that time; nothing in it depends on the spot.
        clock = futures_clock(market_contracts(spots[market.key]["last"], None))
        spot = align_spot(market, spots[market.key], clock, frames)
        spot_trend = None
        if market.contract_size is not None:
            # The projection is supplementary; never fail the snapshot over it.
            try:
                # The trend ends at the spot's own observation, not the session.
                spot_trend = fetch_spot_trend(market, spot, generated_at.date())
            except Exception as exc:
                print(f"Warning: {market.pair} spot trend unavailable: {exc}")
        contracts = price_at_own_trades(
            market,
            market_contracts(
                spot["last"], spot_trend["daily_factor"] if spot_trend else None
            ),
            spot,
            frames,
        )
        if not contracts or not any(item["last"] is not None for item in contracts):
            raise RuntimeError(
                f"borsapy returned no usable {market.pair} futures prices"
            )

        market_snapshots[market.key] = {
            "key": market.key,
            "pair": market.pair,
            "base_asset": market.base_asset,
            "quote_asset": "TRY",
            "spot_unit": market.spot_unit,
            "curve_unit": market.curve_unit,
            "price_digits": market.price_digits,
            "contract_size": market.contract_size,
            "spot": spot,
            "spot_trend": spot_trend,
            "contracts": contracts,
        }

    return {
        "schema_version": 4,
        "generated_at": generated_at.isoformat(timespec="seconds"),
        "market_date": market_day.isoformat(),
        "timezone": "Europe/Istanbul",
        "refresh_interval_minutes": 60,
        "default_market": DEFAULT_MARKET.key,
        "market_order": [market.key for market in MARKET_CONFIGS],
        "markets": market_snapshots,
        "sources": {
            "library": f"borsapy {version('borsapy')}",
            "futures": "Borsa İstanbul / TradingView and İş Yatırım via borsapy",
            "spot": "borsapy FX currencies and gram gold",
            "maturity_rule": "Last full Turkish business day of the contract month",
        },
    }


def write_snapshot(snapshot: dict[str, Any], output: Path) -> None:
    output.parent.mkdir(parents=True, exist_ok=True)
    temporary = output.with_suffix(f"{output.suffix}.tmp")
    temporary.write_text(
        json.dumps(snapshot, ensure_ascii=False, indent=2, allow_nan=False) + "\n",
        encoding="utf-8",
    )
    temporary.replace(output)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--output",
        type=Path,
        default=Path("data/market.json"),
        help="Snapshot destination (default: data/market.json)",
    )
    parser.add_argument("--attempts", type=int, default=3, help="Critical fetch attempts")
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    if args.attempts < 1:
        raise SystemExit("--attempts must be at least 1")

    error: Exception | None = None
    for attempt in range(1, args.attempts + 1):
        try:
            snapshot = build_snapshot()
            # An invalid snapshot is a failed attempt, so it is never published.
            validate_snapshot(snapshot)
            write_snapshot(snapshot, args.output)
            availability = ", ".join(
                f"{key} "
                f"{sum(c['status'] == 'available' for c in market['contracts'])}/"
                f"{len(market['contracts'])}"
                for key, market in snapshot["markets"].items()
            )
            print(
                f"Wrote {args.output}: {availability} contracts with prices "
                f"at {snapshot['generated_at']}"
            )
            return
        except Exception as exc:
            error = exc
            print(f"Attempt {attempt}/{args.attempts} failed: {exc}")
            if attempt < args.attempts:
                time.sleep(attempt * 3)
    raise SystemExit(f"Market snapshot update failed; keeping last deployment: {error}")


if __name__ == "__main__":
    main()
