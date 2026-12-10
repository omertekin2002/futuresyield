"""Structure checks for .github/workflows/pages.yml and ci.yml.

The workflows only run on GitHub, so these tests pin the properties that keep
the live site and its archive safe: every job has a timeout, the end-of-day
archive never waits on the Pages build, permissions stay per job, the Pages
actions run on Node 24, and every data-history fetch goes through
scripts/fetch_history.sh, and every pip install is held to constraints.txt.
The refresh installs only from a cached wheelhouse keyed on every dependency
file, saved before the tests run, and the archive and the Pages build use it
when it is there. Every job that builds the site installs holidays first, for
the VİOP calendar build_site.sh writes.
CI runs on pull requests, on pushes to main, and once a weekday after the
end-of-day archive, and never gets a write scope. Only that scheduled run passes
--expect-latest to the archive audit. actionlint (run in CI's static job)
checks the syntax; this checks the design.

The repo's dependencies don't include a YAML parser, so the workflows are read
with a small reader for the block layout they use: triggers at two spaces under
`on:`, jobs at two spaces under `jobs:`, job keys at four, and a step per
`      - ` item.
"""

from pathlib import Path
import itertools
import re
import unittest


ROOT = Path(__file__).resolve().parent.parent
WORKFLOWS = ROOT / ".github" / "workflows"

# The first major of each action that runs on Node 24 rather than Node 20.
NODE24_MAJOR = {
    "actions/checkout": 5,
    "actions/cache": 5,
    "actions/cache/restore": 5,
    "actions/cache/save": 5,
    "actions/setup-python": 6,
    "actions/upload-artifact": 6,
    "actions/download-artifact": 7,
    "actions/configure-pages": 6,
    "actions/upload-pages-artifact": 5,  # composite around upload-artifact@v7
    "actions/deploy-pages": 5,
}

FETCH_STEP = 'bash scripts/fetch_history.sh "$RUNNER_TEMP/data-history"'
PIP_INSTALL = re.compile(r"\bpip3?\s+install\b")
PIP_DOWNLOAD = re.compile(r"\bpip3?\s+download\b")
CONSTRAINT = "--constraint constraints.txt"

# The refresh's dependency wheels: the cache path, and how run: steps name it.
WHEELHOUSE_PATH = "${{ runner.temp }}/wheelhouse"
WHEELHOUSE = '"$RUNNER_TEMP/wheelhouse"'
DEPENDENCY_FILES = {"requirements.txt", "requirements-borsapy.txt", "constraints.txt"}


class Job:
    def __init__(self, name, lines):
        self.name = name
        self.text = "\n".join(lines)
        self.keys = {}
        self.blocks = {}
        current = None
        for line in lines:
            match = re.match(r"^    ([A-Za-z0-9_-]+):(.*)$", line)
            if match:
                current = match.group(1)
                self.keys[current] = match.group(2).strip()
                self.blocks[current] = []
            elif current and line.startswith("      "):
                self.blocks[current].append(line.strip())

    @property
    def needs(self):
        value = self.keys.get("needs", "")
        return {item.strip() for item in value.strip("[]").split(",") if item.strip()}

    @property
    def timeout(self):
        value = self.keys.get("timeout-minutes")
        return int(value) if value and value.isdigit() else None

    @property
    def permissions(self):
        return self.block_fields("permissions")

    def block_fields(self, key):
        fields = {}
        for line in self.blocks.get(key, []):
            field, _, value = line.partition(":")
            fields[field.strip()] = value.strip()
        return fields

    def block_value(self, key, name):
        return self.block_fields(key).get(name)

    @property
    def steps(self):
        """Each step's text, split on its `      - ` item."""
        steps, current = [], None
        for line in self.text.splitlines():
            if line.startswith("      - "):
                current = [line]
                steps.append(current)
            elif current is not None and line.startswith("        "):
                current.append(line)
        return ["\n".join(step) for step in steps]

    @property
    def uses(self):
        return re.findall(r"uses:\s*([^\s#]+)", self.text)


