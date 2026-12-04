"""Write the weekdays VİOP held no session, for the dashboard's archive gaps.

Usage: python3 scripts/build_calendar.py OUTPUT HISTORY_INDEX

OUTPUT is the site's calendar file (`_site/data/calendar.json`). HISTORY_INDEX
is the site's history index (`_site/data/history/index.json`); its earliest
close sets the first year covered. The file reads:

    {
      "schema_version": 1,
      "source": "Türkiye public holidays, from the holidays package ...",
      "first_day": "2026-01-01",
      "last_day": "2027-12-31",
      "closures": [
        {"date": "2026-10-29", "name": "Republic Day"},
        ...
      ]
    }

`closures` lists every weekday from `first_day` to `last_day` that is a
Türkiye public holiday, oldest first, with its English name. The dates come
from `market_calendar.public_holidays`, the calendar the updater dates
maturities and sessions with, so the page and the updater can't disagree.
Half days held a session, so they are trading days and are not listed. The
years run from the earliest archived close (or this year, with none) through
next year, in Istanbul time. A day outside `first_day`..`last_day` is one the
file says nothing about.

Unlike build_history_series.py this needs the `holidays` package, and the
build fails with a clear message without it.
"""

from __future__ import annotations

from datetime import date, datetime
import json
from pathlib import Path
import re
import sys

if __package__:
    from .market_calendar import ISTANBUL, is_trading_day, public_holiday_names, public_holidays
else:  # run as `python3 scripts/build_calendar.py`, as build_site.sh does
    try:
        from market_calendar import (
            ISTANBUL,
            is_trading_day,
            public_holiday_names,
            public_holidays,
        )
    except ModuleNotFoundError as error:
        if error.name != "holidays":
            raise
        print(
            "Market calendar not built: scripts/build_calendar.py needs the holidays "
            "package. Install it with: python3 -m pip install "
            "\"$(grep '^holidays==' requirements.txt)\" --constraint constraints.txt",
            file=sys.stderr,
        )
        sys.exit(1)
import holidays


CALENDAR_SCHEMA_VERSION = 1
HISTORY_DATE = re.compile(r"^\d{4}-\d{2}-\d{2}$")


class CalendarError(Exception):
    """The calendar can't be built from what the build was given."""


def earliest_close(index_path: Path) -> date | None:
    """The earliest close the history index lists, or None when it lists none."""
    try:
        index = json.loads(Path(index_path).read_text(encoding="utf-8"))
    except FileNotFoundError:
        raise CalendarError(f"History index is missing: {index_path}") from None
    except (OSError, UnicodeDecodeError, json.JSONDecodeError) as error:
        raise CalendarError(f"History index could not be read: {index_path}: {error}") from None
    entries = index.get("days") if isinstance(index, dict) else None
    if not isinstance(entries, list):
        raise CalendarError("History index has no days list")
    days = [
        entry.get("date") for entry in entries
        if isinstance(entry, dict)
        and isinstance(entry.get("date"), str)
        and HISTORY_DATE.match(entry["date"])
    ]
    return date.fromisoformat(min(days)) if days else None


def closures(years: range) -> list[dict[str, str]]:
    """Each weekday in years that VİOP held no session, oldest first, named."""
    entries = []
    for year in years:
        names = public_holiday_names(year)
        if set(names) != set(public_holidays(year)):
            raise CalendarError(f"Holiday names for {year} don't match the VİOP calendar")
        for day, name in names.items():
            if day.weekday() < 5 and not is_trading_day(day):
                entries.append({"date": day.isoformat(), "name": name})
    return entries


def build_calendar(earliest: date | None, today: date) -> dict:
    """The calendar file's contents for an archive starting at earliest."""
    first_year = min(earliest.year, today.year) if earliest else today.year
    years = range(first_year, today.year + 2)
    return {
        "schema_version": CALENDAR_SCHEMA_VERSION,
        "source": (
            f"Türkiye public holidays, from the holidays package {holidays.__version__} "
            "(observed=False), as scripts/market_calendar.py dates VİOP sessions. "
            "Half days held a session and are not listed."
        ),
        "first_day": date(years[0], 1, 1).isoformat(),
        "last_day": date(years[-1], 12, 31).isoformat(),
        "closures": closures(years),
    }


def write_calendar(output: Path, index_path: Path, today: date | None = None) -> dict:
    """Write the calendar file and return what it holds."""
    today = today or datetime.now(ISTANBUL).date()
    calendar = build_calendar(earliest_close(index_path), today)
    output = Path(output)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(
        json.dumps(calendar, ensure_ascii=False, separators=(",", ":")) + "\n",
        encoding="utf-8",
    )
    return calendar


def main(argv: list[str]) -> int:
    if len(argv) != 3:
        print(f"Usage: {argv[0]} OUTPUT HISTORY_INDEX", file=sys.stderr)
        return 2
    try:
        calendar = write_calendar(Path(argv[1]), Path(argv[2]))
    except CalendarError as error:
        print(f"Market calendar not built: {error}", file=sys.stderr)
        return 1
    print(
        f"Wrote {len(calendar['closures'])} VİOP closures from "
        f"{calendar['first_day']} to {calendar['last_day']} to {argv[1]}"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
