import contextlib
from datetime import date, datetime
import io
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest import mock

from scripts.archive_snapshot import update_manifest
from scripts.audit_history import (
    LEGACY_NEXT_DAY_CLOSES,
    audit,
    audit_latest,
    expected_latest_close,
    main,
)


ROOT = Path(__file__).resolve().parent.parent
FIXTURE = ROOT / "tests" / "fixtures" / "market.json"
# Three ordinary trading days, each archived from a snapshot taken after its
# close (23:15 Istanbul time or later, or before the next session opens).
CLOSES = {
    "2026-10-05": "2026-10-05T23:20:00+03:00",
    "2026-10-06": "2026-10-07T00:45:00+03:00",
    "2026-10-07": "2026-10-07T23:30:00+03:00",
}


class AuditHistoryTests(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.history = Path(temporary.name) / "history"
        self.history.mkdir()
        for day, generated_at in CLOSES.items():
            self.write_day(day, generated_at=generated_at)
        update_manifest(self.history)

    def write_day(self, day, **changes):
        """Write the fixture as day's close, dated to that session unless changed."""
        snapshot = json.loads(FIXTURE.read_text(encoding="utf-8"))
        snapshot.update({"market_date": day, **changes})
        path = self.history / f"{day}.json"
        path.write_text(json.dumps(snapshot, ensure_ascii=False, indent=2) + "\n",
                        encoding="utf-8")
        return path

    def read_index(self):
        return json.loads((self.history / "index.json").read_text(encoding="utf-8"))

    def write_index(self, index):
        (self.history / "index.json").write_text(json.dumps(index), encoding="utf-8")

    def problems(self):
        return audit(self.history)[1]

    def assert_problem(self, path, *fragments):
        """Assert that some problem names path, with every fragment in its reason."""
        problems = self.problems()
        for where, reason in problems:
            if where == str(path) and all(f in reason for f in fragments):
                return
        self.fail(f"no problem at {path} with {fragments}; got {problems}")

    def test_clean_archive_passes(self):
        self.assertEqual(audit(self.history), (list(CLOSES), []))

    def test_cli_prints_a_summary_and_exits_zero(self):
        result = subprocess.run(
            [sys.executable, "-m", "scripts.audit_history", str(self.history)],
            cwd=ROOT, capture_output=True, text=True,
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertEqual(
            result.stdout,
            f"{self.history}: 3 archived closes (2026-10-05 to 2026-10-07), "
            "index consistent\n",
        )

    def test_cli_lists_each_problem_and_exits_nonzero(self):
        (self.history / "2026-10-07.json.tmp").write_text("{}", encoding="utf-8")
        output = io.StringIO()
        argv = ["audit_history", str(self.history)]
        with mock.patch.object(sys, "argv", argv), contextlib.redirect_stdout(output), \
                self.assertRaises(SystemExit) as exit:
            main()
        self.assertEqual(exit.exception.code, 1)
        lines = output.getvalue().splitlines()
        self.assertTrue(lines[0].startswith(f"{self.history / '2026-10-07.json.tmp'}: "))
        self.assertEqual(lines[-1], f"1 problem in {self.history} (3 archived closes)")

    def test_empty_archive_with_its_index_passes(self):
        for day in CLOSES:
            (self.history / f"{day}.json").unlink()
        update_manifest(self.history)
        self.assertEqual(audit(self.history), ([], []))

    def test_missing_directory_is_reported(self):
        missing = self.history.parent / "nowhere"
        self.assertEqual(audit(missing), ([], [(str(missing), "is not a directory")]))

    # Day files

    def test_schema_invalid_day_is_reported_with_its_field(self):
        snapshot = json.loads(FIXTURE.read_text(encoding="utf-8"))
        snapshot["generated_at"] = CLOSES["2026-10-06"]
        snapshot["markets"]["USDTRY"]["contracts"][0]["last"] = "42.5"
        (self.history / "2026-10-06.json").write_text(json.dumps(snapshot), encoding="utf-8")
        self.assert_problem(
            f"{self.history / '2026-10-06.json'}: markets.USDTRY.contracts[0].last",
            "number",
        )

    def test_unsupported_schema_version_is_reported(self):
        self.write_day("2026-10-06", generated_at=CLOSES["2026-10-06"], schema_version=5)
        self.assert_problem(f"{self.history / '2026-10-06.json'}: schema_version")

    def test_day_file_that_is_not_json_is_reported(self):
        (self.history / "2026-10-06.json").write_text("{not json", encoding="utf-8")
        self.assert_problem(self.history / "2026-10-06.json", "not valid JSON")

    def test_generated_at_for_another_day_is_reported(self):
        # A close of 7 Oct saved under 6 Oct's name, as a renamed file would be.
        self.write_day("2026-10-06", generated_at=CLOSES["2026-10-07"])
        update_manifest(self.history)
        self.assert_problem(
            self.history / "2026-10-06.json", "is the close of 2026-10-07, not 2026-10-06",
        )

    def test_close_dated_to_another_session_is_reported(self):
        # Captured after midnight and dated to the next day, as the three legacy
        # closes were before archive() checked market_date.
        self.write_day("2026-10-06", generated_at=CLOSES["2026-10-06"], market_date="2026-10-07")
        update_manifest(self.history)
        self.assertEqual(self.problems(), [(
            str(self.history / "2026-10-06.json"),
            "market_date 2026-10-07 is not 2026-10-06, the session it closes, so its "
            "days left and yields are counted from another day",
        )])

    def test_pinned_legacy_closes_dated_to_the_next_day_pass(self):
        captured = {
            "2026-10-26": "2026-10-27T00:45:06+03:00",
            "2026-11-10": "2026-11-11T02:33:23+03:00",
            "2026-11-11": "2026-11-12T01:50:08+03:00",
        }
        self.assertEqual(sorted(captured), sorted(LEGACY_NEXT_DAY_CLOSES))
        for day, generated_at in captured.items():
            self.write_day(day, generated_at=generated_at,
                           market_date=LEGACY_NEXT_DAY_CLOSES[day])
        update_manifest(self.history)
        self.assertEqual(audit(self.history), (sorted([*CLOSES, *captured]), []))

    def test_legacy_close_with_another_market_date_is_reported(self):
        self.write_day("2026-11-11", generated_at="2026-11-12T01:50:08+03:00",
                       market_date="2026-11-13")
        update_manifest(self.history)
        self.assert_problem(
            self.history / "2026-11-11.json",
            "market_date 2026-11-13 is not 2026-11-12", "LEGACY_NEXT_DAY_CLOSES",
        )

    def test_renamed_day_file_is_reported(self):
        (self.history / "2026-10-07.json").rename(self.history / "2026-10-08.json")
        self.assert_problem(self.history / "2026-10-08.json", "not 2026-10-08")
        self.assert_problem(f"{self.history / 'index.json'}: days[2]", "does not exist")
        self.assert_problem(self.history / "index.json", "no entry for")

    def test_mid_session_generated_at_is_reported(self):
        self.write_day("2026-10-06", generated_at="2026-10-06T14:06:12+03:00")
        update_manifest(self.history)
        self.assert_problem(
            self.history / "2026-10-06.json", "during a VİOP session", "not an end-of-day",
        )

    def test_unreadable_generated_at_is_reported_once(self):
        self.write_day("2026-10-06", generated_at="yesterday")
        problems = [p for p in self.problems() if p[0].startswith(
            str(self.history / "2026-10-06.json"))]
        self.assertEqual(len(problems), 1, problems)
        self.assertIn("generated_at", problems[0][0])

    # Anything else in the directory

    def test_leftover_tmp_file_is_reported(self):
        (self.history / "2026-10-08.json.tmp").write_text("{}", encoding="utf-8")
        self.assert_problem(self.history / "2026-10-08.json.tmp", "unexpected file")

    def test_index_tmp_file_is_reported(self):
        (self.history / "index.json.tmp").write_text("{}", encoding="utf-8")
        self.assert_problem(self.history / "index.json.tmp", "unexpected file")

    def test_unexpected_names_are_reported(self):
        for name in ("notes.txt", "2026-10-8.json", ".DS_Store"):
            (self.history / name).write_text("", encoding="utf-8")
        (self.history / "2026-10-09.json").mkdir()
        for name in ("notes.txt", "2026-10-8.json", ".DS_Store"):
            self.assert_problem(self.history / name, "unexpected file")
        self.assert_problem(self.history / "2026-10-09.json", "unexpected directory")

    # index.json

    def test_missing_index_is_reported(self):
        (self.history / "index.json").unlink()
        self.assertEqual(self.problems(), [(str(self.history / "index.json"), "is missing")])

    def test_unparseable_index_is_reported(self):
        (self.history / "index.json").write_text('{"days": [', encoding="utf-8")
        self.assert_problem(self.history / "index.json", "not valid JSON")

    def test_index_without_a_days_list_is_reported(self):
        self.write_index({"schema_version": 1})
        self.assert_problem(self.history / "index.json", '"days" list')

    def test_index_missing_an_entry_for_a_file_is_reported(self):
        index = self.read_index()
        del index["days"][1]
        self.write_index(index)
        self.assert_problem(
            self.history / "index.json", f"no entry for {self.history / '2026-10-06.json'}",
        )

    def test_index_entry_without_a_file_is_reported(self):
        (self.history / "2026-10-06.json").unlink()
        self.assert_problem(
            f"{self.history / 'index.json'}: days[1]",
            "lists 2026-10-06", f"{self.history / '2026-10-06.json'} does not exist",
        )

    def test_index_entry_with_another_generated_at_is_reported(self):
        index = self.read_index()
        index["days"][2]["generated_at"] = "2026-10-07T23:45:00+03:00"
        self.write_index(index)
        self.assert_problem(
            f"{self.history / 'index.json'}: days[2].generated_at",
            "2026-10-07T23:45:00+03:00", "2026-10-07T23:30:00+03:00",
        )

    def test_index_entry_with_other_markets_is_reported(self):
        index = self.read_index()
        index["days"][0]["markets"] = ["USDTRY", "EURTRY"]
        self.write_index(index)
        self.assert_problem(f"{self.history / 'index.json'}: days[0].markets")

    def test_index_entry_with_an_extra_key_is_reported(self):
        index = self.read_index()
        index["days"][0]["note"] = "hand edited"
        self.write_index(index)
        self.assert_problem(f"{self.history / 'index.json'}: days[0].note")

    def test_reordered_index_is_reported(self):
        index = self.read_index()
        index["days"].reverse()
        self.write_index(index)
        self.assertEqual(
            self.problems(),
            [(f"{self.history / 'index.json'}: days", "are not sorted by date")],
        )

    def test_duplicate_index_entry_is_reported(self):
        index = self.read_index()
        index["days"].append(index["days"][0])
        self.write_index(index)
        self.assert_problem(f"{self.history / 'index.json'}: days[3]", "more than once")

    def test_index_entry_without_a_date_is_reported(self):
        index = self.read_index()
        index["days"].append({"generated_at": CLOSES["2026-10-07"]})
        self.write_index(index)
        self.assert_problem(f"{self.history / 'index.json'}: days[3]", "has no date")

    def test_index_schema_version_and_extra_keys_are_reported(self):
        index = self.read_index()
        index["schema_version"] = 2
        index["updated"] = "today"
        self.write_index(index)
        self.assert_problem(f"{self.history / 'index.json'}: schema_version", "expected 1")
        self.assert_problem(self.history / "index.json", "unexpected keys ['updated']")


def at(value):
    return datetime.fromisoformat(value)


class ExpectedLatestCloseTests(unittest.TestCase):
    """expected_latest_close(): the newest trading day whose close was due by
    00:30 TRT on the next calendar day."""

    def assert_expected(self, now, day):
        self.assertEqual(expected_latest_close(at(now)), date.fromisoformat(day), now)

    def test_weekday_after_the_deadline(self):
        self.assert_expected("2026-12-04T00:50:00+03:00", "2026-12-03")
        self.assert_expected("2026-12-04T00:30:00+03:00", "2026-12-03")

    def test_weekday_before_the_deadline(self):
        self.assert_expected("2026-12-04T00:20:00+03:00", "2026-12-02")
        self.assert_expected("2026-12-04T00:29:59+03:00", "2026-12-02")
        # Thursday's own close is not due until Friday 00:30.
        self.assert_expected("2026-12-03T23:50:00+03:00", "2026-12-02")

    def test_other_offsets_are_read_in_istanbul_time(self):
        self.assert_expected("2026-12-03T21:50:00+00:00", "2026-12-03")  # 00:50 TRT
        self.assert_expected("2026-12-03T21:20:00+00:00", "2026-12-02")  # 00:20 TRT

    def test_friday_close_is_expected_over_the_weekend(self):
        for now in ("2026-12-05T00:50:00+03:00", "2026-12-06T12:00:00+03:00",
                    "2026-12-07T08:00:00+03:00", "2026-12-07T23:59:00+03:00",
                    "2026-12-08T00:29:00+03:00"):
            self.assert_expected(now, "2026-12-04")
        self.assert_expected("2026-12-08T00:50:00+03:00", "2026-12-07")

    def test_friday_close_is_not_due_before_saturday_00_30(self):
        self.assert_expected("2026-12-05T00:20:00+03:00", "2026-12-03")

    def test_holiday_is_skipped(self):
        # 29 Oct 2026, Republic Day, is a public holiday: VİOP doesn't trade.
        self.assert_expected("2026-10-30T00:50:00+03:00", "2026-10-28")
        self.assert_expected("2026-10-31T00:50:00+03:00", "2026-10-30")

    def test_year_end_close_is_expected_through_the_new_year_holiday(self):
        for now in ("2027-01-01T00:50:00+03:00", "2027-01-02T00:50:00+03:00",
                    "2027-01-04T08:00:00+03:00", "2027-01-05T00:20:00+03:00"):
            self.assert_expected(now, "2026-12-31")
        self.assert_expected("2027-01-05T00:50:00+03:00", "2027-01-04")


class AuditLatestTests(unittest.TestCase):
    """--expect-latest: a missing latest close fails, older gaps are notes."""

    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.history = Path(temporary.name) / "history"
        self.history.mkdir()

    def archive(self, *closes):
        """Archive each (day, generated_at) close and write the index."""
        snapshot = json.loads(FIXTURE.read_text(encoding="utf-8"))
        for day, generated_at in closes:
            snapshot.update(market_date=day, generated_at=generated_at)
            (self.history / f"{day}.json").write_text(
                json.dumps(snapshot, ensure_ascii=False), encoding="utf-8")
        update_manifest(self.history)

    def check(self, days, now):
        return audit_latest(self.history, days, at(now))

    def run_cli(self, *args):
        return subprocess.run(
            [sys.executable, "-m", "scripts.audit_history", str(self.history), *args],
            cwd=ROOT, capture_output=True, text=True,
        )

    def test_expected_close_present_passes(self):
        days = ["2026-12-01", "2026-12-02", "2026-12-03"]
        self.assertEqual(self.check(days, "2026-12-04T00:50:00+03:00"), ([], []))

    def test_missing_weekday_close_fails_naming_both_dates(self):
        problems, gaps = self.check(["2026-11-30", "2026-12-01"], "2026-12-04T00:50:00+03:00")
        self.assertEqual(problems, [(
            str(self.history),
            "latest close 2026-12-01 is older than the expected 2026-12-03 "
            "(deadline 2026-12-04 00:30 TRT)",
        )])
        self.assertEqual(gaps, [date(2026, 12, 2), date(2026, 12, 3)])

    def test_deadline(self):
        days = ["2026-12-01", "2026-12-02"]
        self.assertEqual(self.check(days, "2026-12-04T00:20:00+03:00"), ([], []))
        problems, gaps = self.check(days, "2026-12-04T00:30:00+03:00")
        self.assertEqual(len(problems), 1)
        self.assertIn("expected 2026-12-03", problems[0][1])
        self.assertEqual(gaps, [date(2026, 12, 3)])

    def test_close_archived_late_but_before_the_deadline_passes(self):
        # Thursday's close, captured at 00:10 on Friday, before the deadline.
        days = ["2026-12-02", "2026-12-03"]
        self.assertEqual(self.check(days, "2026-12-04T00:20:00+03:00"), ([], []))
        self.assertEqual(self.check(days, "2026-12-04T00:50:00+03:00"), ([], []))

    def test_friday_close_satisfies_saturday_and_monday(self):
        days = ["2026-12-03", "2026-12-04"]
        for now in ("2026-12-05T00:50:00+03:00", "2026-12-07T08:00:00+03:00"):
            self.assertEqual(self.check(days, now), ([], []), now)
        problems, gaps = self.check(days, "2026-12-08T00:50:00+03:00")
        self.assertIn("expected 2026-12-07", problems[0][1])
        self.assertEqual(gaps, [date(2026, 12, 7)])

    def test_old_gap_is_reported_but_does_not_fail(self):
        days = ["2026-11-30", "2026-12-01", "2026-12-03"]
        self.assertEqual(self.check(days, "2026-12-04T00:50:00+03:00"),
                         ([], [date(2026, 12, 2)]))

    def test_holiday_and_weekends_are_not_gaps(self):
        # 29 Oct 2026 is Republic Day; 31 Oct and 1 Nov are a weekend.
        days = ["2026-10-28", "2026-10-30", "2026-11-02"]
        self.assertEqual(self.check(days, "2026-11-03T00:50:00+03:00"), ([], []))
        self.assertEqual(self.check(["2026-10-28"], "2026-10-30T00:50:00+03:00"), ([], []))
        problems, gaps = self.check(["2026-10-27"], "2026-10-30T00:50:00+03:00")
        self.assertIn("expected 2026-10-28", problems[0][1])
        self.assertEqual(gaps, [date(2026, 10, 28)])

    def test_year_end_close_through_the_new_year_holiday(self):
        days = ["2026-12-30", "2026-12-31"]
        for now in ("2027-01-01T00:50:00+03:00", "2027-01-04T08:00:00+03:00"):
            self.assertEqual(self.check(days, now), ([], []), now)
        problems, _ = self.check(["2026-12-30"], "2027-01-01T00:50:00+03:00")
        self.assertEqual(problems, [(
            str(self.history),
            "latest close 2026-12-30 is older than the expected 2026-12-31 "
            "(deadline 2027-01-01 00:30 TRT)",
        )])

    def test_legacy_next_day_closes_count_as_their_file_day(self):
        days = sorted(LEGACY_NEXT_DAY_CLOSES)
        self.assertEqual(self.check(days, "2026-11-12T00:50:00+03:00")[0], [])

    def test_empty_archive_fails(self):
        self.assertEqual(self.check([], "2026-12-04T00:50:00+03:00"), ([(
            str(self.history),
            "has no archived close, but 2026-12-03 is expected "
            "(deadline 2026-12-04 00:30 TRT)",
        )], []))

    # The command line

    def test_cli_fails_on_a_missing_latest_close(self):
        self.archive(("2026-11-30", "2026-11-30T23:20:00+03:00"),
                     ("2026-12-01", "2026-12-01T23:20:00+03:00"))
        result = self.run_cli("--expect-latest", "--now", "2026-12-04T00:50:00+03:00")
        self.assertEqual(result.returncode, 1, result.stdout + result.stderr)
        self.assertEqual(result.stdout.splitlines(), [
            f"{self.history}: latest close 2026-12-01 is older than the expected "
            "2026-12-03 (deadline 2026-12-04 00:30 TRT)",
            "note: 2 trading days not captured: 2026-12-02, 2026-12-03",
            f"1 problem in {self.history} (2 archived closes)",
        ])

    def test_cli_passes_with_the_expected_close_and_notes_the_gap(self):
        self.archive(("2026-12-01", "2026-12-01T23:20:00+03:00"),
                     ("2026-12-03", "2026-12-04T00:10:00+03:00"))
        result = self.run_cli("--expect-latest", "--now", "2026-12-04T00:50:00+03:00")
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertEqual(result.stdout.splitlines(), [
            "note: 1 trading day not captured: 2026-12-02",
            f"{self.history}: 2 archived closes (2026-12-01 to 2026-12-03), "
            "index consistent, latest close 2026-12-03 as expected",
        ])

    def test_cli_before_the_deadline_expects_the_previous_close(self):
        self.archive(("2026-12-01", "2026-12-01T23:20:00+03:00"),
                     ("2026-12-02", "2026-12-02T23:20:00+03:00"))
        result = self.run_cli("--expect-latest", "--now", "2026-12-04T00:20:00+03:00")
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertEqual(
            result.stdout,
            f"{self.history}: 2 archived closes (2026-12-01 to 2026-12-02), "
            "index consistent, latest close 2026-12-02 as expected\n",
        )

    def test_cli_empty_archive_fails(self):
        self.archive()
        result = self.run_cli("--expect-latest", "--now", "2026-12-04T00:50:00+03:00")
        self.assertEqual(result.returncode, 1, result.stdout + result.stderr)
        self.assertEqual(result.stdout.splitlines(), [
            f"{self.history}: has no archived close, but 2026-12-03 is expected "
            "(deadline 2026-12-04 00:30 TRT)",
            f"1 problem in {self.history} (0 archived closes)",
        ])

    def test_cli_reports_other_problems_and_the_latest_close_together(self):
        self.archive(("2026-12-01", "2026-12-01T23:20:00+03:00"))
        (self.history / "notes.txt").write_text("", encoding="utf-8")
        result = self.run_cli("--expect-latest", "--now", "2026-12-04T00:50:00+03:00")
        self.assertEqual(result.returncode, 1, result.stdout + result.stderr)
        lines = result.stdout.splitlines()
        self.assertTrue(lines[0].startswith(f"{self.history / 'notes.txt'}: unexpected file"))
        self.assertIn("latest close 2026-12-01 is older than the expected 2026-12-03", lines[1])
        self.assertEqual(lines[-1], f"2 problems in {self.history} (1 archived close)")

    def test_cli_without_the_flag_ignores_a_stale_archive(self):
        self.archive(("2026-12-01", "2026-12-01T23:20:00+03:00"))
        result = self.run_cli("--now", "2026-12-04T00:50:00+03:00")
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertEqual(
            result.stdout,
            f"{self.history}: 1 archived close (2026-12-01 to 2026-12-01), "
            "index consistent\n",
        )

    def test_cli_defaults_to_the_current_time(self):
        self.archive(("2026-12-01", "2026-12-01T23:20:00+03:00"))
        result = self.run_cli("--expect-latest")
        # Any time from 2 Dec 2026 00:30 TRT on expects a later close than this.
        self.assertEqual(result.returncode, 1, result.stdout + result.stderr)
        self.assertIn("latest close 2026-12-01 is older than the expected", result.stdout)

    def test_cli_refuses_a_now_without_an_offset(self):
        result = self.run_cli("--expect-latest", "--now", "2026-12-04T00:50:00")
        self.assertEqual(result.returncode, 2)
        self.assertIn("has no UTC offset", result.stderr)


if __name__ == "__main__":
    unittest.main()