class Workflow:
    def __init__(self, path):
        self.text = path.read_text(encoding="utf-8")
        lines = self.text.splitlines()
        start = lines.index("jobs:")
        self.header = "\n".join(lines[:start])
        self.code = "\n".join(
            line for line in lines if not line.lstrip().startswith("#")
        )
        self.triggers = self.top_level_block(lines[:start], "on")
        self.permissions = {
            field.strip(): value.strip()
            for field, _, value in (
                line.strip().partition(":")
                for line in self.top_level_lines(lines[:start], "permissions")
            )
        }
        self.jobs = {}
        name, body = None, []
        for line in lines[start + 1:]:
            match = re.match(r"^  ([A-Za-z0-9_-]+):\s*$", line)
            if match:
                if name:
                    self.jobs[name] = Job(name, body)
                name, body = match.group(1), []
            elif name:
                body.append(line)
        if name:
            self.jobs[name] = Job(name, body)

    @staticmethod
    def top_level_lines(lines, key):
        """The non-comment lines indented under a top-level `key:`. Comments
        are skipped so they can't end the block or be read as keys."""
        body, inside = [], False
        for line in lines:
            if not line.strip() or line.lstrip().startswith("#"):
                continue
            if not line.startswith(" "):
                inside = line == f"{key}:"
            elif inside:
                body.append(line)
        return body

    @classmethod
    def top_level_block(cls, lines, key):
        """{name: [its lines, stripped]} for each `  name:` under `key:`."""
        block, current = {}, None
        for line in cls.top_level_lines(lines, key):
            match = re.match(r"^  ([A-Za-z0-9_-]+):(.*)$", line)
            if match:
                current = match.group(1)
                block[current] = [match.group(2).strip()] if match.group(2).strip() else []
            elif current and line.startswith("    "):
                block[current].append(line.strip())
        return block

    def ancestors(self, job):
        """Every job `job` waits on, directly or through others."""
        seen, pending = set(), list(self.jobs[job].needs)
        while pending:
            name = pending.pop()
            if name not in seen:
                seen.add(name)
                pending.extend(self.jobs[name].needs)
        return seen


PAGES = Workflow(WORKFLOWS / "pages.yml")
CI = Workflow(WORKFLOWS / "ci.yml")


def steps_matching(workflow, needle):
    return {
        name for name, job in workflow.jobs.items()
        if any(needle in step for step in job.steps)
    }


def code(text):
    """`text` without its comment lines."""
    return "\n".join(
        line for line in text.splitlines() if not line.lstrip().startswith("#")
    )


def commands(step, pattern):
    """Each line of a step's code that runs `pattern` (pip install, pip
    download), from the command to the end of its line."""
    text = code(step)
    return [text[match.start():].splitlines()[0] for match in pattern.finditer(text)]


def step_field(step, key):
    """A step's one-line `key: value` (`- name:` included), or None."""
    match = re.search(rf"^\s*(?:- )?{re.escape(key)}:[ \t]*(.*)$", step, re.MULTILINE)
    return match.group(1).strip() if match else None


def uses_action(step, action):
    return re.search(rf"^\s*(?:- )?uses:\s*{re.escape(action)}@", step, re.MULTILINE) is not None


def hashed_files(key):
    """The files a cache key's hashFiles(...) covers."""
    match = re.search(r"hashFiles\(([^)]*)\)", key or "")
    return set(re.findall(r"'([^']+)'", match.group(1))) if match else set()


def filter_values(lines, key):
    """The items of a `key: [a, b]` or block `key:` / `- a` list in a
    trigger's lines, or None when the trigger has no such filter."""
    for i, line in enumerate(lines):
        name, sep, value = line.partition(":")
        if not sep or name.strip() != key:
            continue
        value = value.strip()
        if value:
            return [item.strip().strip("'\"") for item in value.strip("[]").split(",") if item.strip()]
        return [
            item[1:].strip().strip("'\"")
            for item in itertools.takewhile(lambda l: l.startswith("-"), lines[i + 1:])
        ]
    return None


def cron_entries(lines):
    return [
        match.group(1)
        for match in (re.fullmatch(r"-\s*cron:\s*[\"']([^\"']+)[\"']", line) for line in lines)
        if match
    ]


def cron_field(field, low, high):
    """The values a cron field covers, for `*`, numbers, ranges and lists;
    None for anything else (steps, names), so a test can refuse it."""
    if field == "*":
        return set(range(low, high + 1))
    values = set()
    for part in field.split(","):
        match = re.fullmatch(r"(\d+)(?:-(\d+))?", part)
        if not match:
            return None
        start = int(match.group(1))
        end = int(match.group(2) or start)
        if not low <= start <= end <= high:
            return None
        values.update(range(start, end + 1))
    return values


