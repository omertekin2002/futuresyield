#!/usr/bin/env python3
"""Audit an archived history/ directory (as on the data-history branch).

Checks every archived close against the code that reads it, using the rules in
`archive_snapshot`, `market_calendar` and `snapshot_schema` rather than
restating them:

- every `YYYY-MM-DD.json` passes the current snapshot schema;
- its `generated_at` is an end-of-day snapshot for the day in its file name;
- its `market_date` is the day in its file name, except the three closes in
  `LEGACY_NEXT_DAY_CLOSES`;
- `index.json` exists, parses, and equals `build_manifest()` of the directory;
- the directory holds nothing else, such as a `*.tmp` left by `write_atomic`.

With `--expect-latest` it also checks that the archive is growing: the newest
archived close must be no older than the latest trading day whose deadline
(`LATEST_CLOSE_DEADLINE` on the next calendar day) has passed. Trading days
between the oldest archived close and that day with no close are listed on a
`note:` line, but only a missing latest close fails.

Only reads; it reports problems and never repairs them. Needs `holidays`.

Usage: python -m scripts.audit_history HISTORY_DIR [--expect-latest [--now ISO_DATETIME]]
"""

from __future__ import annotations

import argparse
from datetime import date, datetime, time, timedelta
import json
from pathlib import Path
from typing import Any

if __package__:
    from .archive_snapshot import (
        DAY_FILE,
        MANIFEST_NAME,
        MANIFEST_SCHEMA_VERSION,
        build_manifest,
        manifest_entry,
        parse_generated_at,
    )
    from .market_calendar import (
        ISTANBUL,
        is_trading_day,
        previous_trading_day,
        trading_date,
    )
    from .snapshot_schema import SnapshotSchemaError, validate_snapshot
else:  # run as `python scripts/audit_history.py`
    from archive_snapshot import (
        DAY_FILE,
        MANIFEST_NAME,
        MANIFEST_SCHEMA_VERSION,
        build_manifest,
        manifest_entry,
        parse_generated_at,
    )
    from market_calendar import (
        ISTANBUL,
        is_trading_day,
        previous_trading_day,
        trading_date,
    )
    from snapshot_schema import SnapshotSchemaError, validate_snapshot


Problem = tuple[str, str]

# Closes archived before archive() checked that a snapshot's market_date is
# the session it closes (#82). Each was captured after midnight, so its
# market_date, and the days left and yields counted from it, is the next
# calendar day. Archived days are write-once, so these stay as written and the
# dashboard recounts them from their session (archivedClose in app.js). Day
# file -> its published market_date. Any other misdated close is a problem.
LEGACY_NEXT_DAY_CLOSES = {
    "2026-10-26": "2026-10-27",
    "2026-11-10": "2026-11-11",
    "2026-11-11": "2026-11-12",
}

# A trading day's close must be archived by this time (Istanbul) on the next
# calendar day. pages.yml's end-of-day run starts at 23:20 TRT, and the
# scheduled CI audit at 00:50 TRT (ci.yml), so this leaves the archive 70
# minutes and the audit 20 minutes of slack. Before the deadline the previous
# trading day's close is the one expected.
LATEST_CLOSE_DEADLINE = time(0, 30)


