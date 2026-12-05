from datetime import date
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

from scripts import build_calendar
from scripts.market_calendar import public_holidays


ROOT = Path(__file__).resolve().parent.parent


def closure_dates(calendar):
    return [entry["date"] for entry in calendar["closures"]]


class CalendarClosureTests(unittest.TestCase):
    def setUp(self):
        self.calendar = build_calendar.build_calendar(date(2026, 10, 26), date(2026, 12, 4))
        self.dates = closure_dates(self.calendar)

    def test_lists_a_weekday_public_holiday_with_its_english_name(self):
        self.assertIn({"date": "2026-10-29", "name": "Republic Day"}, self.calendar["closures"])
        self.assertIn({"date": "2026-07-15", "name": "Democracy and National Unity Day"},
                      self.calendar["closures"])

    def test_half_days_held_a_session_and_are_not_listed(self):
        # The eves of Republic Day and both Eids close at midday.
        for day in ("2026-10-28", "2026-03-19", "2026-05-26"):
            with self.subTest(day=day):
                self.assertNotIn(day, self.dates)

    def test_weekends_are_never_listed(self):
        # Victory Day 2026 and three days of Eid fall on a weekend.
        for day in ("2026-08-30", "2026-03-21", "2026-03-22", "2026-05-30"):
            with self.subTest(day=day):
                self.assertIn(date.fromisoformat(day), public_holidays(2026))
                self.assertNotIn(day, self.dates)
        for day in self.dates:
            with self.subTest(listed=day):
                self.assertLess(date.fromisoformat(day).weekday(), 5)

    def test_ordinary_trading_days_are_not_listed(self):
        for day in ("2026-12-02", "2026-12-03", "2026-10-30", "2026-12-31"):
            with self.subTest(day=day):
                self.assertNotIn(day, self.dates)

    def test_every_weekday_public_holiday_is_listed_once_oldest_first(self):
        expected = sorted(
            day.isoformat()
            for year in (2026, 2027)
            for day in public_holidays(year)
            if day.weekday() < 5
        )
        self.assertEqual(self.dates, expected)

    def test_crosses_the_year_boundary(self):
        # 31 Dec 2026 is a Thursday that traded; 1 Jan 2027 is a Friday holiday.
        self.assertEqual(self.calendar["last_day"], "2027-12-31")
        self.assertNotIn("2026-12-31", self.dates)
        self.assertIn({"date": "2027-01-01", "name": "New Year's Day"}, self.calendar["closures"])

    def test_two_holidays_on_one_day_are_listed_once_with_both_names(self):
        entries = [entry for entry in self.calendar["closures"] if entry["date"] == "2027-05-19"]
        self.assertEqual(len(entries), 1)
        self.assertIn("Commemoration of Atatürk, Youth and Sports Day", entries[0]["name"])
        self.assertIn("Eid al-Adha", entries[0]["name"])


class CalendarRangeTests(unittest.TestCase):
    def test_runs_from_the_earliest_close_through_next_year(self):
        calendar = build_calendar.build_calendar(date(2024, 6, 3), date(2026, 12, 4))
        self.assertEqual(calendar["first_day"], "2024-01-01")
        self.assertEqual(calendar["last_day"], "2027-12-31")
        self.assertIn("2024-10-29", closure_dates(calendar))

    def test_without_closes_covers_this_year_and_next(self):
        calendar = build_calendar.build_calendar(None, date(2026, 12, 4))
        self.assertEqual((calendar["first_day"], calendar["last_day"]), ("2026-01-01", "2027-12-31"))

    def test_states_its_source_and_schema(self):
        calendar = build_calendar.build_calendar(None, date(2026, 12, 4))
        self.assertEqual(calendar["schema_version"], 1)
        self.assertIn("holidays package", calendar["source"])


class CalendarFileTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.dir = Path(self.tmp.name)

    def tearDown(self):
        self.tmp.cleanup()

    def index(self, days):
        path = self.dir / "index.json"
        path.write_text(
            json.dumps({"schema_version": 1, "days": [{"date": day} for day in days]}),
            encoding="utf-8",
        )
        return path

    def test_reads_the_earliest_close_from_the_index(self):
        index = self.index(["2026-10-27", "2025-12-30", "2026-12-04"])
        self.assertEqual(build_calendar.earliest_close(index), date(2025, 12, 30))
        self.assertIsNone(build_calendar.earliest_close(self.index([])))

    def test_writes_the_calendar(self):
        output = self.dir / "site" / "data" / "calendar.json"
        written = build_calendar.write_calendar(
            output, self.index(["2025-12-30"]), today=date(2026, 1, 2)
        )
        self.assertEqual(json.loads(output.read_text(encoding="utf-8")), written)
        self.assertEqual(written["first_day"], "2025-01-01")

    def test_an_unreadable_index_fails(self):
        for content in (None, "{", '{"days": 3}'):
            with self.subTest(content=content):
                path = self.dir / "index.json"
                path.unlink(missing_ok=True)
                if content is not None:
                    path.write_text(content, encoding="utf-8")
                with self.assertRaises(build_calendar.CalendarError):
                    build_calendar.earliest_close(path)

    def run_script(self, *args, env=None):
        return subprocess.run(
            [sys.executable, "scripts/build_calendar.py", *args],
            cwd=ROOT,
            env={**os.environ, **(env or {})},
            capture_output=True,
            text=True,
        )

    def test_script_writes_the_file(self):
        output = self.dir / "calendar.json"
        result = self.run_script(str(output), str(self.index(["2026-10-26"])))
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("VİOP closures", result.stdout)
        self.assertIn("2026-10-29", closure_dates(json.loads(output.read_text(encoding="utf-8"))))

    def test_script_without_an_index_fails(self):
        result = self.run_script(str(self.dir / "calendar.json"), str(self.dir / "missing.json"))
        self.assertEqual(result.returncode, 1)
        self.assertIn("Market calendar not built: History index is missing", result.stderr)

    def test_script_without_holidays_fails_with_a_clear_message(self):
        # A holidays module that can't be imported, ahead of the real one.
        shim = self.dir / "shim" / "holidays"
        shim.mkdir(parents=True)
        (shim / "__init__.py").write_text(
            "raise ModuleNotFoundError(\"No module named 'holidays'\", name='holidays')\n",
            encoding="utf-8",
        )
        result = self.run_script(
            str(self.dir / "calendar.json"),
            str(self.index([])),
            env={"PYTHONPATH": str(shim.parent)},
        )
        self.assertEqual(result.returncode, 1)
        self.assertIn("needs the holidays package", result.stderr)
        self.assertNotIn("Traceback", result.stderr)
        self.assertFalse((self.dir / "calendar.json").exists())


if __name__ == "__main__":
    unittest.main()