# The end-of-day archive runs at 23:20 TRT, 20:20 UTC, and takes a few
# minutes. The weekday CI run must start after it and before midnight UTC, so
# the day it checks is still the weekday's close.
SCHEDULE_EARLIEST = 20 * 60 + 30
SCHEDULE_LATEST = 23 * 60 + 59
WEEKDAYS = {1, 2, 3, 4, 5}


def weekday_evening_run(cron):
    """Why `cron` isn't a single run each weekday between 20:30 and 23:59
    UTC, or None when it is."""
    fields = cron.split()
    if len(fields) != 5:
        return "a cron has five fields"
    minute, hour, day, month, weekday = fields
    if day != "*" or month != "*":
        return "runs on every day of the month, in every month"
    if cron_field(weekday, 0, 7) != WEEKDAYS:
        return "runs Monday to Friday, and only then"
    minutes, hours = cron_field(minute, 0, 59), cron_field(hour, 0, 23)
    if not minutes or not hours or len(minutes) != 1 or len(hours) != 1:
        return "runs once a day, at one fixed time"
    at = hours.pop() * 60 + minutes.pop()
    if not SCHEDULE_EARLIEST <= at <= SCHEDULE_LATEST:
        return "starts between 20:30 and 23:59 UTC, after the end-of-day archive"
    return None


class ReaderTests(unittest.TestCase):
    def test_reader_finds_every_job(self):
        """Guards the reader itself: a layout change that hides a job from it
        would otherwise make the checks below pass vacuously."""
        self.assertEqual(set(PAGES.jobs), {"refresh", "build", "deploy", "archive"})
        self.assertEqual(set(CI.jobs), {"tests", "static", "smoke", "archive"})
        for workflow in (PAGES, CI):
            for name, job in workflow.jobs.items():
                with self.subTest(job=name):
                    self.assertEqual(job.keys["runs-on"], "ubuntu-latest")
                    self.assertTrue(job.steps, "the reader found no steps")

    def test_reader_finds_every_trigger(self):
        """The trigger checks below read `on:` as a block; a flow-style
        `on: [push]` or a renamed trigger would hide from them."""
        self.assertEqual(set(PAGES.triggers), {"push", "schedule", "workflow_dispatch"})
        self.assertEqual(
            set(CI.triggers), {"pull_request", "push", "workflow_dispatch", "schedule"}
        )
        self.assertEqual(PAGES.triggers["push"], ["branches: [main]"])
        self.assertEqual(cron_entries(PAGES.triggers["schedule"]), ["20 * * * *"])
        self.assertEqual(PAGES.permissions, {"contents": "read"})


class TimeoutTests(unittest.TestCase):
    def test_every_job_has_a_timeout(self):
        for workflow, label in ((PAGES, "pages.yml"), (CI, "ci.yml")):
            for name, job in workflow.jobs.items():
                with self.subTest(workflow=label, job=name):
                    self.assertIsNotNone(job.timeout, "missing timeout-minutes")
                    self.assertGreater(job.timeout, 0)
                    self.assertLessEqual(job.timeout, 30)