def read_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def audit_day(path: Path, day: str, snapshot: Any) -> list[Problem]:
    """Check one archived close against the schema and the end-of-day rule."""
    problems: list[Problem] = []
    try:
        validate_snapshot(snapshot)
    except SnapshotSchemaError as exc:
        problems += [(f"{path}: {where}", reason) for where, reason in exc.problems]
    if not isinstance(snapshot, dict):
        return problems
    market_date = snapshot.get("market_date")
    expected_date = LEGACY_NEXT_DAY_CLOSES.get(day, day)
    if isinstance(market_date, str) and market_date != expected_date:
        problems.append((
            str(path),
            f"market_date {market_date} is not {expected_date}, the market_date "
            "pinned for this legacy close in LEGACY_NEXT_DAY_CLOSES"
            if day in LEGACY_NEXT_DAY_CLOSES else
            f"market_date {market_date} is not {day}, the session it closes, so its "
            "days left and yields are counted from another day",
        ))
    try:
        generated_at = parse_generated_at(snapshot.get("generated_at"))
    except ValueError as exc:
        # The schema check has already named a malformed timestamp.
        if not problems:
            problems.append((str(path), f"generated_at can't be read: {exc}"))
        return problems
    closes = trading_date(generated_at)
    if closes is None:
        problems.append((
            str(path),
            f"generated_at {snapshot['generated_at']} was taken during a VİOP "
            "session, so it is not an end-of-day snapshot",
        ))
    elif closes.isoformat() != day:
        problems.append((
            str(path),
            f"generated_at {snapshot['generated_at']} is the close of "
            f"{closes.isoformat()}, not {day}",
        ))
    return problems


def audit_index(history: Path, snapshots: dict[str, Any], files: set[str]) -> list[Problem]:
    """Compare index.json with the index build_manifest() would write."""
    path = history / MANIFEST_NAME
    if not path.is_file():
        return [(str(path), "is missing")]
    try:
        index = read_json(path)
    except (OSError, UnicodeDecodeError, ValueError) as exc:
        return [(str(path), f"is not valid JSON: {exc}")]
    if not isinstance(index, dict) or not isinstance(index.get("days"), list):
        return [(str(path), 'must be an object with a "days" list')]

    problems: list[Problem] = []
    if index.get("schema_version") != MANIFEST_SCHEMA_VERSION:
        problems.append((
            f"{path}: schema_version",
            f"is {index.get('schema_version')!r}, expected {MANIFEST_SCHEMA_VERSION}",
        ))
    extra = sorted(set(index) - {"schema_version", "days"})
    if extra:
        problems.append((str(path), f"has unexpected keys {extra}"))

    listed: list[str] = []
    for position, entry in enumerate(index["days"]):
        where = f"{path}: days[{position}]"
        day = entry.get("date") if isinstance(entry, dict) else None
        if not isinstance(day, str):
            problems.append((where, f"has no date: {entry!r}"))
            continue
        if day in listed:
            problems.append((where, f"lists {day} more than once"))
            continue
        listed.append(day)
        name = f"{day}.json"
        if name not in files:
            problems.append((where, f"lists {day}, but {history / name} does not exist"))
            continue
        snapshot = snapshots.get(day)
        if snapshot is None:
            continue  # the day file itself is unreadable and already reported
        try:
            expected = manifest_entry(day, snapshot)
        except (KeyError, TypeError, AttributeError):
            continue  # the schema check has already named what is missing
        for key in sorted(set(entry) | set(expected)):
            if entry.get(key) != expected.get(key):
                problems.append((
                    f"{where}.{key}",
                    f"is {entry.get(key)!r} but {history / name} gives "
                    f"{expected.get(key)!r}",
                ))
    for name in sorted(files):
        day = DAY_FILE.match(name).group(1)
        if day not in listed:
            problems.append((str(path), f"has no entry for {history / name}"))
    if listed != sorted(listed):
        problems.append((f"{path}: days", "are not sorted by date"))
    return problems


def audit(history: Path) -> tuple[list[str], list[Problem]]:
    """Return the archived days, oldest first, and every problem found."""
    if not history.is_dir():
        return [], [(str(history), "is not a directory")]
    problems: list[Problem] = []
    snapshots: dict[str, Any] = {}
    files: set[str] = set()
    for path in sorted(history.iterdir()):
        if path.name == MANIFEST_NAME:
            continue
        match = DAY_FILE.match(path.name)
        if not match or not path.is_file():
            kind = "directory" if path.is_dir() else "file"
            problems.append((str(path), f"unexpected {kind}; the archive holds only "
                             f"{MANIFEST_NAME} and YYYY-MM-DD.json closes"))
            continue
        files.add(path.name)
        try:
            snapshot = read_json(path)
        except (OSError, UnicodeDecodeError, ValueError) as exc:
            problems.append((str(path), f"is not valid JSON: {exc}"))
            continue
        snapshots[match.group(1)] = snapshot
        problems += audit_day(path, match.group(1), snapshot)
    problems += audit_index(history, snapshots, files)
    # The checks above name each difference; this catches any they don't.
    index = history / MANIFEST_NAME
    if not problems and read_json(index) != build_manifest(history):
        problems.append((str(index), "differs from build_manifest() of the directory"))
    return sorted(name.removesuffix(".json") for name in files), problems


