"""Offline checks that constraints.txt still matches the requirements files.

constraints.txt pins every package requirements.txt, requirements-borsapy.txt
and requirements-dev.txt install, directly or transitively, and every pip install in the workflows
passes it with --constraint. scripts/lock_dependencies.sh regenerates it with
uv, which needs the network, so CI never runs it. These checks catch the
mistakes it would have fixed: a direct pin bumped without re-locking, a line
pip would not read as an exact pin, a package pinned twice for the same
environments, and a lock script that drifted from the command recorded in the
file's header. requirements.txt also lists borsapy's own dependencies as
ranges, because borsapy is installed with --no-deps (its tradingview-screener
dependency is gone from PyPI); those only need to be locked, and when borsapy
is installed they must match its metadata.

Stdlib only, so the checks run before any dependency is installed.
"""

from importlib import metadata
from pathlib import Path
import re
import unittest


ROOT = Path(__file__).resolve().parent.parent
CONSTRAINTS = ROOT / "constraints.txt"
REQUIREMENT_FILES = ("requirements.txt", "requirements-borsapy.txt", "requirements-dev.txt")
EXCLUDES = ROOT / "constraints-exclude.txt"
LOCK_SCRIPT = ROOT / "scripts" / "lock_dependencies.sh"

# An exact pin with an optional environment marker, as uv writes them:
# `numpy==2.2.6 ; python_full_version < '3.11'`. No extras (pip refuses them
# in a constraints file), no ranges, no URLs.
PIN = re.compile(
    r"^(?P<name>[A-Za-z0-9](?:[A-Za-z0-9._-]*[A-Za-z0-9])?)"
    r"==(?P<version>[A-Za-z0-9][A-Za-z0-9.+!_-]*)"
    r"(?:\s*;\s*(?P<marker>\S.*))?$"
)
# A lower bound, as borsapy's metadata declares its dependencies: `pandas>=2.0.0`.
RANGE = re.compile(
    r"^(?P<name>[A-Za-z0-9](?:[A-Za-z0-9._-]*[A-Za-z0-9])?)"
    r"(?P<spec>>=[A-Za-z0-9][A-Za-z0-9.+!_-]*)$"
)
UV_COMMAND = re.compile(r"(uv pip compile [^\n]*?-o constraints\.txt)(?![\w.])")


def normalize(name):
    """PEP 503 name normalization: case and runs of -, _ and . don't matter."""
    return re.sub(r"[-_.]+", "-", name).lower()


def requirement_lines(text):
    """Each requirement or pin with its comment stripped, skipping blanks."""
    for line in text.splitlines():
        line = line.split("#", 1)[0].strip()
        if line:
            yield line


def parse_pins(lines):
    """[(normalized name, version, marker or None)] for each exact pin, and the
    lines that aren't one."""
    pins, bad = [], []
    for line in lines:
        match = PIN.match(line)
        if match:
            pins.append((
                normalize(match["name"]),
                match["version"],
                match["marker"].strip() if match["marker"] else None,
            ))
        else:
            bad.append(line)
    return pins, bad


def split_requirements(name):
    """(exact pins, lower-bound ranges as (normalized name, spec)) in one
    requirement file; any other line fails."""
    pins, rest = parse_pins(
        requirement_lines((ROOT / name).read_text(encoding="utf-8"))
    )
    ranges, bad = [], []
    for line in rest:
        match = RANGE.match(line)
        if match:
            ranges.append((normalize(match["name"]), match["spec"]))
        else:
            bad.append(line)
    if bad:
        raise AssertionError(f"{name} has lines that are neither exact pins nor >= ranges: {bad}")
    return pins, ranges


def direct_pins():
    pins = []
    for name in REQUIREMENT_FILES:
        found, _ = split_requirements(name)
        pins.extend((name, pin) for pin in found)
    return pins


def direct_ranges():
    ranges = []
    for name in REQUIREMENT_FILES:
        _, found = split_requirements(name)
        ranges.extend((name, item) for item in found)
    return ranges


def excluded_names():
    return [normalize(line) for line in requirement_lines(EXCLUDES.read_text(encoding="utf-8"))]


def constraint_pins():
    return parse_pins(requirement_lines(CONSTRAINTS.read_text(encoding="utf-8")))


def mismatches(direct, constraints):
    """Direct pins constraints.txt lacks, or pins at another version in any
    marker branch, as readable strings."""
    problems = []
    for source, (name, version, _) in direct:
        entries = [(v, m) for n, v, m in constraints if n == name]
        if not entries:
            problems.append(f"{name}=={version} ({source}) is not in constraints.txt")
        for other, marker in entries:
            if other != version:
                where = f" ; {marker}" if marker else ""
                problems.append(
                    f"{name}=={version} ({source}) but constraints.txt has "
                    f"{name}=={other}{where}"
                )
    return problems


class ConstraintsFormatTests(unittest.TestCase):
    def test_every_line_is_an_exact_pin(self):
        pins, bad = constraint_pins()
        self.assertEqual(bad, [], "every line must be name==version [; marker]")
        self.assertGreater(len(pins), 20, "the reader found too few pins")

    def test_no_name_is_pinned_twice_for_the_same_marker(self):
        pins, _ = constraint_pins()
        seen = {}
        for name, version, marker in pins:
            with self.subTest(package=name, marker=marker):
                self.assertNotIn(
                    (name, marker), seen,
                    f"{name} is pinned to both {seen.get((name, marker))} and {version}",
                )
                seen[(name, marker)] = version

    def test_a_package_pinned_more_than_once_has_a_marker_on_each(self):
        """Two versions of one package only make sense for different
        environments; an unmarked line would apply everywhere."""
        pins, _ = constraint_pins()
        counts = {}
        for name, _, _ in pins:
            counts[name] = counts.get(name, 0) + 1
        for name, version, marker in pins:
            if counts[name] > 1:
                with self.subTest(package=name, version=version):
                    self.assertIsNotNone(marker)