class CITriggerTests(unittest.TestCase):
    """CI checks what reaches the live site: the owner's direct commits to
    main, and each close the end-of-day archive adds."""

    def test_pull_requests_and_manual_runs_are_unfiltered(self):
        self.assertEqual(CI.triggers["pull_request"], [])
        self.assertEqual(CI.triggers["workflow_dispatch"], [])

    def test_push_to_main_runs_ci(self):
        push = CI.triggers["push"]
        self.assertIsNone(filter_values(push, "branches-ignore"), "push must not ignore branches")
        branches = filter_values(push, "branches")
        if branches is not None:
            self.assertTrue({"main", "**"} & set(branches), "push branches must include main")
        if branches is None:
            for key in ("tags", "tags-ignore"):
                with self.subTest(filter=key):
                    # A tags filter alone stops every branch push.
                    self.assertIsNone(filter_values(push, key))

    def test_weekday_run_after_the_end_of_day_archive(self):
        crons = cron_entries(CI.triggers.get("schedule", []))
        self.assertEqual(len(crons), 1, "one scheduled run")
        self.assertIsNone(weekday_evening_run(crons[0]))

    def test_schedule_check_refuses_runs_outside_the_window(self):
        """Guards the cron check itself."""
        self.assertIsNone(weekday_evening_run("50 21 * * 1-5"))
        self.assertIsNone(weekday_evening_run("30 20 * * 1,2,3,4,5"))
        self.assertIsNone(weekday_evening_run("59 23 * * 1-5"))
        for cron in (
            "20 20 * * 1-5",   # before the archive has finished
            "0 0 * * 2-6",     # after midnight UTC
            "50 21 * * *",     # every day
            "50 21 * * 1-4",   # misses Friday's close
            "50 21 * * 0-5",   # adds Sunday
            "*/30 21 * * 1-5",  # more than once a day
            "50 21 1 * 1-5",   # day-of-month filter
            "50 21 * * MON-FRI",  # names this check can't read
            "50 21 * *",       # four fields
        ):
            with self.subTest(cron=cron):
                self.assertIsNotNone(weekday_evening_run(cron))

    def test_filter_reader(self):
        """Guards the push check: both list styles are read."""
        self.assertEqual(filter_values(["branches-ignore: [main]"], "branches-ignore"), ["main"])
        self.assertEqual(
            filter_values(["branches:", "- dev", "- 'main'"], "branches"), ["dev", "main"]
        )
        self.assertIsNone(filter_values(["paths: [app.js]"], "branches"))

    def test_ci_never_writes(self):
        """No trigger, the schedule and pushes to main included, gets a write
        scope: CI only reads the repo and data-history."""
        self.assertEqual(CI.permissions, {"contents": "read"})
        self.assertNotRegex(CI.code, r"\bwrite-all\b")
        self.assertNotRegex(CI.code, r":\s*write\b")
        for name, job in CI.jobs.items():
            with self.subTest(job=name):
                self.assertNotIn("permissions", job.keys)


class ArchiveAuditTests(unittest.TestCase):
    """Only the scheduled run fails on a missing latest close, so an archive
    outage turns the nightly run red without blocking unrelated pushes."""

    def audit_step(self):
        steps = [step for step in CI.jobs["archive"].steps
                 if "python -m scripts.audit_history" in step]
        self.assertEqual(len(steps), 1, "one audit step")
        return steps[0]

    def test_expect_latest_only_on_schedule(self):
        step = self.audit_step()
        self.assertIn("EXPECT_LATEST: ${{ github.event_name == 'schedule' }}", step)
        lines = [line.strip() for line in code(step).splitlines()
                 if "--expect-latest" in line]
        self.assertEqual(lines, [
            'if [[ "$EXPECT_LATEST" == true ]]; then args+=(--expect-latest); fi',
        ])
        self.assertIn('python -m scripts.audit_history "${args[@]}"', step)
        self.assertEqual(code(step).count("EXPECT_LATEST"), 2)

    def test_no_other_job_expects_the_latest_close(self):
        for workflow, expected in ((PAGES, set()), (CI, {"archive"})):
            self.assertEqual(
                {name for name, job in workflow.jobs.items()
                 if "--expect-latest" in code(job.text)},
                expected,
            )

    def test_audit_reads_the_fetched_history(self):
        step = self.audit_step()
        self.assertIn("if: steps.archive.outputs.dir != ''", step)
        self.assertIn("HISTORY_DIR: ${{ steps.archive.outputs.dir }}", step)
        self.assertIn('args=("$HISTORY_DIR")', step)