def close_deadline(day: date) -> datetime:
    """When `day`'s close must be in the archive."""
    return datetime.combine(day + timedelta(days=1), LATEST_CLOSE_DEADLINE, ISTANBUL)


def expected_latest_close(now: datetime) -> date:
    """The newest trading day whose close_deadline() has passed at `now`."""
    local = now.astimezone(ISTANBUL)
    day = local.date() - timedelta(days=1 if local.time() >= LATEST_CLOSE_DEADLINE else 2)
    return day if is_trading_day(day) else previous_trading_day(day)


def audit_latest(history: Path, days: list[str], now: datetime) -> tuple[list[Problem], list[date]]:
    """Check that the archive holds the close expected at `now`.

    Returns a problem when the newest archived close is older than
    expected_latest_close(now), and every trading day from the oldest archived
    close to that day with no close, which is reported but is not a problem.
    """
    expected = expected_latest_close(now)
    deadline = f"deadline {close_deadline(expected):%Y-%m-%d %H:%M} TRT"
    archived = set()
    for day in days:
        try:
            archived.add(date.fromisoformat(day))
        except ValueError:
            continue  # not a real date; audit_day() has already reported it
    if not archived:
        return [(str(history), f"has no archived close, but {expected} is expected "
                 f"({deadline})")], []
    problems: list[Problem] = []
    latest = max(archived)
    if latest < expected:
        problems.append((str(history), f"latest close {latest} is older than the "
                         f"expected {expected} ({deadline})"))
    gaps, day = [], min(archived)
    while day <= expected:
        if is_trading_day(day) and day not in archived:
            gaps.append(day)
        day += timedelta(days=1)
    return problems, gaps


def closes(count: int) -> str:
    return f"{count} archived close{'' if count == 1 else 's'}"


def moment(value: str) -> datetime:
    """An ISO 8601 date and time with its UTC offset, for --now."""
    try:
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError as exc:
        raise argparse.ArgumentTypeError(str(exc)) from exc
    if parsed.tzinfo is None:
        raise argparse.ArgumentTypeError(
            f"{value} has no UTC offset, e.g. 2026-12-04T00:50:00+03:00")
    return parsed


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("history", type=Path, help="history/ directory of a data-history checkout")
    parser.add_argument(
        "--expect-latest", action="store_true",
        help="also fail when the newest close is older than the latest trading "
             "day whose deadline has passed, and note uncaptured trading days",
    )
    parser.add_argument(
        "--now", type=moment, default=None, metavar="ISO_DATETIME",
        help="the time --expect-latest checks at, with its UTC offset "
             "(default: the current time)",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    history = args.history
    days, problems = audit(history)
    gaps: list[date] = []
    if args.expect_latest:
        latest_problems, gaps = audit_latest(
            history, days, args.now or datetime.now(ISTANBUL))
        problems += latest_problems
    for path, reason in problems:
        print(f"{path}: {reason}")
    if gaps:
        print(f"note: {len(gaps)} trading day{'' if len(gaps) == 1 else 's'} not "
              f"captured: {', '.join(day.isoformat() for day in gaps)}")
    if problems:
        print(f"{len(problems)} problem{'' if len(problems) == 1 else 's'} "
              f"in {history} ({closes(len(days))})")
        raise SystemExit(1)
    span = f" ({days[0]} to {days[-1]})" if days else ""
    latest = f", latest close {days[-1]} as expected" if args.expect_latest else ""
    print(f"{history}: {closes(len(days))}{span}, index consistent{latest}")


if __name__ == "__main__":
    main()