class DirectPinTests(unittest.TestCase):
    def test_every_direct_pin_is_locked_at_its_version(self):
        """Bumping a pin in requirements.txt or requirements-dev.txt without
        running scripts/lock_dependencies.sh fails here."""
        pins, _ = constraint_pins()
        direct = direct_pins()
        self.assertTrue(direct, "the reader found no direct pins")
        self.assertEqual(mismatches(direct, pins), [])

    def test_a_bumped_pin_is_caught(self):
        """Guards the check above against passing vacuously."""
        pins, _ = constraint_pins()
        bumped = [
            (source, (name, version + ".1", marker))
            for source, (name, version, marker) in direct_pins()
        ]
        self.assertEqual(len(mismatches(bumped, pins)), len(bumped))
        missing = [("requirements.txt", ("not-a-real-package", "1.0", None))]
        self.assertEqual(len(mismatches(missing, pins)), 1)

    def test_every_range_requirement_is_locked(self):
        """borsapy's dependencies are listed as ranges; constraints.txt must
        still pin each one."""
        locked = {name for name, _, _ in constraint_pins()[0]}
        ranges = direct_ranges()
        self.assertTrue(ranges, "the reader found no range requirements")
        for source, (name, spec) in ranges:
            with self.subTest(package=name, source=source):
                self.assertIn(name, locked)

    def test_only_requirements_txt_uses_ranges(self):
        """Ranges exist for borsapy's --no-deps install; the other files keep
        exact pins."""
        for name in REQUIREMENT_FILES:
            if name != "requirements.txt":
                with self.subTest(file=name):
                    self.assertEqual(split_requirements(name)[1], [])

    def test_marker_branches_are_all_checked(self):
        pins = [
            ("numpy", "2.2.6", "python_full_version < '3.11'"),
            ("numpy", "2.5.5", "python_full_version >= '3.12'"),
        ]
        direct = [("requirements.txt", ("numpy", "2.2.6", None))]
        self.assertEqual(len(mismatches(direct, pins)), 1)


class BorsapyWithoutScreenerTests(unittest.TestCase):
    """borsapy is installed alone with --no-deps, its dependencies come from
    requirements.txt, and tradingview-screener is never locked or installed."""

    def test_borsapy_is_alone_in_its_own_file(self):
        pins, ranges = split_requirements("requirements-borsapy.txt")
        self.assertEqual([name for name, _, _ in pins], ["borsapy"])
        self.assertEqual(ranges, [])
        for name in ("requirements.txt", "requirements-dev.txt"):
            with self.subTest(file=name):
                pins, ranges = split_requirements(name)
                names = [n for n, _, _ in pins] + [n for n, _ in ranges]
                self.assertNotIn("borsapy", names)

    def test_tradingview_screener_is_excluded_and_unlocked(self):
        self.assertIn("tradingview-screener", excluded_names())
        locked = {name for name, _, _ in constraint_pins()[0]}
        for name in excluded_names():
            with self.subTest(package=name):
                self.assertNotIn(name, locked)
        for name in REQUIREMENT_FILES:
            pins, ranges = split_requirements(name)
            names = [n for n, _, _ in pins] + [n for n, _ in ranges]
            with self.subTest(file=name):
                self.assertNotIn("tradingview-screener", names)

    def test_requirements_list_borsapys_dependencies(self):
        """requirements.txt names every runtime dependency borsapy's metadata
        declares, at the same lower bound, except the excluded ones. Runs
        wherever borsapy is installed (CI's updater tests), so a borsapy
        upgrade that adds or changes a dependency fails here."""
        try:
            declared = metadata.requires("borsapy") or []
        except metadata.PackageNotFoundError:
            self.skipTest("borsapy is not installed")
        expected = {}
        for requirement in declared:
            requirement, _, marker = requirement.partition(";")
            if "extra" in marker:
                continue
            match = re.match(r"\s*([A-Za-z0-9._-]+)\s*(.*)", requirement)
            name = normalize(match[1])
            if name not in excluded_names():
                expected[name] = match[2].replace(" ", "")
        pins, ranges = split_requirements("requirements.txt")
        listed = dict(ranges)
        exact = {name for name, _, _ in pins}
        for name, spec in expected.items():
            with self.subTest(package=name):
                if name in exact:
                    continue  # pinned directly (websocket-client)
                self.assertEqual(listed.get(name), spec)
        self.assertEqual(sorted(set(listed) - set(expected)), [],
                         "ranges in requirements.txt that borsapy doesn't declare")


class LockCommandTests(unittest.TestCase):
    def test_header_records_the_lock_scripts_command(self):
        """constraints.txt's header and scripts/lock_dependencies.sh name the
        same uv command, so the file is what the script regenerates."""
        header = UV_COMMAND.search(CONSTRAINTS.read_text(encoding="utf-8"))
        script = UV_COMMAND.search(LOCK_SCRIPT.read_text(encoding="utf-8"))
        self.assertIsNotNone(header, "constraints.txt has no uv header")
        self.assertIsNotNone(script, "lock_dependencies.sh runs no uv compile")
        self.assertEqual(header.group(1).split(), script.group(1).split())

    def test_lock_covers_every_requirement_file_universally(self):
        command = UV_COMMAND.search(LOCK_SCRIPT.read_text(encoding="utf-8")).group(1)
        for needle in (
            *REQUIREMENT_FILES,
            "--excludes constraints-exclude.txt",
            "--universal",
            "--python-version 3.10",
        ):
            with self.subTest(argument=needle):
                self.assertIn(needle, command)


if __name__ == "__main__":
    unittest.main()