class PagesGraphTests(unittest.TestCase):
    def test_job_graph(self):
        self.assertEqual(PAGES.jobs["refresh"].needs, set())
        self.assertEqual(PAGES.jobs["build"].needs, {"refresh"})
        self.assertEqual(PAGES.jobs["deploy"].needs, {"build"})
        self.assertEqual(PAGES.jobs["archive"].needs, {"refresh"})

    def test_archive_does_not_wait_on_the_pages_build(self):
        """No job the archive waits on fetches history, builds the site or
        touches Pages, so none of them failing can skip the day's close."""
        ancestors = PAGES.ancestors("archive")
        self.assertEqual(ancestors, {"refresh"})
        for needle in (
            "fetch_history.sh",
            "build_site.sh",
            "actions/configure-pages",
            "actions/upload-pages-artifact",
            "actions/deploy-pages",
        ):
            with self.subTest(step=needle):
                self.assertFalse(steps_matching(PAGES, needle) & (ancestors | {"archive"}))

    def test_refresh_tests_and_uploads_the_snapshot(self):
        """The archive and the site both depend on the job that runs the tests
        and the updater, and take its snapshot as an artifact."""
        refresh = PAGES.jobs["refresh"].steps
        order = [
            next(i for i, step in enumerate(refresh) if needle in step)
            for needle in (
                "python -m unittest discover -s tests",
                "python scripts/update_data.py",
                "actions/upload-artifact",
            )
        ]
        self.assertEqual(order, sorted(order), "tests, then updater, then upload")
        upload = refresh[order[-1]]
        self.assertIn("name: market-snapshot", upload)
        self.assertIn("path: data/market.json", upload)
        for name in ("build", "archive"):
            with self.subTest(job=name):
                downloads = [
                    step for step in PAGES.jobs[name].steps
                    if "actions/download-artifact" in step
                ]
                self.assertEqual(len(downloads), 1)
                self.assertIn("name: market-snapshot", downloads[0])
        # The site is built from this run's snapshot, put where build_site.sh
        # reads it.
        self.assertIn("path: data\n", PAGES.jobs["build"].text + "\n")

    def test_build_fetches_history_before_building_and_uploading(self):
        build = PAGES.jobs["build"].steps
        order = [
            next(i for i, step in enumerate(build) if needle in step)
            for needle in (
                "actions/download-artifact",
                FETCH_STEP,
                "bash scripts/build_site.sh",
                "actions/configure-pages",
                "actions/upload-pages-artifact",
            )
        ]
        self.assertEqual(order, sorted(order))

    def test_concurrency(self):
        """A newer run may cancel an older refresh, build or deploy, but an
        archive push in progress is never cancelled."""
        groups = {
            name: (
                job.block_value("concurrency", "group"),
                job.block_value("concurrency", "cancel-in-progress"),
            )
            for name, job in PAGES.jobs.items()
        }
        self.assertEqual(groups["archive"], ("data-history", "false"))
        for name in ("refresh", "build", "deploy"):
            with self.subTest(job=name):
                self.assertEqual(groups[name][1], "true")
        self.assertEqual(
            len({group for group, _ in groups.values()}), len(groups),
            "each job has its own group",
        )
        self.assertNotIn("concurrency:", PAGES.header)


class PermissionTests(unittest.TestCase):
    def test_workflow_defaults_to_read_only(self):
        for workflow, label in ((PAGES, "pages.yml"), (CI, "ci.yml")):
            with self.subTest(workflow=label):
                self.assertIn("permissions:\n  contents: read", workflow.header)

    def test_write_scopes_are_per_job(self):
        expected = {
            "refresh": {},
            "build": {},
            "deploy": {"pages": "write", "id-token": "write"},
            "archive": {"contents": "write"},
        }
        for name, job in PAGES.jobs.items():
            with self.subTest(job=name):
                self.assertEqual(job.permissions, expected[name])
        for name, job in CI.jobs.items():
            with self.subTest(job=name):
                self.assertEqual(job.permissions, {})


class ActionVersionTests(unittest.TestCase):
    def test_pages_actions_are_current(self):
        uses = set(PAGES.jobs["build"].uses + PAGES.jobs["deploy"].uses)
        self.assertIn("actions/configure-pages@v6", uses)
        self.assertIn("actions/upload-pages-artifact@v5", uses)
        self.assertIn("actions/deploy-pages@v5", uses)

    def test_no_node20_actions(self):
        for workflow, label in ((PAGES, "pages.yml"), (CI, "ci.yml")):
            for job in workflow.jobs.values():
                for action in job.uses:
                    repo, _, ref = action.partition("@")
                    with self.subTest(workflow=label, job=job.name, action=action):
                        self.assertIn(repo, NODE24_MAJOR, "add this action's Node 24 major")
                        match = re.fullmatch(r"v(\d+)", ref)
                        self.assertIsNotNone(match, "pin actions to a major tag")
                        self.assertGreaterEqual(int(match.group(1)), NODE24_MAJOR[repo])


