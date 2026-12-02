"""Stand-in for the `tradingview_screener` module, which borsapy imports eagerly.

borsapy 0.10.2 declares `tradingview-screener>=3.0.0` and imports it at
`import borsapy` time (borsapy/__init__.py -> scanner.py ->
_providers/tradingview_screener_native.py), but only its stock scanner ever
calls it. That package has been removed from PyPI and from GitHub, so borsapy
is installed with `pip install --no-deps` (see requirements-borsapy.txt) and
this placeholder is registered under the module's name before borsapy loads.
The updater uses FX, VIOP and the TradingView stream, never the scanner.

`install()` does nothing when the real package is installed. Otherwise
`Query` and `col` exist so the import succeeds, and calling either raises
`TradingViewScreenerUnavailable`.
"""

from __future__ import annotations

import importlib.util
import sys
import types

MODULE_NAME = "tradingview_screener"
MESSAGE = (
    "tradingview-screener is not installed (it was removed from PyPI), so "
    "borsapy's stock scanner is unavailable. Vade installs borsapy without it "
    "and never uses the scanner; see scripts/tradingview_screener_stub.py."
)


class TradingViewScreenerUnavailable(RuntimeError):
    """Raised when anything calls into the placeholder tradingview_screener."""


class Query:
    """Placeholder for tradingview_screener.Query; constructing it raises."""

    def __init__(self, *args, **kwargs):
        raise TradingViewScreenerUnavailable(MESSAGE)


def col(*args, **kwargs):
    """Placeholder for tradingview_screener.col; calling it raises."""
    raise TradingViewScreenerUnavailable(MESSAGE)


def placeholder_module() -> types.ModuleType:
    """A fresh module object exposing the placeholder `Query` and `col`."""
    module = types.ModuleType(MODULE_NAME, __doc__)
    module.Query = Query
    module.col = col
    module.TradingViewScreenerUnavailable = TradingViewScreenerUnavailable
    module.__vade_placeholder__ = True
    return module


def install() -> bool:
    """Register the placeholder unless the real package can be imported.

    Returns True when the placeholder is (now) in use.
    """
    existing = sys.modules.get(MODULE_NAME)
    if existing is not None:
        return bool(getattr(existing, "__vade_placeholder__", False))
    if importlib.util.find_spec(MODULE_NAME) is not None:
        return False
    sys.modules[MODULE_NAME] = placeholder_module()
    return True
