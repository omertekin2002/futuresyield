"""The tradingview_screener placeholder borsapy imports instead of the removed
package: it lets `import borsapy` succeed, fails clearly if anything calls it,
and steps aside when the real package is installed.

The install() cases run in a subprocess, so this process's sys.modules (where
scripts.update_data may already have registered the placeholder) is untouched.
"""

from __future__ import annotations

import importlib.util
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import textwrap
import unittest

from scripts import tradingview_screener_stub as stub


ROOT = Path(__file__).resolve().parent.parent


def run(code, extra_path=None):
    """Run `code` in a fresh interpreter at the repo root; return its stdout."""
    env = dict(os.environ)
    paths = [str(ROOT)] + ([str(extra_path)] if extra_path else [])
    env["PYTHONPATH"] = os.pathsep.join(paths)
    result = subprocess.run(
        [sys.executable, "-c", textwrap.dedent(code)],
        cwd=ROOT,
        env=env,
        capture_output=True,
        text=True,
        timeout=120,
    )
    if result.returncode:
        raise AssertionError(result.stderr)
    return result.stdout.strip()


class PlaceholderTests(unittest.TestCase):
    def test_query_raises_a_clear_error(self):
        module = stub.placeholder_module()
        with self.assertRaises(stub.TradingViewScreenerUnavailable) as caught:
            module.Query().set_markets("turkey")
        self.assertIn("tradingview-screener is not installed", str(caught.exception))
        self.assertIn("scanner", str(caught.exception))

    def test_col_raises_a_clear_error(self):
        module = stub.placeholder_module()
        with self.assertRaises(stub.TradingViewScreenerUnavailable) as caught:
            module.col("close")
        self.assertIn("tradingview-screener is not installed", str(caught.exception))

    def test_the_error_is_a_runtime_error(self):
        """Callers catching RuntimeError (not ImportError) see it."""
        self.assertTrue(issubclass(stub.TradingViewScreenerUnavailable, RuntimeError))

    def test_the_placeholder_exposes_the_names_borsapy_imports(self):
        module = stub.placeholder_module()
        self.assertEqual(module.__name__, "tradingview_screener")
        for name in ("Query", "col"):
            with self.subTest(name=name):
                self.assertTrue(callable(getattr(module, name)))


class InstallTests(unittest.TestCase):
    def test_registers_the_placeholder_when_the_package_is_missing(self):
        # An environment from before the package vanished may still have it,
        # so its absence is simulated rather than required.
        out = run("""
            import importlib.util, sys
            real_find_spec = importlib.util.find_spec
            importlib.util.find_spec = lambda name, *args: (
                None if name == "tradingview_screener" else real_find_spec(name, *args)
            )
            sys.modules.pop("tradingview_screener", None)
            from scripts import tradingview_screener_stub as stub
            print(stub.install(), stub.install())
            from tradingview_screener import Query, col
            print(getattr(sys.modules["tradingview_screener"], "__vade_placeholder__", False))
        """)
        self.assertEqual(out.splitlines(), ["True True", "True"])

    def test_the_real_package_wins_when_installed(self):
        with tempfile.TemporaryDirectory() as tmp:
            package = Path(tmp) / "tradingview_screener"
            package.mkdir()
            (package / "__init__.py").write_text(
                "REAL = True\nclass Query: pass\ndef col(name): return name\n",
                encoding="utf-8",
            )
            out = run("""
                from scripts import tradingview_screener_stub as stub
                print(stub.install())
                from tradingview_screener import Query, col
                import tradingview_screener
                print(getattr(tradingview_screener, "REAL", False), col("close"))
            """, extra_path=tmp)
        self.assertEqual(out.splitlines(), ["False", "True close"])

    def test_the_updater_imports_borsapy_through_the_placeholder(self):
        """The updater's real entry point loads borsapy without the package."""
        if importlib.util.find_spec("borsapy") is None:
            self.skipTest("borsapy is not installed")
        out = run("""
            import importlib.util, sys
            real = importlib.util.find_spec("tradingview_screener") is not None
            sys.path.insert(0, "scripts")
            import update_data
            module = sys.modules["tradingview_screener"]
            print(real or getattr(module, "__vade_placeholder__", False), update_data.bp.__name__)
        """)
        self.assertEqual(out, "True borsapy")


if __name__ == "__main__":
    unittest.main()