class HistoryFetchTests(unittest.TestCase):
    def test_every_history_fetch_uses_the_shared_script(self):
        """pages.yml and both CI jobs that read the archive call
        fetch_history.sh, so the exit-2 rule cannot drift between copies."""
        self.assertEqual(steps_matching(PAGES, FETCH_STEP), {"build"})
        self.assertEqual(steps_matching(CI, FETCH_STEP), {"smoke", "archive"})
        for workflow in (PAGES, CI):
            self.assertNotIn("ls-remote", workflow.code)
            self.assertNotIn("git worktree", workflow.code)

    def test_ci_fetch_step_writes_the_history_dir_output(self):
        for name in ("smoke", "archive"):
            with self.subTest(job=name):
                step = next(
                    step for step in CI.jobs[name].steps if FETCH_STEP in step
                )
                self.assertIn("id: archive", step)
                self.assertIn(f"dir=$({FETCH_STEP})", step)
                self.assertIn('echo "dir=$dir" >> "$GITHUB_OUTPUT"', step)

    def test_pages_build_reads_the_fetched_history(self):
        self.assertIn(
            "HISTORY_DIR: ${{ runner.temp }}/data-history/history",
            PAGES.jobs["build"].text,
        )


class DependencyPinTests(unittest.TestCase):
    """Every install resolves against constraints.txt, so an upstream release
    reaches the refresh only through scripts/lock_dependencies.sh."""

    @staticmethod
    def code(step):
        return code(step)

    def install_steps(self, workflow):
        return [
            (name, step)
            for name, job in workflow.jobs.items()
            for step in job.steps
            if PIP_INSTALL.search(self.code(step))
        ]

    def test_every_pip_install_passes_the_constraints(self):
        """Installs and the wheelhouse's downloads alike."""
        checked = 0
        for workflow, label in ((PAGES, "pages.yml"), (CI, "ci.yml")):
            for name, job in workflow.jobs.items():
                for step in job.steps:
                    for line in commands(step, PIP_INSTALL) + commands(step, PIP_DOWNLOAD):
                        with self.subTest(workflow=label, job=name, command=line):
                            self.assertIn(CONSTRAINT, line)
                            checked += 1
        self.assertGreaterEqual(checked, 8)

    def test_the_reader_finds_every_install(self):
        """Guards the check above: an install it can't see isn't checked."""
        self.assertEqual(
            {name for name, _ in self.install_steps(PAGES)}, {"refresh", "build", "archive"}
        )
        self.assertEqual(
            {name for name, _ in self.install_steps(CI)},
            {"tests", "static", "smoke", "archive"},
        )
        for workflow in (PAGES, CI):
            self.assertEqual(
                len(PIP_INSTALL.findall(workflow.code)),
                len(self.install_steps(workflow)),
                "one install per step, each inside a job step",
            )

    def test_borsapy_installs_without_its_dependencies(self):
        """borsapy requires tradingview-screener, which PyPI no longer serves,
        so it is installed with --no-deps after requirements.txt, everywhere
        the updater's dependencies are installed."""
        for workflow, label, jobs in ((PAGES, "pages.yml", {"refresh"}), (CI, "ci.yml", {"tests"})):
            for name in jobs:
                with self.subTest(workflow=label, job=name):
                    lines = [
                        self.code(step)[match.start():].splitlines()[0]
                        for step in workflow.jobs[name].steps
                        for match in PIP_INSTALL.finditer(self.code(step))
                    ]
                    data = [i for i, line in enumerate(lines) if "requirements.txt" in line.split()]
                    borsapy = [i for i, line in enumerate(lines) if "requirements-borsapy.txt" in line]
                    self.assertEqual(len(data), 1, lines)
                    self.assertEqual(len(borsapy), 1, lines)
                    self.assertLess(data[0], borsapy[0])
                    self.assertIn("--no-deps", lines[borsapy[0]].split())
        for workflow in (PAGES, CI):
            for match in re.finditer(r"[^\n]*requirements-borsapy\.txt[^\n]*", workflow.code):
                line = match.group(0)
                if PIP_INSTALL.search(line) or PIP_DOWNLOAD.search(line):
                    self.assertIn("--no-deps", line.split())

    def test_nothing_fetches_tradingview_screener(self):
        for workflow, label in ((PAGES, "pages.yml"), (CI, "ci.yml")):
            for job in workflow.jobs.values():
                for step in job.steps:
                    for line in commands(step, PIP_INSTALL) + commands(step, PIP_DOWNLOAD):
                        with self.subTest(workflow=label, command=line):
                            self.assertNotRegex(line.lower(), r"tradingview[-_.]screener")

    def test_pip_caches_are_keyed_on_the_constraints(self):
        """A cached wheel set from before a re-lock is never restored."""
        checked = 0
        for workflow, label in ((PAGES, "pages.yml"), (CI, "ci.yml")):
            for name, job in workflow.jobs.items():
                for step in job.steps:
                    if uses_action(step, "actions/cache") or uses_action(step, "actions/cache/restore"):
                        with self.subTest(workflow=label, job=name, cache="actions/cache"):
                            self.assertIn("constraints.txt", hashed_files(step_field(step, "key")))
                            checked += 1
                    if "cache: pip" not in step:
                        continue
                    with self.subTest(workflow=label, job=name):
                        lines = step.splitlines()
                        start = next(
                            (i for i, line in enumerate(lines)
                             if "cache-dependency-path:" in line),
                            None,
                        )
                        self.assertIsNotNone(start, "cache: pip without cache-dependency-path")
                        paths = lines[start].partition(":")[2].strip()
                        if paths == "|":
                            paths = " ".join(
                                line.strip() for line in itertools.takewhile(
                                    lambda line: line.startswith("            "),
                                    lines[start + 1:],
                                )
                            )
                        self.assertIn("constraints.txt", paths.split())
                        checked += 1
        self.assertGreater(checked, 0, "no dependency cache found")


class WheelhouseTests(unittest.TestCase):
    """The refresh installs from a wheelhouse kept in the Actions cache, so a
    package PyPI stops serving, or a PyPI outage, can't stop it while the lock
    is unchanged; the archive and the Pages build install holidays from it
    when it is there."""

    def setUp(self):
        self.refresh = PAGES.jobs["refresh"].steps
        self.archive = PAGES.jobs["archive"].steps

    @staticmethod
    def index(steps, predicate, what):
        found = [i for i, step in enumerate(steps) if predicate(step)]
        if len(found) != 1:
            raise AssertionError(f"expected one {what} step, found {len(found)}")
        return found[0]

    def restore(self, steps):
        return steps[self.index(steps, lambda s: uses_action(s, "actions/cache/restore"), "restore")]

    def test_refresh_installs_only_from_the_wheelhouse(self):
        installs = [line for step in self.refresh for line in commands(step, PIP_INSTALL)]
        self.assertEqual(len(installs), 2, installs)
        for line in installs:
            with self.subTest(command=line):
                self.assertIn("--no-index", line.split())
                self.assertIn(f"--find-links {WHEELHOUSE}", line)

    def test_wheelhouse_key_covers_os_python_and_every_dependency_file(self):
        keys = {}
        for name in ("refresh", "build", "archive"):
            with self.subTest(job=name):
                steps = PAGES.jobs[name].steps
                restore = self.restore(steps)
                key = step_field(restore, "key")
                keys[name] = key
                self.assertEqual(step_field(restore, "path"), WHEELHOUSE_PATH)
                self.assertEqual(step_field(restore, "id"), "wheelhouse")
                self.assertIn("${{ runner.os }}", key)
                self.assertIn("${{ env.PYTHON_VERSION }}", key)
                self.assertEqual(hashed_files(key), DEPENDENCY_FILES)
                # The key's Python version is the one the job installs into.
                setup = steps[self.index(steps, lambda s: uses_action(s, "actions/setup-python"), "setup-python")]
                self.assertEqual(step_field(setup, "python-version"), "${{ env.PYTHON_VERSION }}")
        self.assertEqual(keys["refresh"], keys["archive"], "the archive reads the refresh's wheelhouse")
        self.assertEqual(keys["refresh"], keys["build"], "the build reads the refresh's wheelhouse")
        self.assertRegex(PAGES.header, r'(?m)^  PYTHON_VERSION: "3\.\d+"$')

    def test_a_miss_downloads_with_the_constraints_and_saves_before_the_tests(self):
        steps = self.refresh
        restore = self.index(steps, lambda s: uses_action(s, "actions/cache/restore"), "restore")
        download = self.index(steps, lambda s: commands(s, PIP_DOWNLOAD), "download")
        save = self.index(steps, lambda s: uses_action(s, "actions/cache/save"), "save")
        first_install = min(i for i, s in enumerate(steps) if commands(s, PIP_INSTALL))
        tests = self.index(steps, lambda s: "python -m unittest discover -s tests" in s, "tests")
        updater = self.index(steps, lambda s: "python scripts/update_data.py" in s, "updater")
        self.assertEqual(
            [restore, download, save, first_install, tests, updater],
            sorted([restore, download, save, first_install, tests, updater]),
            "restore, download, save, install, then tests and updater",
        )
        for i in (download, save):
            with self.subTest(step=steps[i].splitlines()[0]):
                self.assertEqual(step_field(steps[i], "if"), "steps.wheelhouse.outputs.cache-hit != 'true'")
        self.assertEqual(step_field(steps[save], "path"), WHEELHOUSE_PATH)
        self.assertEqual(
            step_field(steps[save], "key"), "${{ steps.wheelhouse.outputs.cache-primary-key }}"
        )
        # actions/cache saves only when the job ends, after the tests.
        self.assertNotRegex(PAGES.code, r"uses:\s*actions/cache@")

        downloads = commands(steps[download], PIP_DOWNLOAD)
        self.assertEqual(len(downloads), 2, downloads)
        data, borsapy = downloads
        self.assertIn("--requirement requirements.txt", data)
        self.assertIn("--requirement requirements-borsapy.txt", borsapy)
        self.assertIn("--no-deps", borsapy.split())
        for line in downloads:
            with self.subTest(command=line):
                self.assertIn(f"--dest {WHEELHOUSE}", line)
                self.assertIn(CONSTRAINT, line)

    def test_archive_reads_the_wheelhouse_and_falls_back_to_pypi(self):
        self.check_reads_the_wheelhouse_for_holidays(self.archive)

    def test_pages_build_reads_the_wheelhouse_and_falls_back_to_pypi(self):
        self.check_reads_the_wheelhouse_for_holidays(PAGES.jobs["build"].steps)

    def check_reads_the_wheelhouse_for_holidays(self, steps):
        restore = self.index(steps, lambda s: uses_action(s, "actions/cache/restore"), "restore")
        self.assertFalse(
            [s for s in steps if uses_action(s, "actions/cache/save") or commands(s, PIP_DOWNLOAD)],
            "the archive only reads the wheelhouse",
        )
        installs = {
            step_field(step, "if"): (i, commands(step, PIP_INSTALL))
            for i, step in enumerate(steps) if commands(step, PIP_INSTALL)
        }
        self.assertEqual(
            set(installs),
            {"steps.wheelhouse.outputs.cache-hit == 'true'",
             "steps.wheelhouse.outputs.cache-hit != 'true'"},
        )
        for condition, (i, lines) in installs.items():
            with self.subTest(condition=condition):
                self.assertGreater(i, restore)
                self.assertEqual(len(lines), 1)
                self.assertIn("'^holidays=='", lines[0])
                cached = condition.endswith("== 'true'")
                self.assertEqual("--no-index" in lines[0].split(), cached)
                self.assertEqual(f"--find-links {WHEELHOUSE}" in lines[0], cached)


class SiteCalendarTests(unittest.TestCase):
    """build_site.sh writes the VİOP calendar with scripts/build_calendar.py,
    which needs holidays, so every job that builds the site installs it
    before building."""

    def test_holidays_is_installed_before_every_site_build(self):
        jobs = {
            (label, name): job
            for workflow, label in ((PAGES, "pages.yml"), (CI, "ci.yml"))
            for name, job in workflow.jobs.items()
        }
        builds = {key for key, job in jobs.items() if "bash scripts/build_site.sh" in code(job.text)}
        self.assertEqual(builds, {("pages.yml", "build"), ("ci.yml", "static")})
        for key in builds:
            with self.subTest(job=key):
                steps = jobs[key].steps
                build = next(i for i, step in enumerate(steps) if "bash scripts/build_site.sh" in step)
                installs = [
                    i for i, step in enumerate(steps)
                    if any("'^holidays=='" in line for line in commands(step, PIP_INSTALL))
                ]
                self.assertTrue(installs, "no holidays install")
                self.assertLess(max(installs), build)
                setup = next(
                    i for i, step in enumerate(steps) if uses_action(step, "actions/setup-python")
                )
                self.assertLess(setup, min(installs))

    def test_smoke_test_dependencies_include_holidays(self):
        """The smoke test builds the site itself, from requirements-dev.txt."""
        dev = (ROOT / "requirements-dev.txt").read_text(encoding="utf-8")
        data = (ROOT / "requirements.txt").read_text(encoding="utf-8")
        pin = re.compile(r"(?m)^holidays==\S+$")
        self.assertEqual(pin.findall(dev), pin.findall(data))
        self.assertEqual(len(pin.findall(dev)), 1)
        self.assertTrue(
            any("--requirement requirements-dev.txt" in line
                for step in CI.jobs["smoke"].steps for line in commands(step, PIP_INSTALL))
        )


if __name__ == "__main__":
    unittest.main()
