const DATA_URL = "data/market.json";
// The snapshot schema this dashboard renders; see scripts/snapshot_schema.py.
const SNAPSHOT_SCHEMA_VERSION = 4;
const HISTORY_URL = "data/history";
const HISTORY_DATE = /^\d{4}-\d{2}-\d{2}$/;
// The per-market History file scripts/build_history_series.py writes.
const HISTORY_BUNDLE_SCHEMA_VERSION = 1;
// The weekdays VİOP held no session, which scripts/build_calendar.py writes.
const CALENDAR_URL = "data/calendar.json";
const CALENDAR_SCHEMA_VERSION = 1;
// A maturity in a shared link: its month, as maturityKey() gives it.
const MATURITY_MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const ISTANBUL_TIMEZONE = "Europe/Istanbul";

const elements = {
  metaDescription: document.querySelector('meta[name="description"]'),
  marketButtons: document.querySelectorAll(".market-options [data-market]"),
  marketCounts: document.querySelectorAll("[data-market-count]"),
  dataState: document.querySelector("#data-state"),
  refreshButton: document.querySelector("#refresh-button"),
  historyControl: document.querySelector("#history-control"),
  historySelect: document.querySelector("#history-select"),
  historyCoverage: document.querySelector("#history-coverage"),
  shareLink: document.querySelector("#share-link"),
  shareButton: document.querySelector("#share-button"),
  shareNote: document.querySelector("#share-note"),
  shareStatus: document.querySelector("#share-status"),
  shareFallback: document.querySelector("#share-fallback"),
  shareField: document.querySelector("#share-field"),
  historyBanner: document.querySelector("#history-banner"),
  historyBannerDate: document.querySelector("#history-banner-date"),
  historyNotice: document.querySelector("#history-notice"),
  daysNote: document.querySelector("#days-note"),
  liveButton: document.querySelector("#live-button"),
  compareControl: document.querySelector("#compare-control"),
  compareSelect: document.querySelector("#compare-select"),
  curveLegend: document.querySelector("#curve-legend"),
  yieldLegend: document.querySelector("#yield-legend"),
  curveKey: document.querySelector("#curve-key"),
  yieldKey: document.querySelector("#yield-key"),
  curveEmpty: document.querySelector("#curve-empty"),
  yieldEmpty: document.querySelector("#yield-empty"),
  spotTag: document.querySelector("#spot-tag"),
  spotValue: document.querySelector("#spot-value"),
  spotChange: document.querySelector("#spot-change"),
  spotLow: document.querySelector("#spot-low"),
  spotNote: document.querySelector("#spot-note"),
  spotHigh: document.querySelector("#spot-high"),
  spotUnit: document.querySelector("#spot-unit"),
  marketDate: document.querySelector("#market-date"),
  curveUnit: document.querySelector("#curve-unit"),
  curveSummary: document.querySelector("#curve-summary"),
  contractCount: document.querySelector("#contract-count"),
  frontContract: document.querySelector("#front-contract"),
  frontPremium: document.querySelector("#front-premium"),
  curveHorizon: document.querySelector("#curve-horizon"),
  yieldSummary: document.querySelector("#yield-summary"),
  yieldCanvas: document.querySelector("#yield-chart"),
  yieldTooltip: document.querySelector("#yield-tooltip"),
  yieldMarker: document.querySelector("#yield-marker"),
  yieldAnnouncer: document.querySelector("#yield-announcer"),
  yieldPeriodLabel: document.querySelector("#yield-period-label"),
  yieldFrontValue: document.querySelector("#yield-front-value"),
  yieldAverageValue: document.querySelector("#yield-average-value"),
  yieldPeriodButtons: document.querySelectorAll("[data-yield-period]"),
  updatedAt: document.querySelector("#updated-at"),
  rows: document.querySelector("#contract-rows"),
  carrySection: document.querySelector("#carry"),
  carrySummary: document.querySelector("#carry-summary"),
  carryRows: document.querySelector("#carry-rows"),
  carryFootnote: document.querySelector("#carry-footnote"),
  carryContractSize: document.querySelector("#carry-contract-size"),
  trendWindow: document.querySelector("#trend-window"),
  trendDaily: document.querySelector("#trend-daily"),
  trendAnnualized: document.querySelector("#trend-annualized"),
  trendStartLabel: document.querySelector("#trend-start-label"),
  trendStartSpot: document.querySelector("#trend-start-spot"),
  trendEndLabel: document.querySelector("#trend-end-label"),
  trendEndSpot: document.querySelector("#trend-end-spot"),
  trendLookback: document.querySelector("#trend-lookback"),
  trendFormulaLabel: document.querySelector("#trend-formula-label"),
  trendWindows: document.querySelector("#trend-windows"),
  contractsCaption: document.querySelector("#contracts-caption"),
  canvas: document.querySelector("#curve-chart"),
  tooltip: document.querySelector("#chart-tooltip"),
  marker: document.querySelector("#curve-marker"),
  announcer: document.querySelector("#curve-announcer"),
  footerMarketCopy: document.querySelector("#footer-market-copy"),
  curveTitle: document.querySelector("#curve-title"),
  selectionLine: document.querySelector("#selection-line"),
  selectionLabel: document.querySelector("#selection-label"),
  selectionClear: document.querySelector("#selection-clear"),
  selectionAnnouncer: document.querySelector("#selection-announcer"),
  inspector: document.querySelector("#inspector"),
  inspectorName: document.querySelector("#inspector-name"),
  inspectorDay: document.querySelector("#inspector-day"),
  inspectorNote: document.querySelector("#inspector-note"),
  inspectorContract: document.querySelector("#inspector-contract"),
  inspectorQuote: document.querySelector("#inspector-quote"),
  inspectorSpot: document.querySelector("#inspector-spot"),
  inspectorYield: document.querySelector("#inspector-yield"),
  inspectorCarryGroup: document.querySelector("#inspector-carry-group"),
  inspectorCarry: document.querySelector("#inspector-carry"),
  inspectorCompareGroup: document.querySelector("#inspector-compare-group"),
  inspectorCompareNote: document.querySelector("#inspector-compare-note"),
  inspectorCompareTable: document.querySelector("#inspector-compare-table"),
  inspectorCompareHead: document.querySelector("#inspector-compare-head"),
  inspectorCompareRows: document.querySelector("#inspector-compare-rows"),
  inspectorCompareSpotNote: document.querySelector("#inspector-compare-spot-note"),
  inspectorHistoryGroup: document.querySelector("#inspector-history-group"),
  inspectorHistoryNote: document.querySelector("#inspector-history-note"),
  historyLoad: document.querySelector("#history-load"),
  historyRetry: document.querySelector("#history-retry"),
  inspectorHistoryStatus: document.querySelector("#inspector-history-status"),
  inspectorHistoryCoverage: document.querySelector("#inspector-history-coverage"),
  inspectorHistoryScroll: document.querySelector("#inspector-history-scroll"),
  inspectorHistoryHead: document.querySelector("#inspector-history-head"),
  inspectorHistoryRows: document.querySelector("#inspector-history-rows"),
  historyChart: document.querySelector("#history-chart"),
  historyChartCaption: document.querySelector("#history-chart-caption"),
  historyChartSvg: document.querySelector("#history-chart-svg"),
  historyChartKey: document.querySelector("#history-chart-key"),
  downloadCsv: document.querySelector("#download-csv"),
  downloadCsvName: document.querySelector("#download-csv-name"),
  printPage: document.querySelector("#print-page"),
  printPair: document.querySelector("#print-pair"),
  printMarket: document.querySelector("#print-market"),
  printView: document.querySelector("#print-view"),
  printCompareRow: document.querySelector("#print-compare-row"),
  printCompare: document.querySelector("#print-compare"),
  printMaturityRow: document.querySelector("#print-maturity-row"),
  printMaturity: document.querySelector("#print-maturity"),
  printPeriod: document.querySelector("#print-period"),
  printNoteRow: document.querySelector("#print-note-row"),
  printNote: document.querySelector("#print-note"),
  printUrl: document.querySelector("#print-url"),
  printTime: document.querySelector("#print-time"),
};

const state = {
  snapshot: null,
  data: null,
  marketKey: null,
  chartPoints: [],
  yieldChartPoints: [],
  yieldPeriod: "daily",
  refreshTimer: null,
  resizeTimer: null,
  // Archived end-of-day dates, newest first.
  historyDays: [],
  // The history index's reads: when one last succeeded, by Date.now(), or
  // null; whether the latest one failed; and the read in flight, or null.
  historyIndexReadAt: null,
  historyIndexFailed: false,
  historyIndexRequest: null,
  // The VİOP calendar the archive's gaps are told apart with, as
  // { firstDay, lastDay, closures: Map(ISO date -> holiday name) }, or null
  // until it loads; and its read in flight, or null. Without it every gap
  // says it may have been a holiday or a missed capture.
  calendar: null,
  calendarRequest: null,
  // The close and comparison a link asked for while the history index had
  // never been read, as { date, compare } with either null, kept until a
  // read can settle them; null when nothing waits. linkRequestId counts the
  // user's moves, so one made while a waiting link opens stops it there.
  pendingLink: null,
  linkRequestId: 0,
  // The requestId of the load opening a waiting close, while it runs, or null.
  linkLoad: null,
  // The requested view and the one on screen: an archived date, or null for live.
  viewDate: null,
  renderedDate: null,
  // Only the latest load may render, so a slow live poll can't replace a past close.
  requestId: 0,
  // The archived close overlaid on both curves, or null, and its loaded snapshot.
  compareDate: null,
  compareSnapshot: null,
  compareRequestId: 0,
  // The view date the compare options were last built for.
  compareReference: null,
  // The Istanbul day the live snapshot's days left were moved to, or null.
  adjustedDay: null,
  // The maturity selected across the charts and tables, by maturityKey(), or null.
  selectedKey: null,
  // A ?maturity= from the link the page was opened with, applied once to the
  // first view that renders, so a later poll can't bring back a cleared one.
  requestedMaturity: null,
  // The inspector's History table: whether it was asked for, and each
  // archived close fetched for it, by date, as { snapshot } or { error }.
  // Closes being fetched are in historyPending. Nothing is fetched until the
  // Load history button is pressed, and nothing is fetched twice, except a
  // close that failed, again when Retry is pressed. A close being retried
  // keeps its { error } entry until the new attempt settles.
  historyOpen: false,
  historyCache: new Map(),
  // Each market's History bundle (data/history/markets/<KEY>.json), by market
  // key, as { status, days }: status is "loading", "loaded" or "failed", and
  // days maps each close it covers to { snapshot }, that close rebuilt with
  // only this market. These one-market closes serve only the History table
  // and chart; anything that opens a close as the full dashboard reads
  // historyCache or the close's own file instead. A bundle is fetched once
  // per market; a close it doesn't cover, or every close when it fails, is
  // fetched on its own into historyCache, as without bundles.
  historyBundles: new Map(),
  historyPending: new Set(),
  // Closes a re-read of the history index listed while History was open.
  // Until each is fetched, the table stays up without it rather than going
  // back to loading.
  historyArriving: new Set(),
  // The loaded History rows the chart above the table draws, newest first,
  // with the contract's symbol, or null while the table isn't loaded.
  historyChart: null,
  // A move to another view the user asked for, while it loads: the address
  // it is building, written once the view is on screen, and whether that
  // write adds a history entry. null when no move is under way.
  navigation: null,
  // The link the Copy link button last copied, or offered to copy by hand,
  // while it still matches the view on screen; null otherwise.
  sharedHref: null,
  // Counts copies, so only the latest one may report how it went.
  shareRequestId: 0,
  // The query of the history entry on screen, as last written or restored.
  // A popstate that keeps it, such as the skip link's change of fragment,
  // names no other view.
  shownSearch: window.location.search,
};

// Archived closes fetched at once for the History table.
const HISTORY_CONCURRENCY = 4;

// Quick comparison picks: the archived close nearest each target, if one is
// within the tolerance, in calendar days.
const COMPARE_PICKS = [
  { label: "1 week ago", days: 7, tolerance: 3 },
  { label: "1 month ago", months: 1, tolerance: 7 },
  { label: "3 months ago", months: 3, tolerance: 14 },
];
const COMPARE_COLOR = "#5a1a8c";

const YIELD_PERIODS = {
  daily: {
    label: "Daily",
    shortLabel: "1D",
    days: 1,
    field: "daily_yield_percent",
    digits: 4,
  },
  monthly: {
    label: "Monthly",
    shortLabel: "30D",
    days: 30,
    field: "monthly_yield_percent",
    digits: 2,
  },
  annualized: {
    label: "Annualized",
    shortLabel: "365D",
    days: 365,
    field: "annualized_yield_percent",
    digits: 2,
  },
};

const percentFormat = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  signDisplay: "always",
});

const profitFormat = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
  signDisplay: "always",
});

// Gross daily factors, such as 1.00077824.
const factorFormat = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 8,
  maximumFractionDigits: 8,
});

const compactFormat = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: ISTANBUL_TIMEZONE,
});

const dateTimeFormat = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: ISTANBUL_TIMEZONE,
});

// A contract's last trade: "27 Oct" and "18:07", in Istanbul time.
// A full Istanbul date and time, for the print header: "07 Oct 2026, 23:30".
const stampFormat = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: ISTANBUL_TIMEZONE,
});

const tradeDayFormat = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  timeZone: ISTANBUL_TIMEZONE,
});

const tradeTimeFormat = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: ISTANBUL_TIMEZONE,
});

function hasNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

// Snapshot strings come from upstream market data, so any of them that goes
// into an HTML template is escaped first.
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);
}

function signedClass(value) {
  if (!hasNumber(value) || value === 0) return "";
  return value > 0 ? "positive" : "negative";
}

function priceFormatter(signed = false) {
  const digits = state.data?.price_digits ?? 4;
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
    ...(signed ? { signDisplay: "always" } : {}),
  });
}

function formatPrice(value) {
  return hasNumber(value) ? priceFormatter().format(value) : "—";
}

function formatSignedPrice(value) {
  return hasNumber(value) ? priceFormatter(true).format(value) : "—";
}

function formatPercent(value) {
  return hasNumber(value) ? `${percentFormat.format(value)}%` : "—";
}

// The spot a contract that last traded well before its market's spot was
// priced against: the 15-minute bar that holds its own last trade, as the
// updater recorded it in spot_at_trade. Null for a contract priced against
// its market's spot, which includes every close archived before the rule.
function ownSpot(contract) {
  const own = contract?.spot_at_trade;
  return own && hasNumber(own.last) && own.last > 0 && typeof own.updated_at === "string" &&
    !Number.isNaN(Date.parse(own.updated_at))
    ? own
    : null;
}

// The spot rate a contract's premium and yields divide by: its own, or its
// market's.
function contractSpot(contract, market = state.data) {
  return ownSpot(contract)?.last ?? market?.spot?.last;
}

// The gross daily factor a contract's yields compound: the snapshot's own, or
// the updater's rule applied to its price, spot and days left. A contract
// with its own spot always divides by that, whatever market spot is passed.
function yieldFactor(contract, spot = state.data?.spot?.last) {
  return hasNumber(contract.daily_yield_factor)
    ? contract.daily_yield_factor
    : dailyYieldFactor(contract.last, ownSpot(contract)?.last ?? spot, contract.days_to_maturity);
}

function yieldValue(contract, period = state.yieldPeriod, spot = state.data?.spot?.last) {
  const settings = YIELD_PERIODS[period];
  if (hasNumber(contract[settings.field])) return contract[settings.field];
  return compoundedYieldPercent(yieldFactor(contract, spot), settings.days);
}

function formatYield(value, period = state.yieldPeriod) {
  if (!hasNumber(value)) return "—";
  const digits = YIELD_PERIODS[period].digits;
  return `${new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
    signDisplay: "always",
  }).format(value)}%`;
}

// A change in yield, in percentage points.
function formatYieldDelta(value, period = state.yieldPeriod) {
  if (!hasNumber(value)) return "—";
  const digits = YIELD_PERIODS[period].digits;
  return `${new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
    signDisplay: "always",
  }).format(value)} pp`;
}

// A change in a percentage, such as the premium, in percentage points.
function formatPointDelta(value) {
  return hasNumber(value) ? `${percentFormat.format(value)} pp` : "—";
}

const dayCountFormat = new Intl.NumberFormat("en-US", { signDisplay: "always" });

// A change in days left, such as "-7 days".
function formatDayDelta(value) {
  return `${dayCountFormat.format(value)} ${Math.abs(value) === 1 ? "day" : "days"}`;
}

// The change from a compared value to the day on screen's, or null when
// either is missing.
function difference(current, compared) {
  return hasNumber(current) && hasNumber(compared) ? current - compared : null;
}

function formatProfit(value) {
  return hasNumber(value) ? profitFormat.format(value) : "—";
}

function formatFactor(value) {
  return hasNumber(value) ? factorFormat.format(value) : "—";
}

// A contract's bid and ask as the board shows them.
function formatBidAsk(contract) {
  return hasNumber(contract.bid) || hasNumber(contract.ask)
    ? `${formatPrice(contract.bid)} / ${formatPrice(contract.ask)}`
    : "—";
}

function parseMarketDate(value) {
  return new Date(`${value}T12:00:00+03:00`);
}

function formatDay(value) {
  return dateFormat.format(parseMarketDate(value));
}

function dayOffset(value, { days = 0, months = 0 }) {
  const [year, month, day] = value.split("-").map(Number);
  // Clamp to the target month's last day, so 31 Mar minus a month is 28/29 Feb.
  const lastDay = new Date(Date.UTC(year, month - 1 - months + 1, 0)).getUTCDate();
  const date = new Date(Date.UTC(year, month - 1 - months, Math.min(day, lastDay) - days));
  return date.toISOString().slice(0, 10);
}

function daysBetween(first, second) {
  return Math.abs(Date.parse(`${first}T00:00:00Z`) - Date.parse(`${second}T00:00:00Z`)) / 86_400_000;
}

// Calendar days from one ISO date to a later one; negative if it is earlier.
function daysUntil(from, to) {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

const istanbulDayFormat = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: ISTANBUL_TIMEZONE,
});

// The Istanbul date of a moment, today by default, as YYYY-MM-DD, whatever
// the browser's own zone.
function istanbulToday(now = new Date()) {
  const parts = Object.fromEntries(
    istanbulDayFormat.formatToParts(now).map(({ type, value }) => [type, value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

const istanbulClockFormat = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
  second: "numeric",
  hourCycle: "h23",
  timeZone: ISTANBUL_TIMEZONE,
});

// The Istanbul wall-clock time of date, as milliseconds on a UTC timeline, so
// Istanbul times compare and step by days whatever the browser's own zone.
function istanbulWallClock(date) {
  const parts = Object.fromEntries(
    istanbulClockFormat.formatToParts(date).map(({ type, value }) => [type, Number(value)]),
  );
  return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
}

// Each contract's last trade, mapped from the contract, against the newest one
// in its market and snapshot: the time alone on that Istanbul day, the date
// and time on an earlier day, which makes it stale, and "—" without a time,
// which is never stale. Older snapshots filled a missing time in with their
// own generated_at, so that exact time counts as none. Each entry keeps the
// time it read, or null.
function lastTrades(contracts, generatedAt) {
  const standIn = Date.parse(generatedAt);
  const times = contracts.map((contract) => {
    const time = typeof contract.updated_at === "string" ? Date.parse(contract.updated_at) : NaN;
    return Number.isNaN(time) || time === standIn ? null : new Date(time);
  });
  const days = times.map((time) => time && istanbulToday(time));
  const newestDay = days.reduce(
    (newest, day) => day && (!newest || day > newest) ? day : newest,
    null,
  );
  return new Map(contracts.map((contract, index) => {
    const time = times[index];
    if (!time) return [contract, { text: "—", stale: false, time: null }];
    const clock = tradeTimeFormat.format(time);
    return [contract, days[index] === newestDay
      ? { text: clock, stale: false, time }
      : { text: `${tradeDayFormat.format(time)} ${clock}`, stale: true, time }];
  }));
}

const STALE_DESCRIPTION = ", last traded before the market’s latest quote day";
// What the board's "—" means, for screen readers.
const NO_TRADE_TIME_DESCRIPTION = ", the quote carried no trade time";

// A contract with fewer than this many days left, after any recount, is near
// expiry. Its yields annualize the premium over only a few days, so the hours
// between its futures last trade and the spot reference (archived closes pair
// a last trade around 18:09 with spot around 23:15) are magnified: a 0.3%
// gap is worth about 17 annualized points at 7 days left, 20 at 6 and up to
// 198 at 1. Its values are shown unchanged and tagged, but while another
// maturity has a yield they never set a chart's scale, the highest yield or
// the average. The README's "Near expiry" section explains the rule.
const NEAR_EXPIRY_DAYS = 7;

function isNearExpiry(contract) {
  const days = contract?.days_to_maturity;
  return hasNumber(days) && days > 0 && days < NEAR_EXPIRY_DAYS;
}

const NEAR_EXPIRY_NOISE = "annualizing a few days’ premium magnifies noise";

function nearExpiryDescription(days) {
  return `, ${countText(days, "day", "days")} to maturity: ${NEAR_EXPIRY_NOISE}`;
}

// The near-expiry tag, with its description for screen readers. It is a
// worded, outlined tag, so it never relies on colour.
function nearExpiryTagNode(description) {
  const tag = document.createElement("span");
  tag.className = "expiry-tag";
  tag.textContent = "near expiry";
  const note = document.createElement("span");
  note.className = "sr-only";
  note.textContent = description;
  tag.append(note);
  return tag;
}

// The tooltip line for a contract of the day on screen.
function lastTradeLine(contract) {
  const trade = lastTrades(state.data.contracts, state.snapshot.generated_at).get(contract);
  if (!trade.time) return { text: "No last trade time" };
  return { text: `Last trade ${trade.text}${trade.stale ? " · stale" : ""}` };
}

// Snapshots refresh hourly at :20 on weekdays, 09:20 to 23:20 Istanbul time.
const FIRST_REFRESH_MINUTE = 9 * 60 + 20;
const LAST_REFRESH_MINUTE = 23 * 60 + 20;
const FRESH_MINUTES = 90;
const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

function isWeekday(wallClock) {
  const day = new Date(wallClock).getUTCDay();
  return day >= 1 && day <= 5;
}

// The refresh state of a live snapshot generated at generatedAt, at now:
// "fresh", "delayed", or "closed" when refreshes have stopped for the night or
// weekend and the snapshot is no older than the last scheduled refresh allows.
function refreshState(generatedAt, now = new Date()) {
  if ((now - generatedAt) / MINUTE_MS <= FRESH_MINUTES) return "fresh";
  const nowClock = istanbulWallClock(now);
  const midnight = nowClock - (nowClock % DAY_MS);
  const minuteOfDay = (nowClock - midnight) / MINUTE_MS;
  const inWindow = isWeekday(nowClock)
    && minuteOfDay >= FIRST_REFRESH_MINUTE
    && minuteOfDay <= LAST_REFRESH_MINUTE;
  if (inWindow) return "delayed";

  // Outside the window, measure from 23:20 on the most recent weekday.
  let lastDay = minuteOfDay > LAST_REFRESH_MINUTE ? midnight : midnight - DAY_MS;
  while (!isWeekday(lastDay)) lastDay -= DAY_MS;
  const lastRefresh = lastDay + LAST_REFRESH_MINUTE * MINUTE_MS;
  return istanbulWallClock(generatedAt) >= lastRefresh - FRESH_MINUTES * MINUTE_MS
    ? "closed"
    : "delayed";
}

// The updater's yield and carry rules, from scripts/update_data.py.
function dailyYieldFactor(last, spot, days) {
  if (!hasNumber(last) || !hasNumber(spot) || last <= 0 || spot <= 0 || days <= 0) return null;
  return Math.pow(last / spot, 1 / days);
}

function compoundedYieldPercent(factor, periodDays) {
  return hasNumber(factor) && factor > 0 ? (Math.pow(factor, periodDays) - 1) * 100 : null;
}

function projectedSpot(spot, dailyFactor, days) {
  return hasNumber(spot) && hasNumber(dailyFactor) && days >= 0
    ? spot * Math.pow(dailyFactor, days)
    : null;
}

// Each market's futures clock as its snapshot was published: read when the
// snapshot is loaded (validateSnapshot), where its generated_at is known, and
// kept by a recounted copy even after the contract that held it has expired
// (see recountSnapshot).
const publishedFuturesClocks = new WeakMap();

// A snapshot's days left, and everything built on them, are fixed for its
// market date. Return a copy with those terms recounted from day, earlier or
// later, as the updater would count them, and expired contracts dropped.
// Prices, bid/ask, spot, premiums, the spot trend and every timestamp stay as
// published, and so does market_date.
function recountSnapshot(snapshot, day) {
  const recounted = structuredClone(snapshot);
  Object.entries(recounted.markets).forEach(([key, market]) => {
    // The futures' last trade stays the one the snapshot was published with,
    // even when the contract that held it has expired since.
    publishedFuturesClocks.set(market, marketFuturesClock(snapshot.markets[key]));
    const spot = market.spot?.last;
    const trendFactor = market.spot_trend?.daily_factor;
    market.contracts = market.contracts
      .map((contract) => {
        const days = daysUntil(day, contract.maturity_date);
        // A contract priced against its own trade's spot keeps that spot; the
        // carry projection below stays on the market's.
        const factor = dailyYieldFactor(contract.last, contractSpot(contract, market), days);
        const expectedSpot = hasNumber(market.contract_size)
          ? projectedSpot(spot, trendFactor, days)
          : null;
        return {
          ...contract,
          days_to_maturity: days,
          annualized_premium_percent:
            hasNumber(contract.premium_percent) && days > 0
              ? contract.premium_percent * 365 / days
              : null,
          daily_yield_factor: factor,
          daily_yield_percent: compoundedYieldPercent(factor, 1),
          monthly_yield_percent: compoundedYieldPercent(factor, 30),
          annualized_yield_percent: compoundedYieldPercent(factor, 365),
          expected_spot_at_maturity: expectedSpot,
          expected_short_profit_try:
            hasNumber(contract.bid) && hasNumber(expectedSpot)
              ? (contract.bid - expectedSpot) * market.contract_size
              : null,
        };
      })
      .filter((contract) => contract.days_to_maturity >= 0);
  });
  return recounted;
}

// Once Istanbul has moved on past the live snapshot's market date, a copy
// counted from today instead; otherwise the snapshot itself.
function rollSnapshotForward(snapshot, today) {
  return snapshot.market_date < today ? recountSnapshot(snapshot, today) : snapshot;
}

// An archived close counts from the session it closes, its file's day. Three
// closes archived before that rule (26 Oct, 10 Nov and 11 Nov 2026) were
// captured after midnight and published counted from the next calendar day;
// archived days are write-once, so they are recounted here instead. A close
// already dated to its day is returned as published. A recounted copy has
// market_date set to the day and keeps the file's as published_market_date.
// Recounting to an earlier day drops no contract.
function archivedClose(snapshot, day) {
  if (snapshot.market_date === day) return snapshot;
  const recounted = recountSnapshot(snapshot, day);
  recounted.published_market_date = snapshot.market_date;
  recounted.market_date = day;
  return recounted;
}

// Fetch one archived close, counted from its own day.
async function fetchArchivedClose(day) {
  return archivedClose(await fetchSnapshot(`${HISTORY_URL}/${day}.json`), day);
}

const STATUS_CLASSES = ["is-fresh", "is-delayed", "is-closed", "is-error", "is-historical"];

// The status pill is a polite live region, so it is only written when its
// state or wording changes: an unchanged poll announces nothing.
function setStatus(className, text) {
  const pill = elements.dataState;
  const label = ` ${text}`;
  const current = STATUS_CLASSES.filter((name) => pill.classList.contains(name));
  if (current.length === 1 && current[0] === className && pill.lastChild.textContent === label) {
    return;
  }
  pill.classList.remove(...STATUS_CLASSES.filter((name) => name !== className));
  pill.classList.add(className);
  pill.lastChild.textContent = label;
}

// How old a delayed snapshot is, rounded down: whole hours under two days,
// then whole days. Delayed always means over 90 minutes, so never minutes.
function snapshotAge(generated, now = Date.now()) {
  const age = now - generated.getTime();
  if (age < 2 * DAY_MS) return `${Math.floor(age / HOUR_MS)} h old`;
  return `${Math.floor(age / DAY_MS)} days old`;
}

function snapshotTime(generatedAt) {
  return `${dateTimeFormat.format(new Date(generatedAt))} TRT`;
}

function updateStatus(generatedAt) {
  if (state.renderedDate) {
    setStatus("is-historical", `Historical · close of ${formatDay(state.renderedDate)}`);
    return;
  }
  const generated = new Date(generatedAt);
  const status = refreshState(generated);
  if (status === "fresh") {
    setStatus("is-fresh", "Latest snapshot");
  } else if (status === "closed") {
    setStatus("is-closed", `Market closed · snapshot ${snapshotTime(generated)}`);
  } else {
    setStatus(
      "is-delayed",
      `Update delayed · snapshot ${snapshotTime(generated)} · ${snapshotAge(generated)}`,
    );
  }
}

function renderMarketRail(snapshot) {
  elements.marketCounts.forEach((count) => {
    const market = snapshot.markets[count.dataset.marketCount];
    const total = market?.contracts?.length ?? 0;
    count.textContent = `${total} ${total === 1 ? "maturity" : "maturities"}`;
  });

  elements.marketButtons.forEach((button) => {
    button.disabled = !snapshot.markets[button.dataset.market];
  });
}

function renderMarketIdentity(market) {
  const closeOf = state.renderedDate ? ` · close of ${formatDay(state.renderedDate)}` : "";

  document.body.dataset.market = market.key;
  document.title = `Vade | ${market.pair} Futures Curve${closeOf}`;
  elements.metaDescription.content =
    `The latest ${market.pair} spot reference and VİOP futures curve, ` +
    "refreshed hourly during VİOP trading hours on weekdays.";
  elements.spotUnit.textContent = market.spot_unit;
  elements.curveUnit.textContent = market.curve_unit;
  elements.contractsCaption.textContent =
    `${state.renderedDate ? "Closing" : "Latest"} VİOP ${market.pair} futures prices${closeOf}, ` +
    "maturity dates, days remaining, and compounded implied yields";
  elements.downloadCsvName.textContent = ` of the ${market.pair} contract board`;
  elements.footerMarketCopy.textContent =
    `Built as a clear window into the ${market.pair} term structure.`;

  elements.marketButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.market === market.key));
  });
}

function renderSpot(market) {
  const { spot } = market;
  elements.spotValue.textContent = formatPrice(spot.last);
  elements.spotValue.classList.remove("loading-value");
  elements.spotLow.textContent = formatPrice(spot.low);
  elements.spotHigh.textContent = formatPrice(spot.high);

  elements.spotChange.className = `change-value ${signedClass(spot.change_percent)}`;
  const absolute = formatSignedPrice(spot.change);
  elements.spotChange.textContent = `${absolute} · ${formatPercent(spot.change_percent)}`;

  const note = spotAlignmentNote(spot) || spotLagNote(market);
  elements.spotNote.hidden = !note;
  elements.spotNote.textContent = note;
}

function renderStats(data) {
  const available = data.contracts.filter((contract) => hasNumber(contract.last));
  const front = available[0];
  const final = available.at(-1);

  elements.contractCount.textContent = String(data.contracts.length).padStart(2, "0");
  elements.frontContract.textContent = front ? front.label : "—";
  elements.frontPremium.textContent = front ? formatPercent(front.premium_percent) : "—";
  elements.frontPremium.className = signedClass(front?.premium_percent);
  elements.curveHorizon.textContent = final ? `${final.days_to_maturity} days` : "—";

  if (front && final) {
    const direction = final.last >= front.last ? "rises" : "falls";
    elements.curveSummary.textContent =
      `${data.contracts.length} listed maturities. The curve ${direction} from ` +
      `${formatPrice(front.last)} to ${formatPrice(final.last)} ${data.spot_unit}.`;
  } else {
    elements.curveSummary.textContent =
      `${data.contracts.length} listed maturities. None has a price to plot.`;
  }
}

function renderRows(contracts) {
  if (!contracts.length) {
    elements.rows.innerHTML = '<tr class="empty-row"><td colspan="11">No active contracts found.</td></tr>';
    return;
  }

  // Redrawing replaces every row, so note a focused Select button to refocus.
  const focusedKey = elements.rows.contains(document.activeElement)
    ? document.activeElement.closest("tr[data-key]")?.dataset.key
    : undefined;
  const trades = lastTrades(contracts, state.snapshot.generated_at);
  elements.rows.innerHTML = contracts.map((contract, index) => {
    const changeClass = signedClass(contract.change_percent);
    const premiumClass = signedClass(contract.premium_percent);
    const dailyYield = yieldValue(contract, "daily");
    const monthlyYield = yieldValue(contract, "monthly");
    const annualizedYield = yieldValue(contract, "annualized");
    const maturity = dateFormat.format(parseMarketDate(contract.maturity_date));
    const volume = hasNumber(contract.volume) ? compactFormat.format(contract.volume) : "—";
    const spread = formatBidAsk(contract);
    const nearClass = contract.days_to_maturity <= 31 ? "is-near" : "";
    const expiryTag = isNearExpiry(contract)
      ? ` ${nearExpiryTagNode(nearExpiryDescription(contract.days_to_maturity)).outerHTML}`
      : "";
    const unavailable = contract.status !== "available" ? " (unavailable)" : "";
    const trade = trades.get(contract);
    const staleTag = trade.stale
      ? ` <span class="stale-tag">stale<span class="sr-only">${STALE_DESCRIPTION}</span></span>`
      : trade.time ? "" : `<span class="sr-only">${NO_TRADE_TIME_DESCRIPTION}</span>`;

    const key = maturityKey(contract);
    const selected = key === state.selectedKey;

    return `
      <tr data-key="${escapeHtml(key)}"${selected ? ' class="is-selected"' : ""}>
        <td data-label="Contract">
          <span class="contract-cell">
            <span class="contract-name">
              <strong>${escapeHtml(contract.label)}</strong>
              <small>${escapeHtml(contract.code)}${index === 0 ? " · FRONT" : ""}${unavailable}${expiryTag}</small>
            </span>
            <button
              type="button"
              class="select-button"
              aria-pressed="${selected}"
              aria-label="Select ${escapeHtml(contract.label)} · ${escapeHtml(contract.code)}"
            >Select</button>
          </span>
        </td>
        <td class="numeric" data-label="Last">
          <span class="last-cell">
            <span class="last-price">${formatPrice(contract.last)}</span>
            <small class="last-trade"><span class="sr-only">Last trade </span>${trade.text}${staleTag}</small>
          </span>
        </td>
        <td class="numeric ${changeClass}" data-label="Change">
          <span>${formatPercent(contract.change_percent)}</span>
        </td>
        <td class="numeric" data-label="Bid / Ask"><span class="cell-subtle">${spread}</span></td>
        <td data-label="Maturity">${maturity}</td>
        <td class="numeric" data-label="Days left">
          <span class="days-badge ${nearClass}">${escapeHtml(contract.days_to_maturity)}</span>
        </td>
        <td class="numeric ${premiumClass}" data-label="vs. spot">${formatPercent(contract.premium_percent)}</td>
        <td class="numeric yield-table-value ${signedClass(dailyYield)}" data-label="Daily yield · 1D">
          ${formatYield(dailyYield, "daily")}
        </td>
        <td class="numeric yield-table-value ${signedClass(monthlyYield)}" data-label="Monthly yield · 30D">
          ${formatYield(monthlyYield, "monthly")}
        </td>
        <td class="numeric yield-table-value ${signedClass(annualizedYield)}" data-label="Annualized · 365D">
          ${formatYield(annualizedYield, "annualized")}
        </td>
        <td class="numeric" data-label="Volume">${volume}</td>
      </tr>`;
  }).join("");

  if (focusedKey === undefined) return;
  [...elements.rows.querySelectorAll("tr[data-key]")]
    .find((row) => row.dataset.key === focusedKey)
    ?.querySelector(".select-button")
    ?.focus({ preventScroll: true });
}

// The lookback windows a spot trend was measured over, longest first. The
// trend itself is the one with the highest daily factor. A snapshot from
// before the comparison lists none, so its trend is its only window.
function trendWindows(trend) {
  if (!trend) return [];
  return Array.isArray(trend.windows) && trend.windows.length ? trend.windows : [trend];
}

// The windows whose pace was measured: the ones the projection's window was
// actually chosen from. A window without history drops out of the comparison.
function measuredWindows(trend) {
  return trendWindows(trend).filter((entry) => hasNumber(entry.daily_factor));
}

// "365, 180 and 30" for the lookbacks a trend compared.
function lookbackList(windows) {
  const days = windows.map((entry) => entry.lookback_days);
  return days.length > 1
    ? `${days.slice(0, -1).join(", ")} and ${days.at(-1)}`
    : String(days[0] ?? "");
}

function renderTrendWindows(trend) {
  const windows = trendWindows(trend);
  elements.trendWindows.hidden = windows.length < 2;
  if (elements.trendWindows.hidden) {
    elements.trendWindows.replaceChildren();
    return;
  }
  elements.trendWindows.innerHTML = windows.map((entry) => {
    const measured = hasNumber(entry.daily_factor);
    const used = measured && entry.lookback_days === trend.lookback_days;
    const span = measured
      ? `${formatDay(entry.start_date)} → ${formatDay(entry.end_date)}`
      : "No history for this window";
    return `
      <li class="trend-window${used ? " is-used" : ""}" data-lookback="${escapeHtml(entry.lookback_days)}">
        <span>${escapeHtml(entry.lookback_days)} days${used ? " <b>· Used</b>" : ""}</span>
        <strong class="${signedClass(entry.daily_percent)}">${formatYield(entry.daily_percent, "daily")}</strong>
        <small>${escapeHtml(span)}</small>
      </li>`;
  }).join("");
}

function renderCarry(data) {
  elements.carrySection.hidden = !hasNumber(data.contract_size);
  if (elements.carrySection.hidden) return;

  const trend = data.spot_trend;
  // Only the measured windows were compared; one without history is still
  // listed below, but the pace was not chosen against it.
  const windows = measuredWindows(trend);
  const compared = windows.length > 1;
  const contractSize = data.contract_size.toLocaleString("en-US");
  elements.trendLookback.textContent = compared ? "N" : (trend?.lookback_days ?? "N");
  elements.trendFormulaLabel.textContent = compared
    ? `Daily appreciation · highest for N = ${lookbackList(windows)}`
    : "Daily appreciation";
  elements.carryContractSize.textContent = contractSize;
  const pace = compared
    ? `the highest of its average daily paces over the last ${lookbackList(windows)} days`
    : "its average daily pace";
  const start = compared || !trend
    ? "Each window starts at the last daily close on or before that many days ago."
    : `The window starts at the last daily close on or before ${trend.lookback_days} days ago.`;
  elements.carryFootnote.textContent =
    `A projection, not a forecast. It assumes spot keeps rising at ${pace}, ` +
    `a short filled at the current bid, and ${contractSize} ` +
    `${data.base_asset} per contract. Fees, taxes, and margin are ignored. ${start}`;
  renderTrendWindows(trend);

  if (trend) {
    const start = dateFormat.format(parseMarketDate(trend.start_date));
    const end = dateFormat.format(parseMarketDate(trend.end_date));
    elements.trendWindow.textContent = `${start} → ${end} · ${trend.days} days`;
    elements.trendStartLabel.textContent = `Spot · ${start}`;
    elements.trendEndLabel.textContent = `Spot · ${end}`;
  } else {
    elements.trendWindow.textContent = "Unavailable";
    elements.trendStartLabel.textContent = "Spot at start";
    elements.trendEndLabel.textContent = "Spot now";
  }
  elements.trendDaily.textContent = formatYield(trend?.daily_percent, "daily");
  elements.trendDaily.className = signedClass(trend?.daily_percent);
  elements.trendAnnualized.textContent = formatYield(
    trend?.annualized_percent,
    "annualized",
  );
  elements.trendAnnualized.className = signedClass(trend?.annualized_percent);
  elements.trendStartSpot.textContent = formatPrice(trend?.start_spot);
  elements.trendEndSpot.textContent = formatPrice(trend?.end_spot);

  const priced = data.contracts.filter((contract) =>
    hasNumber(contract.expected_short_profit_try)
  );
  const profitable = priced.filter(
    (contract) => contract.expected_short_profit_try > 0,
  ).length;
  const noBid = data.contracts.filter((contract) => !hasNumber(contract.bid)).length;
  const noBidNote = noBid
    ? ` ${noBid} ${noBid === 1 ? "contract has" : "contracts have"} no bid in this snapshot.`
    : "";
  const paceNote = compared
    ? `At the ${trend?.lookback_days}-day average pace of ` +
      `${formatYield(trend?.daily_percent, "daily")} a day, the highest of the ` +
      `${lookbackList(windows)}-day paces, `
    : `At the ${trend?.days}-day average pace of ` +
      `${formatYield(trend?.daily_percent, "daily")} a day, `;
  elements.carrySummary.textContent = trend
    ? `${paceNote}${profitable} of ` +
      `${priced.length} contracts with a bid show an expected profit when shorted.` +
      noBidNote
    : "The spot history was unavailable for this snapshot, " +
      "so no projection is shown.";

  elements.carryRows.innerHTML = data.contracts.map((contract) => {
    const profit = contract.expected_short_profit_try;
    const nearClass = contract.days_to_maturity <= 31 ? "is-near" : "";
    const bidNote = hasNumber(contract.bid) ? "" : " · NO BID";
    const key = maturityKey(contract);

    return `
      <tr data-key="${escapeHtml(key)}"${key === state.selectedKey ? ' class="is-selected"' : ""}>
        <td data-label="Contract">
          <span class="contract-name">
            <strong>${escapeHtml(contract.label)}</strong>
            <small>${escapeHtml(contract.code)}${bidNote}</small>
          </span>
        </td>
        <td class="numeric" data-label="Bid"><span class="last-price">${formatPrice(contract.bid)}</span></td>
        <td class="numeric" data-label="Days left">
          <span class="days-badge ${nearClass}">${escapeHtml(contract.days_to_maturity)}</span>
        </td>
        <td class="numeric" data-label="Exp. spot at maturity">
          ${formatPrice(contract.expected_spot_at_maturity)}
        </td>
        <td class="numeric ${signedClass(profit)}" data-label="Exp. profit · TRY">
          <span class="carry-profit">${formatProfit(profit)}</span>
        </td>
      </tr>`;
  }).join("");
}

// The comparison close's data for the selected market, once it has loaded.
function comparisonMarket() {
  return state.compareSnapshot?.markets?.[state.marketKey] ?? null;
}

// Contracts are matched by maturity month, so each keeps one slot on the x
// axis whichever of the two days it is listed on.
function maturityKey(contract) {
  return contract.maturity_date?.slice(0, 7) ?? contract.code;
}

// Merge the current and comparison series into one slot per maturity month.
// A contract listed on only one of the two days fills only that side.
function alignSeries(current, compare) {
  const slots = new Map();
  [["current", current], ["compare", compare]].forEach(([side, points]) => {
    points.forEach((point) => {
      const key = maturityKey(point.contract);
      if (!slots.has(key)) slots.set(key, { key, current: null, compare: null });
      slots.get(key)[side] = point;
    });
  });
  const aligned = [...slots.values()].map((slot) => ({
    ...slot,
    label: (slot.current ?? slot.compare).contract.label,
  }));
  // Without a comparison the snapshot's own order stands.
  return compare.length
    ? aligned.sort((first, second) => first.key.localeCompare(second.key))
    : aligned;
}

// The listed contract of the selected maturity, or null.
function selectedContract() {
  if (!state.selectedKey || !state.data) return null;
  return state.data.contracts.find((contract) => maturityKey(contract) === state.selectedKey) ?? null;
}

// Change the selection and announce it once in the live region. Doesn't
// redraw; the caller renders next.
function updateSelection(key) {
  if (key === state.selectedKey) return;
  state.selectedKey = key;
  const contract = selectedContract();
  elements.selectionAnnouncer.textContent = contract
    ? `Selected ${contract.label}, ${contract.code}.`
    : "Selection cleared.";
  updateUrlParam("maturity", key);
}

// "Dec 2026" for the maturity key "2026-12"; anything else as given.
function formatMaturityMonth(key) {
  if (!MATURITY_MONTH.test(key)) return key;
  const [year, month] = key.split("-");
  return `${MONTH_NAMES[Number(month) - 1]} ${year}`;
}

// Select the maturity a shared link or a restored history entry asked for,
// once its view has rendered. One that isn't listed on the day on screen, or
// isn't a month, selects nothing and is dropped from the URL with a notice.
function applyRequestedMaturity() {
  const key = state.requestedMaturity;
  if (key === null || !state.data) return;
  state.requestedMaturity = null;
  const listed = MATURITY_MONTH.test(key) &&
    state.data.contracts.some((contract) => maturityKey(contract) === key);
  if (listed) {
    setSelection(key);
    return;
  }
  setSelection(null);
  updateUrlParam("maturity", null);
  const day = state.renderedDate ?? state.adjustedDay ?? state.snapshot.market_date;
  addNotice(
    MATURITY_MONTH.test(key)
      ? `No ${formatMaturityMonth(key)} maturity listed for ${state.data.pair} on ${formatDay(day)}.`
      : "That maturity link is not a month, so nothing is selected.",
  );
}

// Mark the selection outside the charts: the line naming it, and its rows in
// the contract board and the carry table. Snapshot strings go in as text.
function renderSelection() {
  const contract = selectedContract();
  elements.selectionLine.hidden = !contract;
  elements.selectionLabel.textContent = contract ? `${contract.label} · ${contract.code}` : "";
  [elements.rows, elements.carryRows].forEach((body) => {
    body.querySelectorAll("tr[data-key]").forEach((row) => {
      const selected = row.dataset.key === state.selectedKey;
      row.classList.toggle("is-selected", selected);
      row.querySelector(".select-button")?.setAttribute("aria-pressed", String(selected));
    });
  });
  renderInspector(contract);
}

// The board's stale tag, with its description for screen readers.
function staleTagNode() {
  const staleTag = document.createElement("span");
  staleTag.className = "stale-tag";
  staleTag.textContent = "stale";
  const note = document.createElement("span");
  note.className = "sr-only";
  note.textContent = STALE_DESCRIPTION;
  staleTag.append(note);
  return staleTag;
}

// The inspector's "In chart" tag for a term or row header.
function inChartTag(tag) {
  const tagNode = document.createElement("span");
  tagNode.className = "inspector-tag";
  tagNode.textContent = tag;
  return tagNode;
}

// One inspector row: a term, its value, and an optional line under the value
// with the formula filled in or the reason the value is missing. Snapshot
// strings go in as text.
function inspectorRow({
  key, term, value, detail, className = "", tag = "", stale = false, nearExpiry = null,
}) {
  const row = document.createElement("div");
  row.dataset.item = key;
  const termNode = document.createElement("dt");
  termNode.textContent = term;
  if (tag) termNode.append(" ", inChartTag(tag));
  const valueNode = document.createElement("span");
  valueNode.className = `inspector-value ${className}`.trim();
  valueNode.textContent = value;
  if (stale) valueNode.append(" ", staleTagNode());
  if (nearExpiry) valueNode.append(" ", nearExpiryTagNode(nearExpiryDescription(nearExpiry)));
  const description = document.createElement("dd");
  description.append(valueNode);
  if (detail) {
    const detailNode = document.createElement("small");
    detailNode.className = "inspector-detail";
    detailNode.textContent = detail;
    description.append(detailNode);
  }
  row.append(termNode, description);
  return row;
}

function fillInspectorList(list, rows) {
  list.replaceChildren(...rows.map(inspectorRow));
}

// A spot reference's time, in Istanbul time, or "—" without one.
function formatSpotTime(spot) {
  const updated = typeof spot?.updated_at === "string" ? Date.parse(spot.updated_at) : NaN;
  return Number.isNaN(updated) ? "—" : `${dateTimeFormat.format(updated)} TRT`;
}

// When the updater matched the spot to the futures' last trade, the times
// involved and the newest spot it set aside; null for a spot taken as it was,
// which includes every close archived before the rule.
function spotAlignment(spot) {
  const time = (value) => typeof value === "string" ? Date.parse(value) : NaN;
  const spotTime = time(spot?.updated_at);
  const alignedTo = time(spot?.aligned_to);
  const latestTime = time(spot?.latest?.updated_at);
  if ([spotTime, alignedTo, latestTime].some(Number.isNaN)) return null;
  return { spotTime, alignedTo, latestTime, latestLast: spot.latest.last };
}

// A time as "18:09", or "21 Nov, 00:30" when it falls on another Istanbul day
// than the reference time.
function clockBeside(time, reference) {
  return tradeDayFormat.format(time) === tradeDayFormat.format(reference)
    ? tradeTimeFormat.format(time)
    : dateTimeFormat.format(time);
}

// "Spot at 18:00 TRT, matched to the futures' last trade at 18:09; latest spot
// 23:15 TRT: 50.5730", or "" for a spot that wasn't matched.
function spotAlignmentNote(spot) {
  const aligned = spotAlignment(spot);
  if (!aligned) return "";
  const { spotTime, alignedTo, latestTime, latestLast } = aligned;
  return `Spot at ${tradeTimeFormat.format(spotTime)} TRT, matched to the futures' ` +
    `last trade at ${clockBeside(alignedTo, spotTime)}; latest spot ` +
    `${clockBeside(latestTime, spotTime)} TRT: ${formatPrice(latestLast)}`;
}

// How far apart a spot and a futures trade may be and still count as taken
// together: one 15-minute spot bar, the updater's SPOT_BAR.
const SPOT_BAR_MS = 15 * 60 * 1000;

// The futures' last trade, as the updater's futures_clock reads it: the
// newest trade time among the market's priced contracts, or NaN without one.
// A time equal to the snapshot's generated_at is the stand-in older snapshots
// wrote for a quote without one (see lastTrades), not a trade.
function futuresClock(contracts, generatedAt) {
  const standIn = Date.parse(generatedAt);
  const times = (contracts ?? [])
    .filter((contract) => hasNumber(contract.last) && typeof contract.updated_at === "string")
    .map((contract) => Date.parse(contract.updated_at))
    .filter((time) => !Number.isNaN(time) && time !== standIn);
  return times.length ? Math.max(...times) : NaN;
}

// A market's futures clock: the one recorded when its snapshot was loaded,
// otherwise read from its contracts.
function marketFuturesClock(market) {
  return publishedFuturesClocks.has(market)
    ? publishedFuturesClocks.get(market)
    : futuresClock(market?.contracts);
}

// A spot the updater did not match although it was taken more than one bar
// after the futures last traded: every close archived before the rule, and
// any spot no bar could be found for. Returns the spot time, the futures'
// last trade and the whole minutes between their clocks, or null for a
// matched spot, one taken within a bar, or one whose times are unknown.
function spotLag(market) {
  const spot = market?.spot;
  if (!spot || spot.aligned_to != null) return null;
  const spotTime = typeof spot.updated_at === "string" ? Date.parse(spot.updated_at) : NaN;
  const clock = marketFuturesClock(market);
  if (Number.isNaN(spotTime) || Number.isNaN(clock) || spotTime - clock <= SPOT_BAR_MS) {
    return null;
  }
  // Counted between the minutes the page shows, so 18:09 to 23:15 reads 5 h 6 min.
  const minutes = Math.floor(spotTime / 60000) - Math.floor(clock / 60000);
  return { spotTime, clock, minutes };
}

// Whole minutes as "45 min", "5 h" or "5 h 6 min".
function formatMinutes(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest} min`;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

// "5 h 6 min after the futures' last trade at 18:09"
function spotLagText({ spotTime, clock, minutes }) {
  return `${formatMinutes(minutes)} after the futures' last trade at ${clockBeside(clock, spotTime)}`;
}

// "Spot at 23:15 TRT, 5 h 6 min after the futures' last trade at 18:09. ...",
// or "" for a spot that was matched or taken within a bar of that trade.
function spotLagNote(market) {
  const lag = spotLag(market);
  if (!lag) return "";
  return `Spot at ${tradeTimeFormat.format(lag.spotTime)} TRT, ${spotLagText(lag)}. ` +
    "Premiums and yields include the spot's move in between.";
}

// The History table's tag for a close whose spot was taken more than a bar
// after its futures' last trade: "spot 23:15 · 5 h 6 min later", with the
// futures' trade time for screen readers. Worded and dotted, so it differs
// from the stale and near-expiry tags without colour.
function spotLateTagNode(lag) {
  const tag = document.createElement("span");
  tag.className = "spot-late-tag";
  tag.textContent = `spot ${clockBeside(lag.spotTime, lag.clock)} · ${formatMinutes(lag.minutes)} later`;
  const note = document.createElement("span");
  note.className = "sr-only";
  note.textContent = ` than the futures' last trade at ${clockBeside(lag.clock, lag.spotTime)} TRT`;
  tag.append(note);
  return tag;
}

// A History row's spot lag: spotLag for a close where the contract has a
// price, so its premium and yield rest on that spot, else null.
function historySpotLag(row) {
  return row.state === "listed" && hasNumber(row.contract?.last) && !ownSpot(row.contract)
    ? spotLag(row.market)
    : null;
}

// The History note's sentence on spot timing, or "" unless the rows with a
// price mix spots taken more than a bar after their futures' last trade with
// spots whose timing is known and not late. Rows of unknown timing say
// nothing either way.
function historySpotTimingNote(rows) {
  const kinds = new Set(
    rows
      .filter((row) => row.state === "listed" && hasNumber(row.contract?.last))
      .map((row) => contractSpotTiming(row.contract, row.market).kind),
  );
  kinds.delete("unknown");
  if (!kinds.has("after") || kinds.size < 2) return "";
  return " Closes tagged “spot … later”, ringed with dashes in the chart, price the futures " +
    "against a spot taken more than 15 min after their last trade, so part of a change " +
    "across them comes from when the spot was taken.";
}

// How a market's spot was timed against its futures' last trade, for the
// comparison: "matched" by the updater, "within" a bar of it, "after" or
// "before" it by more than a bar (with whole minutes), or "unknown" when the
// spot time or the futures clock is missing.
function spotTiming(market) {
  const spot = market?.spot;
  const time = (value) => typeof value === "string" ? Date.parse(value) : NaN;
  const spotTime = time(spot?.updated_at);
  if (Number.isNaN(spotTime)) return { kind: "unknown" };
  if (spot.aligned_to != null) {
    const alignedTo = time(spot.aligned_to);
    return Number.isNaN(alignedTo)
      ? { kind: "unknown" }
      : { kind: "matched", spotTime, clock: alignedTo };
  }
  const clock = marketFuturesClock(market);
  if (Number.isNaN(clock)) return { kind: "unknown" };
  const lag = spotLag(market);
  if (lag) return { kind: "after", ...lag };
  if (clock - spotTime > SPOT_BAR_MS) {
    const minutes = Math.floor(clock / 60000) - Math.floor(spotTime / 60000);
    return { kind: "before", spotTime, clock, minutes };
  }
  return { kind: "within", spotTime, clock };
}

// One side's spot timing for the comparison's note: "spot at 23:15 TRT,
// 5 h 6 min after the futures' last trade at 18:09".
function spotTimingText(timing) {
  const { kind, spotTime, clock, minutes } = timing;
  const trade = `the futures' last trade at ${clockBeside(clock, spotTime)}`;
  const relation = {
    matched: `matched to ${trade}`,
    within: `within 15 min of ${trade}`,
    after: `${formatMinutes(minutes)} after ${trade}`,
    before: `${formatMinutes(minutes)} before ${trade}`,
  }[kind];
  return `spot at ${tradeTimeFormat.format(spotTime)} TRT, ${relation}`;
}

// Whether two markets' spots were taken differently against their futures:
// one a bar or more after the last trade and the other not, or both after it
// by gaps more than a bar apart. Part of a change between them then comes
// from when each spot was taken. Nothing is claimed when either side's
// timing is unknown.
function spotTimingDiffers(now, then) {
  if (now.kind === "unknown" || then.kind === "unknown") return false;
  if (now.kind !== "after" && then.kind !== "after") return false;
  if (now.kind !== then.kind) return true;
  return Math.abs(now.minutes - then.minutes) * 60000 > SPOT_BAR_MS;
}

// A contract's last trade time, or NaN without one.
function contractTradeTime(contract) {
  return typeof contract?.updated_at === "string" ? Date.parse(contract.updated_at) : NaN;
}

// "Spot 66.10 from the 12:00 TRT bar, matched to this contract's last trade
// at 12:08 (the market spot in the header, 66.25, is from 18:00).", or "" for
// a contract priced against its market's spot.
function ownSpotNote(contract, market) {
  const own = ownSpot(contract);
  if (!own) return "";
  const barTime = Date.parse(own.updated_at);
  const trade = contractTradeTime(contract);
  const marketTime = typeof market?.spot?.updated_at === "string"
    ? Date.parse(market.spot.updated_at)
    : NaN;
  return `Spot ${formatPrice(own.last)} from the ${tradeTimeFormat.format(barTime)} TRT bar` +
    (Number.isNaN(trade)
      ? ", matched to this contract's last trade"
      : `, matched to this contract's last trade at ${clockBeside(trade, barTime)}`) +
    ` (the market spot in the header, ${formatPrice(market?.spot?.last)}, is from ` +
    (Number.isNaN(marketTime) ? "another time" : clockBeside(marketTime, barTime)) + ").";
}

// How the spot a contract was priced against was timed: matched to the
// contract's own last trade when it has its own spot, else its market's.
function contractSpotTiming(contract, market) {
  const own = ownSpot(contract);
  if (!own) return spotTiming(market);
  const clock = contractTradeTime(contract);
  return Number.isNaN(clock)
    ? { kind: "unknown" }
    : { kind: "matched", spotTime: Date.parse(own.updated_at), clock };
}

// Why a contract has no daily factor, and so no yield.
function noYieldReason(contract, spot) {
  if (!hasNumber(contract.last)) return "No yield: the contract has no last price.";
  if (!hasNumber(spot) || spot <= 0) return "No yield: the spot reference is missing.";
  if (contract.days_to_maturity <= 0) {
    return "No yield: the contract matures today, with 0 days left.";
  }
  return "No yield: the price and spot give no daily factor.";
}

// The selected maturity's inputs and the README's formulas with them filled
// in, for the day on screen. Every value is the one the board, the carry
// table and the chart tooltips show; nothing missing is filled in.
function renderInspector(contract) {
  elements.inspector.hidden = !contract;
  if (!contract) {
    renderInspectorComparison(null);
    renderInspectorHistory(null);
    return;
  }
  const data = state.data;
  // Premium and yields divide by the contract's own spot when it has one; the
  // carry projection always starts from the market's.
  const marketSpot = data.spot.last;
  const own = ownSpot(contract);
  const spot = contractSpot(contract, data);
  const days = contract.days_to_maturity;
  const price = formatPrice(contract.last);
  const trade = lastTrades(data.contracts, state.snapshot.generated_at).get(contract);
  const countedFrom = state.adjustedDay ?? state.snapshot.market_date;

  elements.inspectorName.textContent = contract.label;
  elements.inspectorDay.textContent =
    `${state.renderedDate ? "Close" : "Live"} · ${formatDay(referenceDate())}`;
  const daysNote = daysNoteText(state.snapshot);
  elements.inspectorNote.hidden = !daysNote;
  elements.inspectorNote.textContent = daysNote;

  fillInspectorList(elements.inspectorContract, [
    { key: "label", term: "Label", value: contract.label },
    { key: "symbol", term: "VİOP symbol", value: contract.symbol },
    { key: "code", term: "Table code", value: contract.code },
    { key: "maturity", term: "Maturity", value: formatDay(contract.maturity_date) },
    {
      key: "days",
      term: "Days left",
      value: String(days),
      nearExpiry: isNearExpiry(contract) ? days : null,
      detail: `Calendar days from ${formatDay(countedFrom)}` +
        (state.adjustedDay ? ", adjusted" : state.snapshot.published_market_date ? ", recounted" : ""),
    },
  ]);

  fillInspectorList(elements.inspectorQuote, [
    {
      key: "last",
      term: "Last price",
      value: price,
      detail: hasNumber(contract.last) ? data.spot_unit : "No last price in this snapshot.",
    },
    { key: "bid-ask", term: "Bid / Ask", value: formatBidAsk(contract) },
    { key: "last-trade", term: "Last trade", value: trade.text, stale: trade.stale },
  ]);

  const spotTime = formatSpotTime(data.spot);
  const synthetic = /^synthetic/i.test(data.spot.source ?? "");
  const aligned = spotAlignment(data.spot);
  const lag = own ? null : spotLag(data);
  const ownTrade = own ? contractTradeTime(contract) : NaN;
  fillInspectorList(elements.inspectorSpot, [
    {
      key: "spot",
      term: "Spot",
      value: formatPrice(spot),
      detail: own ? `${data.spot_unit}. ${ownSpotNote(contract, data)}` : data.spot_unit,
    },
    {
      key: "spot-time",
      term: "Spot time",
      value: own ? formatSpotTime(own) : spotTime,
      detail: own
        ? Number.isNaN(ownTrade)
          ? undefined
          : `Matched to this contract's last trade at ` +
            `${clockBeside(ownTrade, Date.parse(own.updated_at))} TRT`
        : aligned
        ? `Matched to the futures' last trade at ${clockBeside(aligned.alignedTo, aligned.spotTime)} TRT`
        : lag
          ? `${formatMinutes(lag.minutes)} after the futures' last trade at ` +
            `${clockBeside(lag.clock, lag.spotTime)} TRT`
          : undefined,
    },
    ...aligned
      ? [{
        key: "latest-spot",
        term: "Latest spot",
        value: formatPrice(aligned.latestLast),
        detail: `${formatSpotTime(data.spot.latest)}; not used for premiums or yields`,
      }]
      : [],
    {
      key: "spot-source",
      term: "Reference",
      value: synthetic
        ? `Synthetic ${data.base_asset}/USD × USD/${data.quote_asset} gram reference`
        : data.spot.source ?? "—",
    },
  ]);

  const factor = yieldFactor(contract, spot);
  const canDivide = hasNumber(contract.last) && hasNumber(spot);
  fillInspectorList(elements.inspectorYield, [
    {
      key: "premium",
      term: "Premium",
      value: formatPercent(contract.premium_percent),
      className: signedClass(contract.premium_percent),
      detail: canDivide && hasNumber(contract.premium_percent)
        ? `(${price} / ${formatPrice(spot)} − 1) × 100`
        : hasNumber(contract.last)
          ? "No premium in this snapshot."
          : "No premium: the contract has no last price.",
    },
    {
      key: "factor",
      term: "Daily factor",
      value: formatFactor(factor),
      detail: hasNumber(factor)
        ? `(${price} / ${formatPrice(spot)})^(1 / ${days})`
        : noYieldReason(contract, spot),
    },
    ...Object.entries(YIELD_PERIODS).map(([period, settings]) => {
      const value = yieldValue(contract, period, spot);
      return {
        key: `yield-${period}`,
        term: `${settings.label} yield · ${settings.shortLabel}`,
        tag: period === state.yieldPeriod ? "In chart" : "",
        value: formatYield(value, period),
        className: signedClass(value),
        detail: hasNumber(factor)
          ? `(${formatFactor(factor)}^${settings.days} − 1) × 100`
          : hasNumber(value) ? "" : "No yield without a daily factor.",
      };
    }),
    ...(isNearExpiry(contract)
      ? [{
        key: "near-expiry",
        term: "Near expiry",
        value: `${countText(days, "day", "days")} left`,
        detail: `These yields annualize a premium over only ${countText(days, "day", "days")}, ` +
          "so the gap between the futures last-trade time and the spot reference time " +
          "(both shown above) is magnified, and the 365D figure should not be read as a rate.",
      }]
      : []),
  ]);

  renderInspectorComparison(contract);
  renderInspectorHistory(contract);

  elements.inspectorCarryGroup.hidden = !hasNumber(data.contract_size);
  if (elements.inspectorCarryGroup.hidden) {
    elements.inspectorCarry.replaceChildren();
    return;
  }
  const trend = data.spot_trend;
  const trendFactor = trend?.daily_factor;
  const expectedSpot = contract.expected_spot_at_maturity;
  const profit = contract.expected_short_profit_try;
  const contractSize = data.contract_size.toLocaleString("en-US");
  const windows = measuredWindows(trend);
  const noProjection =
    "No projection: the spot history was unavailable for this snapshot.";
  fillInspectorList(elements.inspectorCarry, [
    {
      key: "trend-window",
      term: "Trend window",
      value: trend
        ? `${formatDay(trend.start_date)} → ${formatDay(trend.end_date)}`
        : "Unavailable",
      detail: !trend
        ? noProjection
        : windows.length > 1
          ? `${trend.days} days · highest of the ${lookbackList(windows)}-day paces`
          : `${trend.days} days`,
    },
    {
      key: "trend-factor",
      term: "Daily appreciation",
      value: formatFactor(trendFactor),
      detail: trend && hasNumber(trend.start_spot) && hasNumber(trend.end_spot)
        ? `(${formatPrice(trend.end_spot)} / ${formatPrice(trend.start_spot)})^(1 / ${trend.days})`
        : "",
    },
    {
      key: "expected-spot",
      term: "Expected spot at maturity",
      value: formatPrice(expectedSpot),
      detail: hasNumber(expectedSpot) && hasNumber(trendFactor)
        ? `${formatPrice(marketSpot)} × ${formatFactor(trendFactor)}^${days}`
        : noProjection,
    },
    {
      key: "profit",
      term: "Expected profit",
      value: hasNumber(profit) ? `${formatProfit(profit)} TRY` : "—",
      className: signedClass(profit),
      detail: hasNumber(profit)
        ? `(${formatPrice(contract.bid)} − ${formatPrice(expectedSpot)}) × ${contractSize}`
        : !hasNumber(contract.bid)
          ? "No profit: the contract has no bid in this snapshot."
          : "No profit: there is no expected spot to compare the bid with.",
    },
  ]);
}

// One side of the comparison: a contract's inputs and the in-chart yield, as
// its own snapshot gives them. Nothing missing is filled in.
function comparisonSide(contract, market, generatedAt) {
  const spot = contractSpot(contract, market);
  return {
    contract,
    spot,
    trade: lastTrades(market.contracts, generatedAt).get(contract),
    yield: yieldValue(contract, state.yieldPeriod, spot),
  };
}

// The cells a side shows for each comparison row, keyed like the rows.
function comparisonCells({ contract, spot, trade, yield: value }) {
  const priced = hasNumber(contract.last);
  return {
    last: {
      value: formatPrice(contract.last),
      detail: priced ? "" : "No last price in this snapshot.",
    },
    "bid-ask": { value: formatBidAsk(contract) },
    "last-trade": { value: trade.text, stale: trade.stale },
    spot: { value: formatPrice(spot), detail: hasNumber(spot) ? "" : "No spot reference." },
    premium: {
      value: formatPercent(contract.premium_percent),
      className: signedClass(contract.premium_percent),
      detail: hasNumber(contract.premium_percent)
        ? ""
        : priced
          ? "No premium in this snapshot."
          : "No premium: the contract has no last price.",
    },
    days: {
      value: String(contract.days_to_maturity),
      nearExpiry: isNearExpiry(contract) ? contract.days_to_maturity : null,
    },
    yield: {
      value: formatYield(value),
      className: signedClass(value),
      detail: hasNumber(value) ? "" : noYieldReason(contract, spot),
    },
  };
}

// One comparison cell: a value, an optional stale tag and an optional line
// under it saying why the value is missing. Snapshot strings go in as text.
function comparisonCell({
  value = "", detail = "", stale = false, nearExpiry = null, spotLate = null, className = "",
} = {}) {
  const cell = document.createElement("td");
  const valueNode = document.createElement("span");
  valueNode.className = `inspector-value ${className}`.trim();
  valueNode.textContent = value;
  if (stale) valueNode.append(" ", staleTagNode());
  if (nearExpiry) valueNode.append(" ", nearExpiryTagNode(nearExpiryDescription(nearExpiry)));
  if (spotLate) valueNode.append(" ", spotLateTagNode(spotLate));
  cell.append(valueNode);
  if (detail) {
    const detailNode = document.createElement("small");
    detailNode.className = "inspector-detail";
    detailNode.textContent = detail;
    cell.append(detailNode);
  }
  return cell;
}

function comparisonRow({ key, term, tag = "", current, compared, change }) {
  const row = document.createElement("tr");
  row.dataset.compareItem = key;
  const header = document.createElement("th");
  header.scope = "row";
  header.textContent = term;
  if (tag) header.append(" ", inChartTag(tag));
  const changeCell = comparisonCell(change);
  changeCell.className = "inspector-change";
  row.append(header, comparisonCell(current), comparisonCell(compared), changeCell);
  return row;
}

function columnHeader(text) {
  const header = document.createElement("th");
  header.scope = "col";
  header.textContent = text;
  return header;
}

// The selected maturity on the comparison close next to the day on screen,
// with the change between them. The compared contract is matched by
// maturity month, as the chart overlay matches it, and keeps the values its
// own snapshot stored: it is never rolled forward. A close published counted
// from the next day is recounted from its session (see archivedClose), and
// its Date row says so.
// The comparison's line for a close recounted from its session, or "".
function recountDetail(snapshot) {
  return snapshot?.published_market_date
    ? `Days left from ${formatDay(snapshot.market_date)}, recounted; ` +
      `published from ${formatDay(snapshot.published_market_date)}`
    : "";
}

function renderInspectorComparison(contract) {
  const group = elements.inspectorCompareGroup;
  group.hidden = !contract || !state.compareSnapshot || !state.compareDate;
  const table = elements.inspectorCompareTable;
  const spotNote = elements.inspectorCompareSpotNote;
  spotNote.hidden = true;
  spotNote.textContent = "";
  if (group.hidden) {
    elements.inspectorCompareHead.replaceChildren();
    elements.inspectorCompareRows.replaceChildren();
    return;
  }
  const data = state.data;
  const comparedDay = formatDay(state.compareDate);
  const market = comparisonMarket();
  const compared = market?.contracts.find((candidate) =>
    maturityKey(candidate) === maturityKey(contract)
  );
  table.hidden = !compared;
  if (!compared) {
    elements.inspectorCompareNote.textContent = market
      ? `Not listed on ${comparedDay}: ${contract.label} was not listed yet on that close, ` +
        "so no changes are shown."
      : `No ${data.pair} data in the close of ${comparedDay}, so no changes are shown.`;
    elements.inspectorCompareHead.replaceChildren();
    elements.inspectorCompareRows.replaceChildren();
    return;
  }
  elements.inspectorCompareNote.textContent =
    `Change is the day on screen minus the close of ${comparedDay}, ` +
    (state.compareSnapshot.published_market_date
      ? "whose values are shown as that close stored them, with days left and yields " +
        "recounted from its session."
      : "whose values are shown as that close stored them.");

  const currentDay = referenceDate();
  const current = comparisonSide(contract, data, state.snapshot.generated_at);
  const past = comparisonSide(compared, market, state.compareSnapshot.generated_at);
  const now = comparisonCells(current);
  const then = comparisonCells(past);
  const settings = YIELD_PERIODS[state.yieldPeriod];
  const apart = daysUntil(state.compareDate, currentDay);
  const priceDelta = difference(contract.last, compared.last);
  const spotDelta = difference(current.spot, past.spot);
  const premiumDelta = difference(contract.premium_percent, compared.premium_percent);
  const yieldDelta = difference(current.yield, past.yield);
  const withUnit = (text, unit) => text === "—" ? text : `${text} ${unit}`;

  elements.inspectorCompareHead.replaceChildren(
    columnHeader("Input"),
    columnHeader(`${state.renderedDate ? "Close" : "Live"} · ${formatDay(currentDay)}`),
    columnHeader(`Close · ${comparedDay}`),
    columnHeader("Change"),
  );
  elements.inspectorCompareRows.replaceChildren(...[
    {
      key: "date",
      term: "Date",
      current: {
        value: formatDay(currentDay),
        detail: state.adjustedDay
          ? `Days left from ${formatDay(state.adjustedDay)}, adjusted`
          : recountDetail(state.snapshot),
      },
      compared: { value: comparedDay, detail: recountDetail(state.compareSnapshot) },
      change: { value: `${apart} calendar ${apart === 1 ? "day" : "days"} apart` },
    },
    {
      key: "last",
      term: "Last price",
      current: now.last,
      compared: then.last,
      change: {
        value: withUnit(formatSignedPrice(priceDelta), data.spot_unit),
        className: signedClass(priceDelta),
      },
    },
    { key: "bid-ask", term: "Bid / Ask", current: now["bid-ask"], compared: then["bid-ask"] },
    {
      key: "last-trade",
      term: "Last trade",
      current: now["last-trade"],
      compared: then["last-trade"],
    },
    {
      key: "spot",
      term: "Spot",
      current: now.spot,
      compared: then.spot,
      change: {
        value: withUnit(formatSignedPrice(spotDelta), data.spot_unit),
        className: signedClass(spotDelta),
      },
    },
    {
      key: "spot-time",
      term: "Spot time",
      current: { value: formatSpotTime(ownSpot(contract) ?? data.spot) },
      compared: { value: formatSpotTime(ownSpot(compared) ?? market.spot) },
    },
    {
      key: "premium",
      term: "Premium",
      current: now.premium,
      compared: then.premium,
      change: { value: formatPointDelta(premiumDelta), className: signedClass(premiumDelta) },
    },
    {
      key: "days",
      term: "Days left",
      current: now.days,
      compared: then.days,
      change: {
        value: formatDayDelta(contract.days_to_maturity - compared.days_to_maturity),
      },
    },
    {
      key: "yield",
      term: `${settings.label} yield · ${settings.shortLabel}`,
      tag: "In chart",
      current: now.yield,
      compared: then.yield,
      change: { value: formatYieldDelta(yieldDelta), className: signedClass(yieldDelta) },
    },
  ].map(comparisonRow));

  // When the two spots were taken differently against their futures' last
  // trade, say so: the values above stay as each close stored them.
  const nowTiming = contractSpotTiming(contract, data);
  const thenTiming = contractSpotTiming(compared, market);
  if (spotTimingDiffers(nowTiming, thenTiming)) {
    spotNote.hidden = false;
    spotNote.textContent =
      `Spot timing differs. ${state.renderedDate ? "Close" : "Live"} · ` +
      `${formatDay(currentDay)}: ${spotTimingText(nowTiming)}. Close · ${comparedDay}: ` +
      `${spotTimingText(thenTiming)}. Part of the premium and yield change comes from ` +
      "when each spot was taken, not from the futures' prices.";
  }
}

// Archived closes in the selected contract's history: every one up to and
// including the day on screen, newest first. Later closes are left out.
function historyDaysOnScreen(reference = referenceDate()) {
  return reference ? state.historyDays.filter((day) => day <= reference) : [];
}

// The weekdays strictly between two ISO dates, oldest first.
function weekdayDatesBetween(earlier, later) {
  const days = [];
  for (let day = dayOffset(earlier, { days: -1 }); day < later; day = dayOffset(day, { days: -1 })) {
    const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
    if (weekday >= 1 && weekday <= 5) days.push(day);
  }
  return days;
}

const WEEKDAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// A day with its weekday, such as "Thu 29 Oct 2026".
function formatWeekday(value) {
  return `${WEEKDAY_NAMES[new Date(`${value}T00:00:00Z`).getUTCDay()]} ${formatDay(value)}`;
}

// Weekdays with no archived close, oldest first: every weekday strictly
// between the earliest and latest close in days (newest first) that isn't one
// of them. Weekdays after the latest close are left out, since a day's close
// is archived only after 23:15.
function uncapturedWeekdays(days) {
  if (days.length < 2) return [];
  const archived = new Set(days);
  return weekdayDatesBetween(days[days.length - 1], days[0]).filter((day) => !archived.has(day));
}

// The calendar, if it covers every one of days (ISO dates), else null: a
// gap is told apart only when the calendar can speak for all of it.
function gapCalendar(days) {
  const calendar = state.calendar;
  if (!calendar) return null;
  return days.every((day) => day >= calendar.firstDay && day <= calendar.lastDay)
    ? calendar
    : null;
}

// Weekdays with no archived close split by the calendar: market holidays,
// when VİOP held no session, as { day, name }, and trading days with no
// capture, each oldest first. Null when the calendar can't tell them apart.
function splitGapDays(days) {
  const calendar = gapCalendar(days);
  if (!calendar) return null;
  const holidays = [];
  const missed = [];
  days.forEach((day) => {
    if (calendar.closures.has(day)) holidays.push({ day, name: calendar.closures.get(day) });
    else missed.push(day);
  });
  return { holidays, missed };
}

// What a run of weekdays with no archived close was, as the History table
// and chart say it: "No session on 1 weekday (Republic Day).", "No archived
// close for 2 trading days (missed capture).", or both. Without the
// calendar it never says which.
function gapText(days) {
  const split = splitGapDays(days);
  if (!split) {
    return `No archived close for ${countText(days.length, "weekday", "weekdays")} ` +
      "(a holiday or a missed capture).";
  }
  const parts = [];
  if (split.holidays.length) {
    const names = [...new Set(split.holidays.map((holiday) => holiday.name))].join(", ");
    parts.push(`No session on ${countText(split.holidays.length, "weekday", "weekdays")} (${names})`);
  }
  if (split.missed.length) {
    const text = `archived close for ${countText(split.missed.length, "trading day", "trading days")} ` +
      "(missed capture)";
    parts.push(parts.length ? `no ${text}` : `No ${text}`);
  }
  return `${parts.join("; ")}.`;
}

// Which kind of gap days is, for styling: "holiday", "missed", "mixed", or
// "unknown" without the calendar.
function gapKind(days) {
  const split = splitGapDays(days);
  if (!split) return "unknown";
  if (!split.missed.length) return "holiday";
  return split.holidays.length ? "mixed" : "missed";
}

function countText(count, one, many) {
  return `${count} ${count === 1 ? one : many}`;
}

// A short key for the closes the history index lists, which changes whenever
// they change, so a bundle fetched after a new deploy is never an older copy
// from the browser's cache.
function historyIndexKey(days = state.historyDays) {
  let hash = 0;
  for (const char of days.join(",")) hash = (Math.imul(hash, 31) + char.charCodeAt(0)) | 0;
  return `${days.length}-${(hash >>> 0).toString(36)}`;
}

// One archived close as the History table reads it, or undefined while it
// isn't loaded: the full close when one was fetched, else the market's bundle
// entry for it, else the reason its own fetch failed.
function historyEntry(day, marketKey = state.marketKey) {
  const cached = state.historyCache.get(day);
  if (cached?.snapshot) return cached;
  return state.historyBundles.get(marketKey)?.days.get(day) ?? cached;
}

// One close of a market's History bundle, rebuilt as a snapshot holding only
// that market, then checked and recounted exactly as its own file would be.
function bundleClose(entry, marketKey) {
  const snapshot = validateSnapshot({
    schema_version: entry.schema_version,
    generated_at: entry.generated_at,
    market_date: entry.market_date,
    market_order: entry.market ? [marketKey] : [],
    markets: entry.market ? { [marketKey]: entry.market } : {},
  });
  return archivedClose(snapshot, entry.date);
}

// Fetch a market's History bundle once, then redraw the History table if that
// market is still on screen. It covers only the closes the index listed when
// it was requested, as the build that wrote it did; one a later read of the
// index adds is fetched on its own. A bundle that fails to load, or isn't
// one, covers no close, and an entry that fails the snapshot check leaves out
// only its close; each close left out is then fetched on its own. Nothing is
// shown either way.
async function fetchHistoryBundle(marketKey) {
  const bundle = { status: "loading", days: new Map() };
  state.historyBundles.set(marketKey, bundle);
  const listed = new Set(state.historyDays);
  try {
    const response = await fetch(
      `${HISTORY_URL}/markets/${encodeURIComponent(marketKey)}.json?v=${historyIndexKey()}`,
    );
    if (!response.ok) throw new Error(`History bundle returned ${response.status}`);
    const data = await response.json();
    if (
      data?.schema_version !== HISTORY_BUNDLE_SCHEMA_VERSION ||
      data.market !== marketKey ||
      !Array.isArray(data.days)
    ) {
      throw new Error("Invalid History bundle");
    }
    data.days.forEach((entry) => {
      if (!listed.has(entry?.date)) return;
      try {
        bundle.days.set(entry.date, { snapshot: bundleClose(entry, marketKey) });
      } catch (error) {
        console.warn(`The ${marketKey} History bundle's close of ${entry.date} is invalid.`, error);
      }
    });
    bundle.status = "loaded";
  } catch (error) {
    console.warn(`The ${marketKey} History bundle could not be loaded; fetching each close.`, error);
    bundle.days.clear();
    bundle.status = "failed";
  }
  if (marketKey === state.marketKey) renderInspectorHistory(selectedContract());
}

// Load the History closes not loaded yet for the market on screen: its bundle
// first, once, and then each close it doesn't cover on its own.
function loadHistoryDays(days) {
  const bundle = state.historyBundles.get(state.marketKey);
  if (!bundle) fetchHistoryBundle(state.marketKey);
  else if (bundle.status !== "loading") fetchHistoryDays(days);
}

// Fetch the archived closes not cached or already on their way, a few at a
// time, then redraw the History table. A close that fails to load is cached
// with the reason, so it is not fetched again on every redraw. With retry,
// fetch instead the closes that failed and are not already being retried.
async function fetchHistoryDays(days, { retry = false } = {}) {
  const queue = days.filter((day) =>
    !state.historyPending.has(day) &&
    (retry ? Boolean(state.historyCache.get(day)?.error) : !state.historyCache.has(day))
  );
  if (!queue.length) return;
  queue.forEach((day) => state.historyPending.add(day));
  const worker = async () => {
    while (queue.length) {
      const day = queue.shift();
      try {
        state.historyCache.set(day, { snapshot: await fetchArchivedClose(day) });
      } catch (error) {
        console.warn(`The close of ${day} could not be loaded for the history.`, error);
        state.historyCache.set(day, { error: error?.message || "unknown error" });
      } finally {
        state.historyPending.delete(day);
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(HISTORY_CONCURRENCY, queue.length) }, worker));
  renderInspectorHistory(selectedContract());
}

// The link to a close's full dashboard with the same market, maturity and
// yield period, and the comparison while it is still earlier than that close.
function historyDayHref(day) {
  const params = new URLSearchParams({
    date: day,
    market: state.marketKey,
    maturity: state.selectedKey,
    period: state.yieldPeriod,
  });
  if (state.compareDate && state.compareDate < day) params.set("compare", state.compareDate);
  return `?${params}`;
}

// The History table's date cell: a link to that close, or plain text for the
// day on screen, with a tag naming the live view.
function historyDateCell(row) {
  const header = document.createElement("th");
  header.scope = "row";
  if (row.onScreen) {
    header.append(formatDay(row.day));
    header.append(" ", inChartTag(row.live ? "Live" : "On screen"));
  } else {
    const link = document.createElement("a");
    link.href = historyDayHref(row.day);
    link.dataset.historyDay = row.day;
    link.textContent = formatDay(row.day);
    header.append(link);
  }
  return header;
}

// Why a History row has no value when its close could not be loaded, and
// whether it is being fetched again.
function historyErrorText(row) {
  return `Could not be loaded: ${row.reason}.${row.retrying ? " Retrying…" : ""}`;
}

function historyMessageCell(text, className) {
  const cell = document.createElement("td");
  cell.colSpan = 5;
  cell.className = className;
  cell.textContent = text;
  return cell;
}

// One History row: the selected contract on one close, as that close's own
// snapshot stored it. Nothing missing is filled in.
function historyRow(row) {
  const tr = document.createElement("tr");
  tr.dataset.historyRow = row.day;
  tr.dataset.state = row.state;
  if (row.onScreen) tr.classList.add("is-on-screen");
  tr.append(historyDateCell(row));
  if (row.state === "error") {
    if (row.retrying) tr.dataset.retrying = "true";
    tr.append(historyMessageCell(historyErrorText(row), "history-missing"));
    return tr;
  }
  if (row.state === "no-market") {
    tr.append(historyMessageCell(`No ${state.data.pair} data in this close.`, "history-missing"));
    return tr;
  }
  if (row.state === "not-listed") {
    tr.append(historyMessageCell("Not listed on this close.", "history-missing"));
    return tr;
  }
  const { contract, market, generatedAt } = row;
  const priced = hasNumber(contract.last);
  const trade = lastTrades(market.contracts, generatedAt).get(contract);
  const value = priced ? yieldValue(contract, state.yieldPeriod, market.spot?.last) : null;
  tr.append(
    priced
      ? comparisonCell({ value: formatPrice(contract.last) })
      : comparisonCell({ value: "Listed, no price", className: "history-missing" }),
    priced
      ? comparisonCell({ value: formatPercent(contract.premium_percent), className: signedClass(contract.premium_percent) })
      : comparisonCell(),
    priced
      ? comparisonCell({ value: formatYield(value), className: signedClass(value) })
      : comparisonCell(),
    comparisonCell({
      value: String(contract.days_to_maturity),
      nearExpiry: isNearExpiry(contract) ? contract.days_to_maturity : null,
    }),
    comparisonCell({ value: trade.text, stale: trade.stale, spotLate: historySpotLag(row) }),
  );
  return tr;
}

// A separator for weekdays with no archived close between two rows, saying
// which were market holidays and which missed captures (see gapText).
function historyGapRow(days) {
  const tr = document.createElement("tr");
  tr.className = "history-gap";
  tr.dataset.state = "gap";
  tr.dataset.gapKind = gapKind(days);
  const cell = document.createElement("td");
  cell.colSpan = 6;
  const text = document.createElement("span");
  text.textContent = gapText(days);
  cell.append(text);
  tr.append(cell);
  return tr;
}

function setHistoryStatus(text) {
  if (elements.inspectorHistoryStatus.textContent !== text) {
    elements.inspectorHistoryStatus.textContent = text;
  }
}

// The selected contract on every archived close up to the day on screen,
// matched by its exact VİOP symbol in the market on screen, never by month or
// front month. Archived closes are fetched only after Load history is
// pressed, and each only once.
function renderInspectorHistory(contract) {
  const group = elements.inspectorHistoryGroup;
  const listed = historyDaysOnScreen();
  // The table's closes: every listed close except a newly listed one that
  // is still on its way.
  const days = listed.filter((day) =>
    historyEntry(day) || !state.historyArriving.has(day)
  );
  group.hidden = !contract || !listed.length;
  const loaded = !group.hidden && state.historyOpen && days.length > 0 &&
    days.every((day) => historyEntry(day));
  group.classList.toggle("is-loaded", loaded);
  elements.inspectorHistoryCoverage.hidden = !loaded;
  elements.inspectorHistoryScroll.hidden = !loaded;
  if (group.hidden || !loaded) {
    renderHistoryRetry([]);
    elements.inspectorHistoryHead.replaceChildren();
    elements.inspectorHistoryRows.replaceChildren();
    state.historyChart = null;
    renderHistoryChart();
  }
  if (group.hidden) return;

  const live = !state.renderedDate;
  const recounted = listed.filter((day) => historyEntry(day)?.snapshot?.published_market_date);
  const note =
    `${contract.symbol} on each archived close up to ${formatDay(referenceDate())}, ` +
    "newest first, matched by its exact VİOP symbol. Missing values are never filled in." +
    (recounted.length === 1
      ? ` Days left and yields on the close of ${formatDay(recounted[0])} are recounted ` +
        "from its session; it was published counted from the next day."
      : recounted.length
        ? ` Days left and yields on the closes of ${[...recounted].sort().map(formatDay).join(", ")} ` +
          "are recounted from their sessions; each was published counted from the next day."
        : "");
  elements.inspectorHistoryNote.textContent = note;
  elements.historyLoad.hidden = state.historyOpen;
  elements.historyLoad.textContent =
    `Load history · ${countText(listed.length, "archived close", "archived closes")}`;
  if (!state.historyOpen) {
    setHistoryStatus("");
    return;
  }
  const missing = listed.filter((day) => !historyEntry(day));
  if (missing.length) loadHistoryDays(missing);
  if (!loaded) {
    setHistoryStatus(
      `Loading ${countText(missing.length, "archived close", "archived closes")}…`,
    );
    return;
  }

  const rows = [];
  if (live) {
    rows.push({
      day: referenceDate(),
      live: true,
      onScreen: true,
      state: "listed",
      contract,
      market: state.data,
      generatedAt: state.snapshot.generated_at,
    });
  }
  days.forEach((day) => {
    const onScreen = day === state.renderedDate;
    const entry = historyEntry(day);
    if (entry.error) {
      rows.push({
        day, onScreen, archived: true, state: "error", reason: entry.error,
        retrying: state.historyPending.has(day),
      });
      return;
    }
    const market = entry.snapshot.markets?.[state.marketKey];
    const listed = market?.contracts.find((candidate) => candidate.symbol === contract.symbol);
    rows.push({
      day,
      onScreen,
      archived: true,
      state: !market ? "no-market" : listed ? "listed" : "not-listed",
      contract: listed,
      market,
      generatedAt: entry.snapshot.generated_at,
    });
  });

  const archived = rows.filter((row) => row.archived);
  const observed = archived.filter((row) => row.state === "listed" && hasNumber(row.contract.last));
  const failed = archived.filter((row) => row.state === "error");
  elements.inspectorHistoryCoverage.textContent =
    `Observed with a price on ${observed.length} of ` +
    `${countText(archived.length, "archived close", "archived closes")}, ` +
    `${formatDay(days.at(-1))} – ${formatDay(days[0])}.` +
    (failed.length ? ` ${countText(failed.length, "close", "closes")} could not be loaded.` : "");

  const settings = YIELD_PERIODS[state.yieldPeriod];
  elements.inspectorHistoryHead.replaceChildren(
    columnHeader("Close"),
    columnHeader("Last"),
    columnHeader("Premium"),
    columnHeader(`${settings.label} yield · ${settings.shortLabel}`),
    columnHeader("Days left"),
    columnHeader("Last trade"),
  );
  // A redraw, such as the one-minute refresh, keeps focus on the same link.
  const focused = elements.inspectorHistoryRows.contains(document.activeElement)
    ? document.activeElement.dataset.historyDay
    : null;
  const body = [];
  rows.forEach((row, index) => {
    const previous = rows[index - 1];
    if (previous) {
      const days = weekdayDatesBetween(row.day, previous.day);
      if (days.length) body.push(historyGapRow(days));
    }
    body.push(historyRow(row));
  });
  elements.inspectorHistoryRows.replaceChildren(...body);
  elements.inspectorHistoryNote.textContent = note + historySpotTimingNote(rows);
  if (focused) {
    elements.inspectorHistoryRows.querySelector(`a[data-history-day="${focused}"]`)?.focus();
  }
  state.historyChart = { symbol: contract.symbol, rows };
  renderHistoryChart();
  const retrying = failed.filter((row) => row.retrying);
  setHistoryStatus(
    retrying.length
      ? `Retrying ${countText(retrying.length, "close", "closes")}…`
      : `History loaded: ${countText(archived.length, "archived close", "archived closes")}.` +
        (failed.length
          ? ` ${countText(failed.length, "close", "closes")} could not be loaded.`
          : ""),
  );
  // Focus left on the status while loading, or on Retry once every close it
  // retried has loaded, moves on to the table.
  const retryFocused = document.activeElement === elements.historyRetry;
  renderHistoryRetry(failed);
  if (
    document.activeElement === elements.inspectorHistoryStatus ||
    (retryFocused && elements.historyRetry.hidden)
  ) {
    elements.inspectorHistoryScroll.focus();
  }
}

// The Retry button beside the coverage line: shown while any close on screen
// failed to load, naming how many, and unavailable while they are retried.
// It stays focusable then, so the keyboard keeps its place.
function renderHistoryRetry(failed) {
  const button = elements.historyRetry;
  button.hidden = !failed.length;
  button.dataset.days = failed.map((row) => row.day).join(" ");
  button.textContent = `Retry ${countText(failed.length, "close", "closes")}`;
  if (failed.some((row) => row.retrying)) button.setAttribute("aria-disabled", "true");
  else button.removeAttribute("aria-disabled");
}

// The History chart: the same rows as the History table, oldest first, with
// the selected contract's yield for the chart's period on each close that has
// one. The x axis is calendar time, so missing closes take up their space,
// and the line breaks at every close without a value and every run of
// weekdays without an archived close. Nothing is interpolated. Each point
// other than the day on screen is a link that opens its close, like the
// table's date links.
const SVG_NS = "http://www.w3.org/2000/svg";
const HISTORY_CHART_HEIGHT = 180;
const HISTORY_CHART_PADDING = { top: 30, right: 16, bottom: 38, left: 70 };
// Half the widest a point's click target reaches to each side.
const HISTORY_POINT_REACH = 20;
// The strip along the x axis that holds the gap bands and missing marks.
const HISTORY_STRIP = 12;

function svgNode(name, attributes = {}, text = null) {
  const node = document.createElementNS(SVG_NS, name);
  Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, String(value)));
  if (text !== null) node.textContent = text;
  return node;
}

// A History row as the chart plots it: its yield for the chart's period and
// last trade, or the table's own text for why it has no value.
function historyChartPoint(row) {
  if (row.state === "error") return { ...row, value: null, reason: historyErrorText(row) };
  if (row.state === "no-market") return { ...row, value: null, reason: `No ${state.data.pair} data in this close.` };
  if (row.state === "not-listed") return { ...row, value: null, reason: "Not listed on this close." };
  if (!hasNumber(row.contract.last)) return { ...row, value: null, reason: "Listed, no price." };
  const value = yieldValue(row.contract, state.yieldPeriod, row.market.spot?.last);
  if (!hasNumber(value)) return { ...row, value: null, reason: "Listed, no yield on this close." };
  const trade = lastTrades(row.market.contracts, row.generatedAt).get(row.contract);
  return { ...row, value, trade, spotLag: historySpotLag(row) };
}

// A point's accessible name: its date, yield and last trade, as the table
// row shows them.
function historyPointName(point) {
  const settings = YIELD_PERIODS[state.yieldPeriod];
  const tag = point.onScreen ? `, ${point.live ? "Live" : "On screen"}` : "";
  const trade = point.trade.time ? `last trade ${point.trade.text}` : "no last trade time";
  return `${formatDay(point.day)}${tag}: ${formatYield(point.value)} ` +
    `${settings.label.toLowerCase()} yield (${settings.shortLabel}), ${trade}` +
    (point.trade.stale ? ", stale" : "") +
    (point.nearExpiry
      ? `, near expiry with ${countText(point.contract.days_to_maturity, "day", "days")} left`
      : "") +
    (point.spotLag
      ? `, spot taken ${formatMinutes(point.spotLag.minutes)} after the futures' last trade`
      : "") +
    (point.offScale
      ? `, off the scale, drawn at its ${point.offScale === "above" ? "top" : "bottom"} edge`
      : "");
}

// A key entry: a small drawing and its text.
function historyKeyItem(swatch, text) {
  const item = document.createElement("span");
  item.className = "history-key-item";
  const icon = svgNode("svg", { width: 16, height: 14, viewBox: "0 0 16 14", "aria-hidden": "true" });
  icon.append(...swatch);
  item.append(icon, text);
  return item;
}

function renderHistoryChart() {
  const figure = elements.historyChart;
  const svg = elements.historyChartSvg;
  const chart = state.historyChart;
  figure.hidden = !chart;
  if (!chart) {
    svg.replaceChildren();
    elements.historyChartKey.replaceChildren();
    return;
  }
  const settings = YIELD_PERIODS[state.yieldPeriod];
  const rows = [...chart.rows].reverse().map(historyChartPoint);
  const plotted = rows.filter((row) => row.value !== null);
  const pad = HISTORY_CHART_PADDING;
  const width = Math.max(240, Math.round(figure.clientWidth || 600));
  const height = HISTORY_CHART_HEIGHT;
  const left = pad.left;
  const right = width - pad.right;
  const top = pad.top;
  const bottom = height - pad.bottom;

  const first = rows[0].day;
  const span = daysUntil(first, rows.at(-1).day);
  // Dates sit 10px inside the axes, so the marks at either end stay clear of them.
  const x = (day) => span
    ? left + 10 + (daysUntil(first, day) / span) * (right - left - 20)
    : (left + right) / 2;
  // Closes where the contract was near expiry don't set the scale while
  // another close has a value.
  const settled = plotted.filter((row) => !isNearExpiry(row.contract));
  const values = (settled.length ? settled : plotted).map((row) => row.value);
  let low = values.length ? Math.min(...values) : 0;
  let high = values.length ? Math.max(...values) : 1;
  if (low === high) {
    const margin = Math.abs(low) * 0.1 || 1;
    low -= margin;
    high += margin;
  }
  // Points stay clear of the plot's top and of the strip along its bottom.
  const lowest = bottom - HISTORY_STRIP - 10;
  const y = (value) => lowest - ((value - low) / (high - low)) * (lowest - top - 8);
  // A value off the scale is drawn at the scale's edge and marked with an arrow.
  plotted.forEach((row) => {
    const py = y(row.value);
    row.nearExpiry = isNearExpiry(row.contract);
    row.offScale = py < top + 8 ? "above" : py > lowest ? "below" : null;
    row.y = Math.min(Math.max(py, top + 8), lowest);
  });

  elements.historyChartCaption.textContent =
    `${chart.symbol} · ${settings.label} yield · ${settings.shortLabel} on each close, ` +
    "oldest to newest. Each point opens its close; the table below lists every value.";
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("width", "100%");
  svg.setAttribute("height", String(height));

  // A redraw, such as a resize or the one-minute refresh, keeps focus on the
  // same point.
  const focused = svg.contains(document.activeElement)
    ? document.activeElement.closest("a[data-history-day]")?.dataset.historyDay
    : null;

  const defs = svgNode("defs");
  const hatch = svgNode("pattern", {
    id: "history-gap-hatch", width: 6, height: 6,
    patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)",
  });
  hatch.append(svgNode("line", { x1: 0, y1: 0, x2: 0, y2: 6, class: "history-gap-line" }));
  defs.append(hatch);

  // Axes, and the yield's range and dates at their ends.
  const axes = svgNode("g", { class: "history-axes", "aria-hidden": "true" });
  axes.append(
    svgNode("line", { x1: left, y1: top, x2: left, y2: bottom }),
    svgNode("line", { x1: left, y1: bottom, x2: right, y2: bottom }),
  );
  if (values.length) {
    const ticks = [...new Set([Math.max(...values), Math.min(...values)])];
    ticks.forEach((value) => {
      axes.append(
        svgNode("line", { x1: left - 4, y1: y(value), x2: left, y2: y(value) }),
        svgNode("text", { x: left - 7, y: y(value), class: "history-tick-y" }, formatYield(value)),
      );
    });
  } else {
    axes.append(svgNode("text", {
      x: (left + right) / 2, y: (top + bottom) / 2, class: "history-empty",
    }, `No close with a ${settings.label.toLowerCase()} yield to plot.`));
  }
  axes.append(svgNode("text", { x: left, y: height - 8, class: "history-tick-x is-first" }, formatDay(first)));
  if (span) {
    axes.append(svgNode("text", {
      x: right, y: height - 8, class: "history-tick-x is-last",
    }, formatDay(rows.at(-1).day)));
  }

  // Weekdays without an archived close: a hatched band along the axis
  // between the two closes either side of them.
  const gaps = svgNode("g", { class: "history-gaps", "aria-hidden": "true" });
  // Runs of closes the line joins: consecutive, each with a value.
  const segments = [];
  let segment = [];
  rows.forEach((row, index) => {
    const previous = rows[index - 1];
    const gapDays = previous ? weekdayDatesBetween(previous.day, row.day) : [];
    const weekdays = gapDays.length;
    if (weekdays) {
      const band = svgNode("rect", {
        x: x(previous.day), y: bottom - HISTORY_STRIP,
        width: Math.max(1, x(row.day) - x(previous.day)), height: HISTORY_STRIP,
        fill: "url(#history-gap-hatch)", class: "history-gap", "data-gap": weekdays,
        "data-gap-kind": gapKind(gapDays),
      });
      band.append(svgNode("title", {}, gapText(gapDays)));
      gaps.append(band);
    }
    if (row.value === null || weekdays) {
      if (segment.length) segments.push(segment);
      segment = [];
    }
    if (row.value !== null) segment.push(row);
  });
  if (segment.length) segments.push(segment);

  const lines = svgNode("g", { class: "history-lines", "aria-hidden": "true" });
  segments.filter((run) => run.length > 1).forEach((run) => {
    lines.append(svgNode("polyline", {
      points: run.map((row) => `${x(row.day)},${row.y}`).join(" "),
      "data-days": run.map((row) => row.day).join(" "),
    }));
  });

  // Closes without a value: a cross on the axis, with the table's wording.
  const marks = svgNode("g", { class: "history-marks", "aria-hidden": "true" });
  rows.filter((row) => row.value === null).forEach((row) => {
    const mark = svgNode("g", {
      class: "history-missing-mark", "data-history-day": row.day, "data-state": row.state,
      transform: `translate(${x(row.day)} ${bottom - HISTORY_STRIP / 2})`,
    });
    mark.append(
      svgNode("path", { d: "M -4 -4 L 4 4 M -4 4 L 4 -4" }),
      svgNode("title", {}, `${formatDay(row.day)}: ${row.reason}`),
    );
    marks.append(mark);
  });

  // The points. Each reaches halfway to its neighbours, at most
  // HISTORY_POINT_REACH, so a tap lands on the nearest one.
  const points = svgNode("g", { class: "history-points" });
  plotted.forEach((row, index) => {
    const px = x(row.day);
    const py = row.y;
    const before = index ? (px - x(plotted[index - 1].day)) / 2 : HISTORY_POINT_REACH;
    const after = index < plotted.length - 1 ? (x(plotted[index + 1].day) - px) / 2 : HISTORY_POINT_REACH;
    const reach = [Math.min(before, HISTORY_POINT_REACH), Math.min(after, HISTORY_POINT_REACH)];
    const stale = row.trade.stale;
    // Near expiry is a triangle, whatever else the point is.
    const marker = row.nearExpiry
      ? svgNode("path", { d: `M ${px} ${py - 6.5} L ${px + 6.5} ${py + 5} L ${px - 6.5} ${py + 5} Z` })
      : row.live
        ? svgNode("rect", { x: px - 4.5, y: py - 4.5, width: 9, height: 9 })
        : svgNode("circle", { cx: px, cy: py, r: stale ? 5.5 : 4.5 });
    marker.setAttribute(
      "class",
      `history-marker${stale ? " is-stale" : ""}${row.nearExpiry ? " is-near-expiry" : ""}`,
    );
    const node = row.onScreen
      ? svgNode("g", { role: "img", class: "history-point is-on-screen" })
      : svgNode("a", { href: historyDayHref(row.day), class: "history-point" });
    node.setAttribute("aria-label", historyPointName(row));
    node.dataset.historyDay = row.day;
    node.dataset.value = String(row.value);
    if (stale) node.dataset.stale = "";
    if (row.nearExpiry) node.dataset.nearExpiry = String(row.contract.days_to_maturity);
    if (row.spotLag) node.dataset.spotLate = String(row.spotLag.minutes);
    if (row.offScale) node.dataset.offScale = row.offScale;
    node.append(svgNode("rect", {
      class: "history-hit", x: px - reach[0], y: top,
      width: Math.max(reach[0] + reach[1], 1), height: bottom - HISTORY_STRIP - top,
    }));
    if (row.onScreen) {
      node.append(
        svgNode("circle", { class: "history-halo", cx: px, cy: py, r: 10 }),
        svgNode("text", {
          class: "history-on-screen-label", x: Math.min(px + 6, right), y: Math.max(py - 14, 11),
          "aria-hidden": "true",
        }, row.live ? "Live" : "On screen"),
      );
    } else {
      node.append(svgNode("circle", { class: "history-ring", cx: px, cy: py, r: 10 }));
    }
    // A spot taken more than a bar after the futures' last trade: a dashed
    // ring around whatever marker the point has.
    if (row.spotLag) {
      node.append(svgNode("circle", { class: "history-spot-late", cx: px, cy: py, r: 9.5 }));
    }
    node.append(marker);
    if (row.offScale) {
      const way = row.offScale === "above" ? -1 : 1;
      node.append(svgNode("path", {
        class: "history-off-scale",
        d: `M ${px} ${py + way * 17} L ${px + 4.5} ${py + way * 10} L ${px - 4.5} ${py + way * 10} Z`,
      }));
    }
    points.append(node);
  });

  svg.replaceChildren(defs, gaps, axes, lines, marks, points);
  if (focused) svg.querySelector(`a[data-history-day="${focused}"]`)?.focus();

  // The key: always the day on screen, and each other kind of mark drawn.
  const live = !state.renderedDate;
  const items = [
    historyKeyItem(
      [
        svgNode("circle", { class: "history-halo", cx: 8, cy: 7, r: 6 }),
        live
          ? svgNode("rect", { class: "history-marker", x: 5, y: 4, width: 6, height: 6 })
          : svgNode("circle", { class: "history-marker", cx: 8, cy: 7, r: 3 }),
      ],
      live ? "Live: the snapshot on screen" : "On screen: the close you are viewing",
    ),
  ];
  if (plotted.some((row) => row.trade.stale)) {
    items.push(historyKeyItem(
      [svgNode("circle", { class: "history-marker is-stale", cx: 8, cy: 7, r: 4.5 })],
      "Hollow: last traded before that close’s latest quote day",
    ));
  }
  if (plotted.some((row) => row.nearExpiry)) {
    items.push(historyKeyItem(
      [svgNode("path", { class: "history-marker is-near-expiry", d: "M 8 1.5 L 14 12 L 2 12 Z" })],
      `Triangle: fewer than ${NEAR_EXPIRY_DAYS} days left; ${NEAR_EXPIRY_NOISE}` +
        (settled.length ? ", so it sets no scale" : ""),
    ));
  }
  if (plotted.some((row) => row.spotLag)) {
    items.push(historyKeyItem(
      [
        svgNode("circle", { class: "history-spot-late", cx: 8, cy: 7, r: 6 }),
        svgNode("circle", { class: "history-marker", cx: 8, cy: 7, r: 2.5 }),
      ],
      "Dashed ring: spot taken more than 15 min after the futures’ last trade",
    ));
  }
  if (plotted.some((row) => row.offScale)) {
    items.push(historyKeyItem(
      [svgNode("path", { class: "history-off-scale", d: "M 8 1 L 13 9 L 3 9 Z" })],
      "Arrow: off the scale, drawn at its edge",
    ));
  }
  if (rows.some((row) => row.value === null)) {
    items.push(historyKeyItem(
      [svgNode("path", { class: "history-missing-mark", d: "M 4 3 L 12 11 M 4 11 L 12 3" })],
      "No yield on that close; the table says why",
    ));
  }
  if (gaps.childElementCount) {
    items.push(historyKeyItem(
      [svgNode("rect", { x: 1, y: 1, width: 14, height: 12, fill: "url(#history-gap-hatch)", class: "history-key-gap" })],
      "Weekdays with no archived close",
    ));
  }
  const note = document.createElement("span");
  note.className = "history-key-note";
  note.textContent = "The line breaks at each of these; nothing is interpolated.";
  items.push(note);
  elements.historyChartKey.replaceChildren(...items);
}

// The contract board as a CSV file: one row per contract of the day on
// screen, in board order, with the values the board, the carry table and the
// inspector show, unformatted. Nothing missing is filled in: an empty value
// gets its reason in the row's missing column. The README's "Downloading the
// board as CSV" lists every column.

// Text a spreadsheet could run as a formula starts with one of these.
const CSV_FORMULA_START = /^[=+\-@\t\r\n]/;

// One RFC 4180 field. A number is written in full precision and a missing
// one as an empty field; text a spreadsheet could read as a formula gets a
// leading ', and text with a comma, quote or line break is quoted.
function csvField(value) {
  if (value === null || value === undefined) return "";
  if (typeof value === "number") return hasNumber(value) ? String(value) : "";
  if (typeof value === "boolean") return String(value);
  let text = String(value);
  if (CSV_FORMULA_START.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

// The day the board's values describe: the close on screen, or the live
// snapshot's market date after any roll forward.
function boardDay() {
  return state.renderedDate ?? state.adjustedDay ?? state.snapshot.market_date;
}

// A snapshot time string, kept as given, or null if it doesn't parse.
function isoTime(value) {
  return typeof value === "string" && !Number.isNaN(Date.parse(value)) ? value : null;
}

// Why a contract has no yield, in the dashboard's words, as noYieldReason().
function csvYieldGap(contract, spot) {
  if (!hasNumber(contract.last)) return "no yield: no last price";
  if (!hasNumber(spot) || spot <= 0) return "no yield: no spot reference";
  if (contract.days_to_maturity <= 0) return "matures today: no yield";
  return "no yield: no daily factor";
}

// The values each day's side of a row compares, with why each can be missing.
// A side is one contract with its market's spot and its last trade.
const CSV_SIDE_FIELDS = [
  { field: "last", value: (side) => side.contract.last, gap: () => "no last price" },
  { field: "bid", value: (side) => side.contract.bid, gap: () => "no bid" },
  { field: "ask", value: (side) => side.contract.ask, gap: () => "no ask" },
  {
    field: "last_trade_at",
    value: (side) => side.trade.time ? isoTime(side.contract.updated_at) : null,
    gap: () => "no last trade time",
  },
  { field: "stale", value: (side) => side.trade.stale },
  { field: "spot", value: (side) => side.spot, gap: () => "no spot reference" },
  {
    field: "premium_percent",
    value: (side) => side.contract.premium_percent,
    gap: (side) => hasNumber(side.contract.last)
      ? "no premium in this snapshot"
      : "no premium: no last price",
  },
  { field: "days_left", value: (side) => side.contract.days_to_maturity },
  ...Object.entries(YIELD_PERIODS).map(([period, settings]) => ({
    field: `yield_${settings.shortLabel.toLowerCase()}_percent`,
    period,
    value: (side) => yieldValue(side.contract, period, side.spot),
    gap: (side) => csvYieldGap(side.contract, side.spot),
  })),
];

// A side field, with a plain "no <field>" reason if it has none of its own.
function sideField(field) {
  const entry = CSV_SIDE_FIELDS.find((candidate) => candidate.field === field);
  return { gap: () => `no ${field}`, ...entry };
}

// The board's columns for the day on screen: each a name, the row's value and
// why that value is missing when it is. Carry columns come only with a carry
// table, comparison columns only with a loaded comparison.
function boardCsvColumns(data, { carry, compareDate, compareMarket }) {
  const side = (field) => {
    const { value, gap } = sideField(field);
    return { name: field, value: (row) => value(row.now), gap: (row) => gap(row.now) };
  };
  const spotAlignmentField = (field) => {
    if (!spotAlignment(data.spot)) return null;
    if (field === "aligned_to") return isoTime(data.spot.aligned_to);
    return field === "last" ? data.spot.latest.last : isoTime(data.spot.latest.updated_at);
  };
  const columns = [
    { name: "market", value: () => data.key },
    { name: "view", value: () => state.renderedDate ? "close" : "live" },
    { name: "market_date", value: () => boardDay() },
    { name: "snapshot_generated_at", value: () => state.snapshot.generated_at },
    {
      name: "days_rolled_forward_from",
      value: () => state.adjustedDay ? state.snapshot.market_date : null,
      context: true,
    },
    {
      name: "published_market_date",
      value: () => state.snapshot.published_market_date ?? null,
      context: true,
    },
    side("spot"),
    { name: "spot_unit", value: () => data.spot_unit },
    { name: "spot_time", value: () => isoTime(data.spot.updated_at), gap: () => "no spot time" },
    // Set only when the contract was priced against the spot bar of its own
    // last trade; the spot column is then that bar's close.
    {
      name: "contract_spot_time",
      value: (row) => isoTime(ownSpot(row.now.contract)?.updated_at),
      context: true,
    },
    // Set only when the spot was matched to the futures' last trade.
    { name: "spot_aligned_to", value: () => spotAlignmentField("aligned_to"), context: true },
    // Set only when the spot was taken more than 15 minutes after the futures'
    // last trade and not matched to it.
    {
      name: "spot_after_futures_minutes",
      value: () => spotLag(data)?.minutes ?? null,
      context: true,
    },
    { name: "latest_spot", value: () => spotAlignmentField("last"), context: true },
    { name: "latest_spot_time", value: () => spotAlignmentField("updated_at"), context: true },
    { name: "spot_source", value: () => data.spot.source, gap: () => "no spot source" },
    { name: "maturity_month", value: (row) => maturityKey(row.now.contract) },
    { name: "label", value: (row) => row.now.contract.label, gap: () => "no label" },
    { name: "symbol", value: (row) => row.now.contract.symbol, gap: () => "no symbol" },
    { name: "code", value: (row) => row.now.contract.code, gap: () => "no code" },
    { name: "maturity_date", value: (row) => row.now.contract.maturity_date },
    side("days_left"),
    side("last"),
    {
      name: "change_percent",
      value: (row) => row.now.contract.change_percent,
      gap: () => "no change",
    },
    side("bid"),
    side("ask"),
    { name: "volume", value: (row) => row.now.contract.volume, gap: () => "no volume" },
    side("last_trade_at"),
    side("stale"),
    side("premium_percent"),
    ...Object.values(YIELD_PERIODS).map((settings) =>
      side(`yield_${settings.shortLabel.toLowerCase()}_percent`)
    ),
  ];

  if (carry) {
    // The spot trend the projection used, as published: with these,
    // expected_spot_at_maturity = trend_end_spot × trend_daily_factor ^ days_left.
    const trend = data.spot_trend;
    const trendColumn = (name, field) => ({
      name,
      value: () => trend?.[field] ?? null,
      gap: () => trend ? `no ${name}` : "no projection: no spot history",
    });
    columns.push(
      trendColumn("trend_lookback_days", "lookback_days"),
      trendColumn("trend_start_date", "start_date"),
      trendColumn("trend_start_spot", "start_spot"),
      trendColumn("trend_end_spot", "end_spot"),
      trendColumn("trend_daily_factor", "daily_factor"),
      {
        name: "expected_spot_at_maturity",
        value: (row) => row.now.contract.expected_spot_at_maturity,
        gap: () => data.spot_trend
          ? "no projection"
          : "no projection: no spot history",
      },
      {
        name: "expected_short_profit_try",
        value: (row) => row.now.contract.expected_short_profit_try,
        gap: (row) => hasNumber(row.now.contract.bid)
          ? "no profit: no expected spot"
          : "no profit: no bid",
      },
    );
  }

  if (compareDate) {
    // A maturity the compared close doesn't list leaves every comparison and
    // change cell of its row empty.
    const absent = compareMarket
      ? `not listed on ${compareDate}`
      : `no ${data.pair} data on ${compareDate}`;
    const then = (field) => {
      const { value, gap } = sideField(field);
      return {
        name: `compare_${field}`,
        value: (row) => row.then ? value(row.then) : null,
        gap: (row) => row.then ? `on ${compareDate}: ${gap(row.then)}` : absent,
      };
    };
    // A change is the day on screen minus the compared close.
    const change = (name, field) => {
      const { value, gap } = sideField(field);
      return {
        name,
        value: (row) => row.then ? difference(value(row.now), value(row.then)) : null,
        gap: (row) => {
          if (!row.then) return absent;
          return hasNumber(value(row.now)) ? `on ${compareDate}: ${gap(row.then)}` : gap(row.now);
        },
      };
    };
    const periodNames = Object.values(YIELD_PERIODS)
      .map((settings) => settings.shortLabel.toLowerCase());
    columns.push(
      { name: "compare_market_date", value: (row) => row.then ? compareDate : null, gap: () => absent },
      ...["last", "bid", "ask", "last_trade_at", "stale", "spot", "premium_percent", "days_left"]
        .map(then),
      ...periodNames.map((name) => then(`yield_${name}_percent`)),
      change("delta_price", "last"),
      change("delta_spot", "spot"),
      change("delta_premium_pp", "premium_percent"),
      change("delta_days_left", "days_left"),
      ...periodNames.map((name) => change(`delta_yield_${name}_pp`, `yield_${name}_percent`)),
    );
  }
  return columns;
}

// The CSV text and file name for the board on screen.
function boardCsv() {
  const data = state.data;
  const compareDate = state.compareSnapshot && state.compareDate ? state.compareDate : null;
  const compareMarket = compareDate ? comparisonMarket() : null;
  const columns = boardCsvColumns(data, {
    carry: hasNumber(data.contract_size),
    compareDate,
    compareMarket,
  });
  const trades = lastTrades(data.contracts, state.snapshot.generated_at);
  const compareTrades = compareMarket
    ? lastTrades(compareMarket.contracts, state.compareSnapshot.generated_at)
    : null;

  const lines = [[...columns.map((column) => column.name), "missing"]];
  data.contracts.forEach((contract) => {
    const compared = compareMarket?.contracts.find((candidate) =>
      maturityKey(candidate) === maturityKey(contract)
    );
    const row = {
      now: { contract, spot: contractSpot(contract, data), trade: trades.get(contract) },
      then: compared
        ? {
          contract: compared,
          spot: contractSpot(compared, compareMarket),
          trade: compareTrades.get(compared),
        }
        : null,
    };
    const values = columns.map((column) => {
      const value = column.value(row);
      return typeof value === "number" && !hasNumber(value) ? null : value ?? null;
    });
    const gaps = new Set();
    columns.forEach((column, index) => {
      const value = values[index];
      if (!column.context && (value === null || value === "")) {
        gaps.add(column.gap ? column.gap(row) : `no ${column.name}`);
      }
    });
    lines.push([...values, [...gaps].join("; ")]);
  });

  const market = String(data.key).replace(/[^A-Za-z0-9]/g, "");
  return {
    name: `vade-${market}-${boardDay()}${compareDate ? `-vs-${compareDate}` : ""}.csv`,
    text: lines.map((fields) => fields.map(csvField).join(",")).join("\r\n") + "\r\n",
  };
}

// Save the board as a UTF-8 CSV with a byte-order mark, so spreadsheets read
// İ and ş correctly. It is built in the page; nothing is fetched.
function downloadBoardCsv() {
  if (!state.data || !state.snapshot) return;
  const { name, text } = boardCsv();
  const url = URL.createObjectURL(new Blob(["﻿", text], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.hidden = true;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

// The print-only header: what the page shows, as the CSV's context columns
// do, so a printout explains itself. Snapshot strings go in as text.
function renderPrintHeader() {
  const data = state.data;
  const snapshot = state.snapshot;
  elements.printPair.textContent = data?.pair ?? "—";
  elements.printMarket.textContent = data
    ? `${data.pair} · spot in ${data.spot_unit} · curve in ${data.curve_unit}`
    : "—";

  if (!snapshot) {
    elements.printView.textContent = "No market data loaded.";
  } else if (state.renderedDate) {
    elements.printView.textContent = `Archived close of ${formatDay(state.renderedDate)}`;
  } else {
    const taken = new Date(snapshot.generated_at);
    const time = Number.isNaN(taken.getTime()) ? "at an unknown time" : `${stampFormat.format(taken)} TRT`;
    elements.printView.textContent =
      `Live snapshot taken ${time} (Europe/Istanbul). Live values change on every refresh.`;
  }

  const compared = Boolean(state.compareSnapshot && state.compareDate);
  elements.printCompareRow.hidden = !compared;
  elements.printCompare.textContent = compared
    ? `Close of ${formatDay(state.compareDate)}` +
      (state.compareSnapshot && data && !comparisonMarket() ? ` · no ${data.pair} data` : "")
    : "";

  const contract = selectedContract();
  elements.printMaturityRow.hidden = !contract;
  elements.printMaturity.textContent = contract ? `${contract.label} · ${contract.code}` : "";

  const period = YIELD_PERIODS[state.yieldPeriod];
  elements.printPeriod.textContent = `${period.label} · ${period.shortLabel}`;

  const note = snapshot ? daysNoteText(snapshot) : "";
  elements.printNoteRow.hidden = !note;
  elements.printNote.textContent = note;

  elements.printUrl.textContent = window.location.href;
  elements.printTime.textContent = `${stampFormat.format(new Date())} TRT`;
}

function setSelection(key) {
  if (key === state.selectedKey) return;
  updateSelection(key);
  renderSelection();
  renderCharts();
}

// Selecting the selected maturity again clears it. Only a maturity listed on
// the day on screen can be selected.
function toggleSelection(key) {
  if (key === state.selectedKey) {
    setSelection(null);
  } else if (state.data?.contracts.some((contract) => maturityKey(contract) === key)) {
    setSelection(key);
  }
}

// Blank a chart that has nothing to plot, so the previous view's curve doesn't
// linger, and say why inside its frame. The canvas label carries the same
// words for screen readers, so the visible message is hidden from them.
function clearChart(canvas, label, { empty, key, message }) {
  const context = canvas.getContext("2d");
  // The last render left the context scaled by the pixel ratio.
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, canvas.width, canvas.height);
  canvas.setAttribute("aria-label", `${label} ${message}`);
  empty.textContent = message;
  empty.hidden = false;
  key.hidden = true;
}

// The plotted contracts of the day on screen that are stale, by the board's
// lastTrades() rule. Comparison points are never in it.
function staleContracts(contracts) {
  const trades = lastTrades(state.data.contracts, state.snapshot.generated_at);
  return new Set(contracts.filter((contract) => trades.get(contract)?.stale));
}

function staleCountText(staleCount, total) {
  return `${staleCount} of ${total} ${total === 1 ? "maturity" : "maturities"} ` +
    "last traded before the latest quote day.";
}

// The plotted contracts of the day on screen whose quote carried no usable
// last-trade time, by the same rule: no time, or the old generated_at
// stand-in. They are never stale. Comparison points are never in it.
function timeUnknownContracts(contracts) {
  const trades = lastTrades(state.data.contracts, state.snapshot.generated_at);
  return new Set(contracts.filter((contract) => {
    const trade = trades.get(contract);
    return Boolean(trade) && !trade.time;
  }));
}

function timeUnknownCountText(count, total) {
  const one = count === 1;
  return `${count} of ${total} ${total === 1 ? "maturity" : "maturities"} ` +
    `${one ? "has" : "have"} no last-trade time; ` +
    `${one ? "its price" : "their prices"} may be from an earlier day.`;
}

// What the key says about near-expiry points: how many, and, unless every
// point is near expiry, that they are left out of the scale and summaries.
function nearCountText(nearCount, allNear) {
  return allNear
    ? `every maturity plotted has fewer than ${NEAR_EXPIRY_DAYS} days left; ` +
      `${NEAR_EXPIRY_NOISE}.`
    : `${nearCount} with fewer than ${NEAR_EXPIRY_DAYS} days left, drawn as ` +
      `${nearCount === 1 ? "a triangle" : "triangles"}; ${NEAR_EXPIRY_NOISE}, so ` +
      `${nearCount === 1 ? "it sets" : "they set"} neither the scale, the highest ` +
      "yield nor the average. An arrow marks a value off the scale.";
}

// The key under a chart, shown only when the day on screen plots a stale,
// a time-unknown or a near-expiry point.
function renderChartKey(
  key, staleCount, total, { near = 0, allNear = false, timeUnknown = 0 } = {},
) {
  key.hidden = !staleCount && !near && !timeUnknown;
  if (key.hidden) return;
  const entries = [];
  if (staleCount) {
    const swatch = document.createElement("span");
    swatch.className = "stale-swatch";
    swatch.setAttribute("aria-hidden", "true");
    const name = document.createElement("strong");
    name.textContent = "Stale:";
    entries.push(swatch, name, ` ${staleCountText(staleCount, total)}`);
  }
  if (timeUnknown) {
    const entry = document.createElement("span");
    entry.className = "chart-key-entry";
    entry.dataset.keyEntry = "time-unknown";
    // Drawn like the canvas's hollow, dashed point with a cross.
    const swatch = svgNode("svg", {
      class: "unknown-swatch", width: 14, height: 14, viewBox: "0 0 14 14", "aria-hidden": "true",
    });
    swatch.append(
      svgNode("circle", { cx: 7, cy: 7, r: 5.5, "stroke-dasharray": "3.5 2" }),
      svgNode("path", { d: "M 4.8 4.8 L 9.2 9.2 M 9.2 4.8 L 4.8 9.2" }),
    );
    const name = document.createElement("strong");
    name.textContent = "Time unknown:";
    entry.append(swatch, name, ` ${timeUnknownCountText(timeUnknown, total)}`);
    if (entries.length) entries.push(" ");
    entries.push(entry);
  }
  if (near) {
    const entry = document.createElement("span");
    entry.className = "chart-key-entry";
    entry.dataset.keyEntry = "near-expiry";
    // Drawn like the canvas's hollow triangle.
    const swatch = svgNode("svg", {
      class: "expiry-swatch", width: 14, height: 12, viewBox: "0 0 14 12", "aria-hidden": "true",
    });
    swatch.append(svgNode("path", { d: "M 7 1.5 L 12.5 10.5 L 1.5 10.5 Z" }));
    const name = document.createElement("strong");
    name.textContent = "Near expiry:";
    entry.append(swatch, name, ` ${nearCountText(near, allNear)}`);
    if (entries.length) entries.push(" ");
    entries.push(entry);
  }
  key.replaceChildren(...entries);
}

// The outline dash of a stale (dotted) or time-unknown (dashed) marker.
const STALE_DASH = [2.5, 2.5];
const TIME_UNKNOWN_DASH = [4, 2.5];

// The small solid cross inside a time-unknown marker.
function drawUnknownCross(context, x, y, size) {
  context.save();
  context.beginPath();
  context.moveTo(x - size, y - size);
  context.lineTo(x + size, y + size);
  context.moveTo(x + size, y - size);
  context.lineTo(x - size, y + size);
  context.strokeStyle = "#000000";
  context.lineWidth = 1.5;
  context.stroke();
  context.restore();
}

// A round point marker. A stale one is hollow with a dotted outline and at
// least 5.5px across, so it differs in more than colour; the line still
// passes through it. A point without a trade time is just as large and
// hollow, with a dashed outline and a cross inside: its price may be from
// an earlier day.
function drawPointMarker(
  context, { x, y }, { radius, filled, lineWidth = 2, stale = false, timeUnknown = false },
) {
  const hollow = stale || timeUnknown;
  const size = hollow ? Math.max(radius, 5.5) : radius;
  context.save();
  context.beginPath();
  context.arc(x, y, size, 0, Math.PI * 2);
  context.fillStyle = filled && !hollow ? "#000000" : "#ffffff";
  context.fill();
  context.strokeStyle = "#000000";
  context.lineWidth = lineWidth;
  if (stale) context.setLineDash(STALE_DASH);
  else if (timeUnknown) context.setLineDash(TIME_UNKNOWN_DASH);
  context.stroke();
  context.restore();
  if (timeUnknown) drawUnknownCross(context, x, y, size * 0.5);
}

// A near-expiry point: an upward triangle, so it differs from the round
// markers in shape, not only in colour. Filled, stale and time unknown follow
// the round marker's rules, so a time-unknown one keeps its triangle and
// gains the dashed outline and cross.
function drawNearExpiryMarker(
  context, { x, y }, { radius, filled, lineWidth = 2, stale = false, timeUnknown = false },
) {
  const hollow = stale || timeUnknown;
  const size = Math.max(radius, 5) + 1.5;
  context.save();
  context.beginPath();
  context.moveTo(x, y - size);
  context.lineTo(x + size, y + size * 0.8);
  context.lineTo(x - size, y + size * 0.8);
  context.closePath();
  context.fillStyle = filled && !hollow ? "#000000" : "#ffffff";
  context.fill();
  context.strokeStyle = "#000000";
  context.lineWidth = lineWidth;
  if (stale) context.setLineDash(STALE_DASH);
  else if (timeUnknown) context.setLineDash(TIME_UNKNOWN_DASH);
  context.stroke();
  context.restore();
  if (timeUnknown) drawUnknownCross(context, x, y + size * 0.2, size * 0.35);
}

// A point drawn at the plot's edge because its value is off the scale: a
// solid arrow just outside the edge, pointing the way the value lies.
function drawOffScaleArrow(context, { x, y, offScale }, color) {
  if (!offScale) return;
  const way = offScale === "above" ? -1 : 1;
  context.save();
  context.beginPath();
  context.moveTo(x, y + way * 18);
  context.lineTo(x + 5, y + way * 10);
  context.lineTo(x - 5, y + way * 10);
  context.closePath();
  context.fillStyle = color;
  context.fill();
  context.restore();
}

function tracePath(context, points) {
  context.beginPath();
  points.forEach(({ x, y }, index) => {
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  });
}

// The comparison is a dashed line with hollow square markers, so it differs
// from the current curve's solid line and round markers in more than colour.
function drawComparison(context, points) {
  if (!points.length) return;
  context.save();
  context.strokeStyle = COMPARE_COLOR;
  context.lineWidth = 2;
  context.setLineDash([7, 4]);
  tracePath(context, points);
  context.stroke();
  context.setLineDash([]);
  points.forEach(({ x, y }) => {
    context.fillStyle = "#ffffff";
    context.fillRect(x - 4, y - 4, 8, 8);
    context.strokeRect(x - 4, y - 4, 8, 8);
  });
  context.restore();
}

// The selected maturity: a solid guide behind the curve and an outlined
// diamond over its point, so it differs from the keyboard ring, the round
// markers and the yield peak's dashed guide and circle in more than colour.
function drawSelectionGuide(context, point, top, bottom) {
  if (!point) return;
  context.save();
  context.strokeStyle = "#000000";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(point.x, top);
  context.lineTo(point.x, bottom);
  context.stroke();
  context.restore();
}

function drawSelectionMarker(context, point) {
  if (!point) return;
  const size = 13;
  context.save();
  context.beginPath();
  context.moveTo(point.x, point.y - size);
  context.lineTo(point.x + size, point.y);
  context.lineTo(point.x, point.y + size);
  context.lineTo(point.x - size, point.y);
  context.closePath();
  context.strokeStyle = "#ffffff";
  context.lineWidth = 6;
  context.stroke();
  context.strokeStyle = "#000000";
  context.lineWidth = 2.5;
  context.stroke();
  context.restore();
}

function drawAxisLabels(context, slots, xAt, width, height) {
  const labelEvery = width < 620 ? Math.ceil(slots.length / 4) : Math.ceil(slots.length / 8);
  const lastX = xAt(slots.length - 1);
  context.font = '11px Helvetica, Arial, sans-serif';
  slots.forEach((slot, index) => {
    const x = xAt(index);
    if (index === slots.length - 1 || (index % labelEvery === 0 && lastX - x > 58)) {
      context.fillStyle = "#000000";
      context.textAlign = index === slots.length - 1 ? "right" : index === 0 ? "left" : "center";
      context.fillText(slot.label.replace(" 20", " ’"), x, height - 20);
    }
  });
}

function comparisonNote() {
  return comparisonMarket()
    ? ` Dashed line with square markers: close of ${formatDay(state.compareDate)}.`
    : "";
}

function renderChart() {
  if (!state.data) return;
  const pricePoints = (contracts) => contracts
    .filter((contract) => hasNumber(contract.last))
    .map((contract) => ({ contract, value: contract.last }));
  const current = pricePoints(state.data.contracts);
  const compareMarket = comparisonMarket();
  const slots = alignSeries(current, compareMarket ? pricePoints(compareMarket.contracts) : []);
  const canvas = elements.canvas;
  if (current.length < 1) {
    state.chartPoints = [];
    clearChart(canvas, `${state.data.pair} futures price curve: no priced maturities.`, {
      empty: elements.curveEmpty,
      key: elements.curveKey,
      message: state.data.contracts.length
        ? "No priced maturities to plot."
        : "No listed maturities to plot.",
    });
    return;
  }
  elements.curveEmpty.hidden = true;
  const stale = staleContracts(current.map((point) => point.contract));
  const unknown = timeUnknownContracts(current.map((point) => point.contract));
  renderChartKey(elements.curveKey, stale.size, current.length, { timeUnknown: unknown.size });
  const bounds = canvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;

  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(bounds.width * ratio);
  canvas.height = Math.round(bounds.height * ratio);
  const context = canvas.getContext("2d");
  context.scale(ratio, ratio);

  const width = bounds.width;
  const height = bounds.height;
  const margin = { top: 22, right: 20, bottom: 48, left: 48 };
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom;
  const values = slots.flatMap((slot) => [slot.current?.value, slot.compare?.value]).filter(hasNumber);
  const rawMin = Math.min(...values, state.data.spot.last);
  const rawMax = Math.max(...values, state.data.spot.last);
  const padding = Math.max((rawMax - rawMin) * 0.12, 0.1);
  const min = rawMin - padding;
  const max = rawMax + padding;

  const xAt = (index) => margin.left + (slots.length === 1 ? chartWidth / 2 : index * chartWidth / (slots.length - 1));
  const yAt = (value) => margin.top + (max - value) / (max - min) * chartHeight;
  const seriesPoints = (side) => slots.flatMap((slot, index) =>
    slot[side] ? [{ ...slot[side], key: slot.key, x: xAt(index), y: yAt(slot[side].value) }] : []
  );
  const currentPoints = seriesPoints("current");
  const selectedPoint = currentPoints.find((point) => point.key === state.selectedKey);

  context.font = '11px Helvetica, Arial, sans-serif';
  context.textBaseline = "middle";
  context.lineWidth = 1;
  for (let i = 0; i <= 4; i += 1) {
    const value = max - ((max - min) * i / 4);
    const y = margin.top + chartHeight * i / 4;
    context.strokeStyle = "#a5b8c0";
    context.beginPath();
    context.moveTo(margin.left, y);
    context.lineTo(width - margin.right, y);
    context.stroke();
    context.fillStyle = "#000000";
    context.textAlign = "right";
    context.fillText(
      value.toFixed(Math.min(state.data.price_digits, 2)),
      margin.left - 10,
      y,
    );
  }

  tracePath(context, currentPoints);
  context.lineTo(currentPoints.at(-1).x, height - margin.bottom);
  context.lineTo(currentPoints[0].x, height - margin.bottom);
  context.closePath();
  context.fillStyle = "#c0d4a7";
  context.fill();

  drawSelectionGuide(context, selectedPoint, margin.top, height - margin.bottom);

  const spotY = yAt(state.data.spot.last);
  context.save();
  context.setLineDash([6, 5]);
  context.strokeStyle = "#000000";
  context.beginPath();
  context.moveTo(margin.left, spotY);
  context.lineTo(width - margin.right, spotY);
  context.stroke();
  context.restore();
  context.fillStyle = "#000000";
  context.textAlign = "left";
  context.fillText("SPOT", margin.left + 7, spotY - 10);

  drawComparison(context, seriesPoints("compare"));

  tracePath(context, currentPoints);
  context.strokeStyle = "#000000";
  context.lineWidth = 2;
  context.stroke();

  currentPoints.forEach((point, index) => {
    drawPointMarker(context, point, {
      radius: index === 0 ? 5 : 3.5,
      filled: index === 0,
      stale: stale.has(point.contract),
      timeUnknown: unknown.has(point.contract),
    });
  });
  drawSelectionMarker(context, selectedPoint);

  drawAxisLabels(context, slots, xAt, width, height);
  state.chartPoints = slots.map((slot, index) => ({
    ...slot,
    x: xAt(index),
    y: yAt((slot.current ?? slot.compare).value),
    isSelected: slot.key === selectedPoint?.key,
    stale: Boolean(slot.current && stale.has(slot.current.contract)),
    timeUnknown: Boolean(slot.current && unknown.has(slot.current.contract)),
  }));
  const staleNote = stale.size ? ` ${staleCountText(stale.size, current.length)}` : "";
  const unknownNote = unknown.size
    ? ` ${timeUnknownCountText(unknown.size, current.length)}`
    : "";
  canvas.setAttribute(
    "aria-label",
    `${state.data.pair} futures price curve across ${current.length} maturities, ` +
    `from ${formatPrice(current[0].value)} to ` +
    `${formatPrice(current.at(-1).value)} ${state.data.spot_unit}.` +
    `${staleNote}${unknownNote}${comparisonNote()}`,
  );
}

function renderYieldChart() {
  if (!state.data) return;
  const settings = YIELD_PERIODS[state.yieldPeriod];
  const yieldPoints = (market) => market.contracts
    .map((contract) => ({ contract, value: yieldValue(contract, state.yieldPeriod, market.spot?.last) }))
    .filter((point) => hasNumber(point.value));
  const contracts = yieldPoints(state.data);
  const compareMarket = comparisonMarket();
  const slots = alignSeries(contracts, compareMarket ? yieldPoints(compareMarket) : []);
  const canvas = elements.yieldCanvas;
  if (contracts.length < 1) {
    state.yieldChartPoints = [];
    const spot = state.data.spot?.last;
    clearChart(canvas, `${state.data.pair} futures net yield: no maturities with a yield.`, {
      empty: elements.yieldEmpty,
      key: elements.yieldKey,
      message: !state.data.contracts.length
        ? "No listed maturities to plot."
        : state.data.contracts.some((contract) => hasNumber(contract.last)) &&
          (!hasNumber(spot) || spot <= 0)
          ? "No maturities with a yield to plot: the spot reference is missing."
          : "No maturities with a yield to plot: every listed contract matures today " +
            "or has no price.",
    });
    elements.yieldPeriodLabel.textContent = `${settings.label} · ${settings.shortLabel}`;
    [elements.yieldFrontValue, elements.yieldAverageValue].forEach((element) => {
      element.textContent = "—";
      element.className = "";
    });
    elements.yieldSummary.textContent = "No maturity has a yield to plot.";
    return;
  }
  elements.yieldEmpty.hidden = true;
  const stale = staleContracts(contracts.map((point) => point.contract));
  const unknown = timeUnknownContracts(contracts.map((point) => point.contract));
  // Near-expiry maturities are drawn and tagged, but while another maturity
  // has a yield they set neither the scale, the highest yield nor the average.
  const near = new Set(
    contracts.filter((point) => isNearExpiry(point.contract)).map((point) => point.contract),
  );
  const summarized = contracts.filter((point) => !near.has(point.contract));
  const allNear = !summarized.length;
  if (allNear) summarized.push(...contracts);
  renderChartKey(elements.yieldKey, stale.size, contracts.length, {
    near: near.size, allNear, timeUnknown: unknown.size,
  });
  const bounds = canvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height) {
    state.yieldChartPoints = [];
    return;
  }

  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(bounds.width * ratio);
  canvas.height = Math.round(bounds.height * ratio);
  const context = canvas.getContext("2d");
  context.scale(ratio, ratio);

  const width = bounds.width;
  const height = bounds.height;
  const margin = { top: 24, right: 20, bottom: 48, left: 62 };
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom;
  const values = summarized.map((point) => point.value);
  // Both series' points; a comparison point near expiry on its own close
  // counts as near expiry too.
  const sides = slots.flatMap((slot) => [slot.current, slot.compare]).filter(Boolean);
  const settled = sides.filter((point) => !isNearExpiry(point.contract));
  const plotted = (settled.length ? settled : sides).map((point) => point.value);
  const rawMin = Math.min(0, ...plotted);
  const rawMax = Math.max(0, ...plotted);
  const range = rawMax - rawMin;
  const padding = Math.max(range * 0.12, state.yieldPeriod === "daily" ? 0.001 : 0.05);
  const min = rawMin - padding;
  const max = rawMax + padding;
  const plotTop = margin.top;
  const plotBottom = height - margin.bottom;

  const xAt = (index) => margin.left + (
    slots.length === 1
      ? chartWidth / 2
      : index * chartWidth / (slots.length - 1)
  );
  const yAt = (value) => margin.top + (max - value) / (max - min) * chartHeight;
  // A value outside the scale is drawn at the plot's edge, marked off scale.
  const place = (value) => {
    const y = yAt(value);
    if (y < plotTop) return { y: plotTop, offScale: "above" };
    if (y > plotBottom) return { y: plotBottom, offScale: "below" };
    return { y, offScale: null };
  };
  const seriesPoints = (side) => slots.flatMap((slot, index) =>
    slot[side]
      ? [{
        ...slot[side],
        key: slot.key,
        x: xAt(index),
        ...place(slot[side].value),
        nearExpiry: isNearExpiry(slot[side].contract),
      }]
      : []
  );
  const currentPoints = seriesPoints("current");
  const comparePoints = seriesPoints("compare");
  const selectedPoint = currentPoints.find((point) => point.key === state.selectedKey);

  context.font = '11px Helvetica, Arial, sans-serif';
  context.textBaseline = "middle";
  context.lineWidth = 1;
  for (let i = 0; i <= 4; i += 1) {
    const value = max - ((max - min) * i / 4);
    const y = margin.top + chartHeight * i / 4;
    context.strokeStyle = "#a5b8c0";
    context.beginPath();
    context.moveTo(margin.left, y);
    context.lineTo(width - margin.right, y);
    context.stroke();
    context.fillStyle = "#000000";
    context.textAlign = "right";
    context.fillText(
      `${value.toFixed(state.yieldPeriod === "daily" ? 3 : 1)}%`,
      margin.left - 10,
      y,
    );
  }

  const zeroY = yAt(0);
  context.strokeStyle = "#000000";
  context.lineWidth = 1.5;
  context.beginPath();
  context.moveTo(margin.left, zeroY);
  context.lineTo(width - margin.right, zeroY);
  context.stroke();

  tracePath(context, currentPoints);
  context.lineTo(currentPoints.at(-1).x, zeroY);
  context.lineTo(currentPoints[0].x, zeroY);
  context.closePath();
  context.fillStyle = "#a5b8c0";
  context.fill();

  drawSelectionGuide(context, selectedPoint, margin.top, height - margin.bottom);
  drawComparison(context, comparePoints);
  comparePoints.forEach((point) => drawOffScaleArrow(context, point, COMPARE_COLOR));

  tracePath(context, currentPoints);
  context.strokeStyle = "#000000";
  context.lineWidth = 2.5;
  context.stroke();

  const peak = currentPoints
    .filter((point) => allNear || !point.nearExpiry)
    .reduce((highest, point) => point.value > highest.value ? point : highest);

  context.save();
  context.setLineDash([4, 5]);
  context.strokeStyle = "#000000";
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(peak.x, margin.top);
  context.lineTo(peak.x, height - margin.bottom);
  context.stroke();
  context.restore();

  currentPoints.forEach((point, index) => {
    const isPeak = point === peak;
    const marker = {
      radius: isPeak ? 7 : index === 0 ? 5 : 3.5,
      filled: isPeak || index === 0,
      lineWidth: isPeak ? 3 : 2,
      stale: stale.has(point.contract),
      timeUnknown: unknown.has(point.contract),
    };
    if (point.nearExpiry) drawNearExpiryMarker(context, point, marker);
    else drawPointMarker(context, point, marker);
    drawOffScaleArrow(context, point, "#000000");

    if (isPeak) {
      context.beginPath();
      context.arc(point.x, point.y, 11, 0, Math.PI * 2);
      context.strokeStyle = "#000000";
      context.lineWidth = 2;
      context.stroke();
    }
  });
  drawSelectionMarker(context, selectedPoint);

  drawAxisLabels(context, slots, xAt, width, height);
  const placed = (points, key) => points.find((point) => point.key === key);
  state.yieldChartPoints = slots.map((slot, index) => {
    const current = placed(currentPoints, slot.key);
    const compare = placed(comparePoints, slot.key);
    return {
      ...slot,
      x: xAt(index),
      y: (current ?? compare).y,
      isPeak: slot.key === peak.key,
      isSelected: slot.key === selectedPoint?.key,
      stale: Boolean(slot.current && stale.has(slot.current.contract)),
      timeUnknown: Boolean(slot.current && unknown.has(slot.current.contract)),
      nearExpiry: Boolean(current?.nearExpiry),
      offScale: current?.offScale ?? null,
      compareNearExpiry: Boolean(compare?.nearExpiry),
      compareOffScale: compare?.offScale ?? null,
    };
  });

  const peakStale = stale.has(peak.contract);
  const peakUnknown = unknown.has(peak.contract);
  const peakTag = `HIGHEST ${settings.label.toUpperCase()} · ${formatYield(peak.value)}` +
    (peakStale ? " · STALE" : "") +
    (peak.nearExpiry ? " · NEAR EXPIRY" : "") +
    (peakUnknown ? " · TIME UNKNOWN" : "");
  context.font = '700 11px Helvetica, Arial, sans-serif';
  const peakTagWidth = context.measureText(peakTag).width + 18;
  const peakTagX = Math.min(
    Math.max(peak.x - peakTagWidth / 2, margin.left),
    width - margin.right - peakTagWidth,
  );
  const peakTagY = peak.y < margin.top + 42 ? peak.y + 17 : peak.y - 34;
  context.fillStyle = "#000000";
  context.fillRect(peakTagX, peakTagY, peakTagWidth, 22);
  context.fillStyle = "#ffffff";
  context.textAlign = "center";
  context.fillText(peakTag, peakTagX + peakTagWidth / 2, peakTagY + 11);

  const front = contracts[0];
  const average = values.reduce((sum, value) => sum + value, 0) / values.length;
  elements.yieldPeriodLabel.textContent = `${settings.label} · ${settings.shortLabel}`;
  elements.yieldFrontValue.replaceChildren(formatYield(front.value));
  if (near.has(front.contract)) {
    elements.yieldFrontValue.append(
      " ",
      nearExpiryTagNode(nearExpiryDescription(front.contract.days_to_maturity)),
    );
  }
  elements.yieldFrontValue.className = signedClass(front.value);
  elements.yieldAverageValue.replaceChildren(formatYield(average));
  if (allNear) {
    elements.yieldAverageValue.append(
      " ",
      nearExpiryTagNode(`: every maturity in it is near expiry, and ${NEAR_EXPIRY_NOISE}`),
    );
  }
  elements.yieldAverageValue.className = signedClass(average);
  const peakText =
    `Highest ${settings.label.toLowerCase()} yield is ${formatYield(peak.value)} at ` +
    `${peak.contract.label}` +
    (peakStale
      ? ", which is stale: it last traded before the latest quote day."
      : peakUnknown
        ? ", whose last-trade time is unknown: its price may be from an earlier day."
        : ".");
  const nearPoints = currentPoints.filter((point) => point.nearExpiry);
  const nearNote = allNear
    ? ` Every maturity with a yield is near expiry, with fewer than ${NEAR_EXPIRY_DAYS} ` +
      `days left, and ${NEAR_EXPIRY_NOISE}.`
    : nearPoints.length
      ? ` The highest yield, the average and this range leave out ` +
        `${countText(nearPoints.length, "maturity", "maturities")} near expiry, with ` +
        `fewer than ${NEAR_EXPIRY_DAYS} days left: ` +
        `${nearPoints.map(nearExpiryPointText).join("; ")}.`
      : "";
  elements.yieldSummary.textContent =
    `${peakText} ${settings.label} net yield ranges from ` +
    `${formatYield(Math.min(...values))} to ${formatYield(Math.max(...values))}.${nearNote}`;
  const staleNote = stale.size ? ` ${staleCountText(stale.size, contracts.length)}` : "";
  const unknownNote = unknown.size
    ? ` ${timeUnknownCountText(unknown.size, contracts.length)}`
    : "";
  const offScale = nearPoints.filter((point) => point.offScale);
  const offScaleNote = offScale.length
    ? ` ${offScale.map((point) =>
      `${point.contract.label} is off the scale, drawn at its ` +
      `${point.offScale === "above" ? "top" : "bottom"} edge.`).join(" ")}`
    : "";
  canvas.setAttribute(
    "aria-label",
    `${settings.label} compounded ${state.data.pair} futures net yield by maturity. ` +
    `${peakText}${nearNote}${offScaleNote}${staleNote}${unknownNote}${comparisonNote()}`,
  );
}

// A near-expiry point as the summary names it: its label, yield and days left.
function nearExpiryPointText(point) {
  return `${point.contract.label} at ${formatYield(point.value)}, ` +
    `${countText(point.contract.days_to_maturity, "day", "days")} left`;
}

function selectMarket(marketKey, updateUrl = false) {
  const market = state.snapshot?.markets?.[marketKey];
  if (!market) return;

  // A selection is kept across redraws of the same market while its maturity
  // is still listed.
  const switched = marketKey !== state.marketKey;
  // Another market is another page, so Back returns to this one.
  const navigating = updateUrl && switched;
  if (navigating) beginNavigation();
  state.marketKey = marketKey;
  state.data = market;
  if (switched || !selectedContract()) updateSelection(null);
  state.chartPoints = [];
  state.yieldChartPoints = [];
  elements.tooltip.hidden = true;
  elements.yieldTooltip.hidden = true;

  renderMarketIdentity(market);
  elements.downloadCsv.disabled = false;
  renderSpot(market);
  renderStats(market);
  renderRows(market.contracts);
  renderCarry(market);
  renderSelection();
  renderComparisonLegends();
  renderCharts();

  if (updateUrl) updateUrlParam("market", marketKey);
  if (navigating) finishNavigation(true);
}

function renderSnapshot(snapshot) {
  state.snapshot = snapshot;
  renderMarketRail(snapshot);
  renderCompareControl();

  const queryMarket = currentUrl().searchParams.get("market")?.toUpperCase();
  const selectedMarket = snapshot.markets[state.marketKey]
    ? state.marketKey
    : snapshot.markets[queryMarket]
      ? queryMarket
      : snapshot.default_market;
  selectMarket(selectedMarket);
  applyRequestedMaturity();

  elements.marketDate.textContent = dateFormat.format(
    parseMarketDate(snapshot.market_date),
  );
  elements.updatedAt.textContent =
    `${dateTimeFormat.format(new Date(snapshot.generated_at))} TRT`;
  updateStatus(snapshot.generated_at);
  renderDaysNote(snapshot);
}

// Days left that no longer match the snapshot's own date are never silent.
// market_date is the session the prices come from, which can be a day before
// the snapshot was taken (after midnight, at weekends), so the note names the
// session rather than calling that date the snapshot's.
// An archived close recounted from its session (see archivedClose) says so too.
function daysNoteText(snapshot) {
  if (state.adjustedDay) {
    return `Days left and yields adjusted to ${formatDay(state.adjustedDay)}; ` +
      `prices are from the ${formatDay(snapshot.market_date)} session.`;
  }
  return recountNoteText(snapshot);
}

// How a recounted close was captured and published, or "" for any other.
function recountNoteText(snapshot) {
  if (!snapshot?.published_market_date) return "";
  const captured = new Date(snapshot.generated_at);
  const capture = Number.isNaN(captured.getTime())
    ? "This close was captured"
    : `This close was captured at ${tradeTimeFormat.format(captured)} on ` +
      formatDay(istanbulToday(captured));
  return `Days left and yields recounted from the ${formatDay(snapshot.market_date)} session. ` +
    `${capture} and published counted from ${formatDay(snapshot.published_market_date)}.`;
}

function renderDaysNote(snapshot) {
  const note = daysNoteText(snapshot);
  elements.daysNote.hidden = !note;
  elements.daysNote.textContent = note;
}

async function fetchSnapshot(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(`Market snapshot returned ${response.status}`);
  return validateSnapshot(await response.json());
}

// Return data if it is a snapshot this dashboard can render, or throw.
function validateSnapshot(data) {
  // A light mirror of the updater's schema check, so a bad live or archived
  // file shows the load error instead of a broken render.
  if (data?.schema_version !== SNAPSHOT_SCHEMA_VERSION) {
    throw new Error(`Unsupported snapshot schema version ${data?.schema_version}`);
  }
  const marketsAreValid =
    data.markets &&
    Array.isArray(data.market_order) &&
    data.market_order.every((key) =>
      data.markets[key]?.spot &&
      Array.isArray(data.markets[key]?.contracts) &&
      data.markets[key].contracts.every((contract) =>
        typeof contract?.maturity_date === "string" &&
        Number.isInteger(contract.days_to_maturity)
      )
    );
  if (!marketsAreValid) throw new Error("Invalid multi-market snapshot");
  Object.values(data.markets).forEach((market) => {
    if (Array.isArray(market?.contracts)) {
      publishedFuturesClocks.set(market, futuresClock(market.contracts, data.generated_at));
    }
  });
  return data;
}

function showNotice(text) {
  elements.historyNotice.textContent = text;
  elements.historyNotice.hidden = false;
}

// Add to a notice already showing, such as a fallen-back date, instead of
// replacing it, so each fallback from one link is still explained.
function addNotice(text) {
  const shown = !elements.historyNotice.hidden && elements.historyNotice.textContent;
  showNotice(shown ? `${elements.historyNotice.textContent} ${text}` : text);
}

// The address of the view: the one a move under way is building, or the
// address bar's.
function currentUrl() {
  return new URL(state.navigation?.url ?? window.location.href);
}

// Write the view's address. Adjustments to the view on screen replace the
// history entry; a move to another view collects them until it lands.
function writeUrl(url) {
  if (state.navigation) {
    state.navigation.url = url.href;
  } else if (url.href !== window.location.href) {
    window.history.replaceState({}, "", url);
    state.shownSearch = window.location.search;
  }
  renderShareLink();
}

// Set a query parameter, or delete it with null, without a history entry.
function updateUrlParam(name, value) {
  const url = currentUrl();
  if (value === null) url.searchParams.delete(name);
  else url.searchParams.set(name, value);
  writeUrl(url);
}

// Start a move to another view, such as another close or market, that the
// browser's Back and Forward buttons step through. The URL changes it makes,
// and those of the adjustments that follow it as it loads, become one new
// history entry when it finishes, so the entry it left keeps its address.
// A move started while another is loading joins it.
function beginNavigation() {
  state.navigation ??= { url: window.location.href, push: true };
  renderShareLink();
}

// Write the address a move built: a new history entry if it reached its view
// and the address changed, or in place if it fell back. Only the latest load
// finishes a move, so a superseded one never writes.
function finishNavigation(reached) {
  const navigation = state.navigation;
  if (!navigation) return;
  state.navigation = null;
  if (navigation.url !== window.location.href) {
    if (reached && navigation.push) window.history.pushState({}, "", navigation.url);
    else window.history.replaceState({}, "", navigation.url);
    state.shownSearch = window.location.search;
  }
  renderShareLink();
}

// Query parameters a shared link carries, in this order: everything that
// names the view on screen, and nothing else, such as a fragment.
const SHARE_PARAMS = ["date", "market", "compare", "maturity", "period"];

// Whether the view is still changing, so its address isn't final yet: before
// the first view renders, while a move or another view loads, and while a
// comparison loads, which may still be dropped.
function shareLinkPending() {
  return !state.snapshot ||
    Boolean(state.navigation) ||
    state.viewDate !== state.renderedDate ||
    Boolean(state.compareDate && !state.compareSnapshot);
}

// The link to the view on screen: its address without anything else. A live
// view's never carries a date, so it always opens the newest data; an
// archived close's carries its date, so it always opens that close.
function shareUrl() {
  const current = currentUrl();
  const url = new URL(current.pathname, current.origin);
  SHARE_PARAMS.forEach((name) => {
    // The date and comparison on screen, never ones a link still waits for.
    const value = name === "date"
      ? state.renderedDate
      : name === "compare" ? state.compareDate : current.searchParams.get(name);
    if (value) url.searchParams.set(name, value);
  });
  return url.href;
}

// Label the link for the current view. The button shows only on an archived
// close, whose link is the one worth copying; the live view's address is the
// browser's own. It waits while the view is still changing, and a copy made
// for another view is cleared.
function renderShareLink() {
  const date = state.renderedDate;
  const pending = shareLinkPending();
  elements.shareLink.hidden = !state.snapshot || !date;
  elements.shareButton.setAttribute("aria-disabled", String(pending));
  // The View menu beside it names the close, so the button stays short; the
  // note, which the button points to, says so for assistive technology.
  if (date) {
    elements.shareNote.textContent =
      `This link always shows the stored values of the close of ${formatDay(date)}.`;
  }
  if (state.sharedHref !== null && (pending || shareUrl() !== state.sharedHref)) {
    state.sharedHref = null;
    elements.shareStatus.textContent = "";
    elements.shareFallback.hidden = true;
    elements.shareField.value = "";
  }
}

// Copy the link to the archived close on screen without changing the view, the address
// or the browser's history. Without the Clipboard API, or when it refuses,
// the link is shown selected in a field to copy by hand. A copy that settles
// after the view changed, or after a later copy, says nothing, so no message
// or field for another view appears under this one.
async function copyShareLink() {
  if (shareLinkPending()) return;
  const href = shareUrl();
  const date = state.renderedDate;
  const request = ++state.shareRequestId;
  state.sharedHref = href;
  elements.shareFallback.hidden = true;
  elements.shareStatus.textContent = "";
  const current = () => request === state.shareRequestId && state.sharedHref === href;
  try {
    if (!navigator.clipboard?.writeText) throw new Error("The Clipboard API is unavailable.");
    await navigator.clipboard.writeText(href);
  } catch {
    if (!current()) return;
    elements.shareField.value = href;
    elements.shareFallback.hidden = false;
    elements.shareStatus.textContent =
      "The link could not be copied automatically. It is selected below; copy it from there.";
    elements.shareField.focus();
    elements.shareField.select();
    return;
  }
  if (!current()) return;
  elements.shareStatus.textContent = `Copied a link to the close of ${formatDay(date)}.`;
}

function hideNotice() {
  elements.historyNotice.hidden = true;
  elements.historyNotice.textContent = "";
}

// The day the comparison is measured from: the close on screen, or the live market date.
function referenceDate() {
  return state.renderedDate ?? state.snapshot?.market_date ?? null;
}

// Archived closes that can be compared with the view: only earlier ones, newest first.
function compareDays(reference = referenceDate()) {
  return reference ? state.historyDays.filter((day) => day < reference) : [];
}

function quickPicks(reference, days) {
  const picks = [];
  COMPARE_PICKS.forEach((pick) => {
    const target = dayOffset(reference, pick);
    const nearest = days.reduce((best, day) =>
      best === null || daysBetween(day, target) < daysBetween(best, target) ? day : best,
    null);
    if (
      nearest &&
      daysBetween(nearest, target) <= pick.tolerance &&
      !picks.some((existing) => existing.day === nearest)
    ) {
      picks.push({ label: pick.label, day: nearest });
    }
  });
  return picks;
}

// The address keeps a comparison a link still waits for, so a reload retries it.
function updateCompareUrl() {
  updateUrlParam("compare", state.compareDate ?? state.pendingLink?.compare ?? null);
}

function clearCompare() {
  state.compareDate = null;
  state.compareSnapshot = null;
  state.compareRequestId += 1;
  elements.compareSelect.value = "";
  updateCompareUrl();
}

// Rebuild the compare options for the view's date and drop a comparison that
// is no longer earlier than it. Doesn't redraw; the caller renders next.
function renderCompareControl() {
  const reference = referenceDate();
  const days = compareDays(reference);

  if (reference !== state.compareReference) {
    state.compareReference = reference;
    const options = [new Option("None", "")];
    const picks = reference ? quickPicks(reference, days) : [];
    if (picks.length) {
      const group = document.createElement("optgroup");
      group.label = "Quick picks";
      group.append(...picks.map(({ label, day }) => new Option(`${label} · ${formatDay(day)}`, day)));
      options.push(group);
    }
    if (days.length) {
      const group = document.createElement("optgroup");
      group.label = "Archived closes";
      group.append(...days.map((day) => new Option(`Close · ${formatDay(day)}`, day)));
      options.push(group);
    }
    elements.compareSelect.replaceChildren(...options);
  }

  // A comparison the index no longer lists stays: it is already loaded.
  if (state.compareDate && reference && !(state.compareDate < reference)) {
    addNotice(
      `The close of ${formatDay(state.compareDate)} is not earlier than ` +
      `${formatDay(reference)}, so the comparison is off.`,
    );
    clearCompare();
  }
  elements.compareSelect.value = state.compareDate ?? "";
  showCompareControl();
}

// The Compare menu shows while there is an earlier close to choose, or a
// comparison to turn off: one kept after the index stopped listing it.
function showCompareControl() {
  elements.compareControl.hidden = !compareDays().length && !state.compareDate;
}

function renderComparisonLegends() {
  const shown = Boolean(state.compareSnapshot) && Boolean(state.data);
  [elements.curveLegend, elements.yieldLegend].forEach((legend) => {
    legend.hidden = !shown;
  });
  if (!shown) return;

  const current = `${state.renderedDate ? "Close" : "Live"} · ${formatDay(referenceDate())}`;
  const missing = comparisonMarket() ? "" : ` · no ${escapeHtml(state.data.pair)} data`;
  const html =
    `<li><span class="legend-swatch is-current" aria-hidden="true"></span>` +
    `${current} <small>solid</small></li>` +
    `<li><span class="legend-swatch is-compare" aria-hidden="true"></span>` +
    `Close · ${formatDay(state.compareDate)}${missing} <small>dashed</small></li>`;
  elements.curveLegend.innerHTML = html;
  elements.yieldLegend.innerHTML = html;
}

function renderComparison() {
  showCompareControl();
  renderShareLink();
  elements.tooltip.hidden = true;
  elements.yieldTooltip.hidden = true;
  renderComparisonLegends();
  renderInspectorComparison(selectedContract());
  // The History links carry the comparison, so they follow it too.
  renderInspectorHistory(selectedContract());
  renderCharts();
}

// Overlay an archived close on both curves, or remove the overlay with null.
// A comparison that fails to load is dropped with a notice.
async function setCompare(date) {
  clearCompare();
  state.compareDate = date;
  elements.compareSelect.value = date ?? "";
  updateCompareUrl();
  renderComparison();
  if (!date) return;

  const request = state.compareRequestId;
  try {
    // Archived closes are written once, so one already fetched is reused.
    const data = state.historyCache.get(date)?.snapshot ?? await fetchArchivedClose(date);
    if (request !== state.compareRequestId) return;
    state.compareSnapshot = data;
    state.historyCache.set(date, { snapshot: data });
  } catch (error) {
    if (request !== state.compareRequestId) return;
    console.error(error);
    showNotice(`The close of ${formatDay(date)} could not be loaded for comparison.`);
    clearCompare();
  }
  renderComparison();
}

function renderHistoryControl() {
  elements.historyControl.hidden = !state.historyDays.length;
  elements.historySelect.replaceChildren(
    new Option("Live", ""),
    ...state.historyDays.map((day) => new Option(`Close · ${formatDay(day)}`, day)),
  );
  elements.historySelect.value = state.viewDate ?? "";
  renderHistoryCoverage();
}

// How much the archive covers, beside the View menu: the number of closes
// since the earliest, then the weekdays between the earliest and latest with
// no close, listed in a disclosure. With the VİOP calendar it counts only the
// trading days not captured and lists the market holidays apart; without it,
// it never says why a day is missing.
function renderHistoryCoverage() {
  const container = elements.historyCoverage;
  const days = state.historyDays;
  container.hidden = !days.length;
  if (!days.length) {
    container.replaceChildren();
    return;
  }
  const closes = document.createElement("span");
  closes.className = "history-coverage-closes";
  closes.textContent =
    `${countText(days.length, "close", "closes")} since ${formatDay(days[days.length - 1])}`;
  const separator = document.createTextNode(" · ");
  const missing = uncapturedWeekdays(days);
  const split = splitGapDays(missing);
  if (!missing.length) {
    const none = document.createElement("span");
    none.textContent = split ? "no trading day missing" : "no weekday missing";
    container.replaceChildren(closes, separator, none);
    return;
  }
  // Keep the disclosure open, and keyboard focus on it, across a re-read of
  // the index or the calendar arriving.
  const previous = container.querySelector("details");
  const open = Boolean(previous?.open);
  const focused = Boolean(previous?.contains(document.activeElement));
  const details = document.createElement("details");
  details.className = "history-coverage-gaps";
  details.id = "history-coverage-gaps";
  const summary = document.createElement("summary");
  const panel = document.createElement("div");
  panel.className = "history-coverage-list";
  const group = (text, items) => {
    const note = document.createElement("p");
    note.textContent = text;
    const list = document.createElement("ul");
    list.append(...items.map((itemText) => {
      const item = document.createElement("li");
      item.textContent = itemText;
      return item;
    }));
    panel.append(note, list);
  };
  if (!split) {
    summary.textContent = `${countText(missing.length, "weekday", "weekdays")} not captured`;
    group(
      "No archived close on these weekdays. Each may have been a public holiday or a missed capture.",
      missing.map((day) => `${formatWeekday(day)}: no capture`),
    );
  } else {
    summary.textContent = split.missed.length
      ? `${countText(split.missed.length, "trading day", "trading days")} not captured`
      : `no trading day missing (${countText(split.holidays.length, "market holiday", "market holidays")})`;
    if (split.missed.length) {
      group(
        "No archived close on these trading days.",
        split.missed.map((day) => `${formatWeekday(day)}: no capture`),
      );
    }
    if (split.holidays.length) {
      group(
        "Market holidays, when VİOP held no session.",
        split.holidays.map(({ day, name }) => `${formatWeekday(day)}: market holiday (${name})`),
      );
    }
  }
  details.dataset.calendar = split ? "loaded" : "unavailable";
  details.append(summary, panel);
  details.addEventListener("toggle", () => syncCoverageScroll(details));
  container.replaceChildren(closes, separator, details);
  details.open = open;
  syncCoverageScroll(details);
  if (focused) summary.focus();
}

// A list long enough to scroll takes focus, so the keyboard can scroll it;
// a shorter one is no extra tab stop.
function syncCoverageScroll(details) {
  const panel = details.querySelector(".history-coverage-list");
  if (details.open && panel.scrollHeight > panel.clientHeight) {
    panel.tabIndex = 0;
    panel.setAttribute("role", "region");
    panel.setAttribute(
      "aria-label",
      details.dataset.calendar === "loaded" ? "Weekdays with no archived close" : "Weekdays not captured",
    );
  } else {
    panel.removeAttribute("tabindex");
    panel.removeAttribute("role");
    panel.removeAttribute("aria-label");
  }
}

// Close the coverage list, returning focus to its summary if asked.
function closeCoverageList({ focus = false } = {}) {
  const details = elements.historyCoverage.querySelector("details");
  if (!details?.open) return;
  details.open = false;
  if (focus) details.querySelector("summary").focus();
}

function renderViewState() {
  const historical = Boolean(state.renderedDate);
  elements.historySelect.value = state.viewDate ?? "";
  elements.historyBanner.hidden = !historical;
  elements.historyBannerDate.textContent = historical ? formatDay(state.renderedDate) : "—";
  elements.spotTag.textContent = historical ? "Past close" : "≈ 15 min delay";
  document.body.dataset.view = historical ? "historical" : "live";

  // The address keeps a close a link still waits for, so a reload retries it.
  updateUrlParam("date", historical ? state.renderedDate : state.pendingLink?.date ?? null);
}

// How long a successful read of the history index is used before the live
// poll or a return to the tab reads it again. A failed read is retried on
// the next poll.
const HISTORY_INDEX_MAX_AGE_MS = 10 * MINUTE_MS;

// Read the history index, one read at a time: a call while one is in
// flight shares it.
function loadHistoryIndex() {
  state.historyIndexRequest ??= readHistoryIndex().finally(() => {
    state.historyIndexRequest = null;
  });
  return state.historyIndexRequest;
}

async function readHistoryIndex() {
  // The calendar loads with the first read of the index, and again with a
  // later one while it has never loaded. The index waits for it, so its
  // closes are drawn with the gaps already told apart.
  const calendar = state.calendar ? null : loadCalendar();
  let days;
  try {
    const response = await fetch(`${HISTORY_URL}/index.json?v=${Date.now()}`, {
      cache: "no-store",
    });
    if (!response.ok) throw new Error(`History index returned ${response.status}`);
    const manifest = await response.json();
    days = (Array.isArray(manifest?.days) ? manifest.days : [])
      .map((entry) => entry?.date)
      .filter((day) => typeof day === "string" && HISTORY_DATE.test(day));
  } catch (error) {
    // History is optional; the live dashboard works without it. A failed
    // re-read keeps the closes already listed.
    console.warn(
      state.historyIndexReadAt === null
        ? "Archived snapshots are unavailable."
        : "The history index could not be read again; keeping the closes already listed.",
      error,
    );
    state.historyIndexFailed = true;
    return;
  }
  await calendar;
  state.historyIndexFailed = false;
  state.historyIndexReadAt = Date.now();
  setHistoryDays([...new Set(days)].sort().reverse());
  openPendingLink();
}

// Read the VİOP calendar, one read at a time. It never rejects: while it
// can't be read, the archive's gaps keep saying "a holiday or a missed
// capture", and the next read of the history index tries it again.
function loadCalendar() {
  state.calendarRequest ??= readCalendar().finally(() => {
    state.calendarRequest = null;
  });
  return state.calendarRequest;
}

async function readCalendar() {
  let calendar;
  try {
    const response = await fetch(CALENDAR_URL, { cache: "no-cache" });
    if (!response.ok) throw new Error(`Market calendar returned ${response.status}`);
    calendar = parseCalendar(await response.json());
  } catch (error) {
    console.warn(
      "The market calendar is unavailable; archive gaps won't say which were holidays.",
      error,
    );
    return;
  }
  state.calendar = calendar;
  // Redraw what tells gaps apart, if it is already on screen.
  renderHistoryCoverage();
  if (state.snapshot) renderInspectorHistory(selectedContract());
}

// The calendar file as the page uses it; throws if it isn't one.
function parseCalendar(data) {
  const isDay = (value) => typeof value === "string" && HISTORY_DATE.test(value);
  if (data?.schema_version !== CALENDAR_SCHEMA_VERSION) {
    throw new Error(`Unsupported market calendar schema ${data?.schema_version}`);
  }
  if (!isDay(data.first_day) || !isDay(data.last_day) || !Array.isArray(data.closures)) {
    throw new Error("Market calendar has no first_day, last_day or closures");
  }
  const closures = new Map();
  data.closures.forEach((entry) => {
    if (!isDay(entry?.date) || typeof entry.name !== "string" || !entry.name) {
      throw new Error(`Market calendar has an invalid closure: ${JSON.stringify(entry)}`);
    }
    closures.set(entry.date, entry.name);
  });
  return { firstDay: data.first_day, lastDay: data.last_day, closures };
}

// Read the index again if the last read failed or is too old.
function refreshHistoryIndex() {
  const fresh = !state.historyIndexFailed && state.historyIndexReadAt !== null &&
    Date.now() - state.historyIndexReadAt < HISTORY_INDEX_MAX_AGE_MS;
  if (!fresh) loadHistoryIndex();
}

// Use a new list of archived closes and redraw what offers them: the View
// and Compare menus and the History group. The view, comparison, selection,
// period and URL stay as they are; a close no longer listed only drops out
// of the menus.
function setHistoryDays(days) {
  const previous = state.historyDays;
  if (days.length === previous.length && days.every((day, index) => day === previous[index])) {
    return;
  }
  state.historyDays = days;
  renderShareLink();
  if (state.historyOpen) {
    days
      .filter((day) => !previous.includes(day) && !historyEntry(day))
      .forEach((day) => state.historyArriving.add(day));
  }
  renderHistoryControl();
  // Before the first view renders, it draws the rest.
  if (!state.snapshot) return;
  state.compareReference = null;
  renderCompareControl();
  renderInspectorHistory(selectedContract());
}

// Load and render one view: an archived date, or null for the live snapshot.
// A view that fails to load leaves the current one on screen. With navigate,
// the user asked to move to it, so it gets its own history entry once it is
// on screen (see beginNavigation). With keepSelection, the maturity selected
// when it renders is kept as a link's would be, with a notice if that close
// doesn't list it; one still waiting to apply, as a link's does until a view
// first renders, is kept instead. Resolves true once the view is on screen,
// false if it failed, or undefined if a later load took over.
async function loadView(date, { navigate = false, keepSelection = false } = {}) {
  if (navigate) {
    beginNavigation();
    cancelPendingLink();
  }
  state.viewDate = date;
  renderShareLink();
  let reached = false;
  const request = ++state.requestId;
  elements.refreshButton.classList.add("is-loading");
  elements.refreshButton.disabled = true;
  try {
    // Archived closes are written once, so one already fetched is reused.
    const data = date
      ? state.historyCache.get(date)?.snapshot ?? await fetchArchivedClose(date)
      : await fetchSnapshot(`${DATA_URL}?v=${Date.now()}`, { cache: "no-store" });
    if (request !== state.requestId) return;
    if (date) state.historyCache.set(date, { snapshot: data });
    // Only the live view moves on with the calendar; a past close is its own day.
    const today = istanbulToday();
    const shown = date ? data : rollSnapshotForward(data, today);
    state.renderedDate = date;
    state.adjustedDay = shown === data ? null : today;
    // Read now, not when the load began, so a choice made meanwhile counts.
    // A maturity still waiting to apply, such as a link's when no view has
    // rendered yet, is kept: there has been nothing on screen to choose from.
    if (keepSelection && state.requestedMaturity === null) {
      state.requestedMaturity = state.selectedKey;
    }
    renderSnapshot(shown);
    reached = true;
  } catch (error) {
    if (request !== state.requestId) return;
    console.error(error);
    state.viewDate = state.renderedDate;
    // A move that falls back stays on its entry, which shows the fallback.
    if (state.navigation) state.navigation.push = false;
    if (date) {
      showNotice(`The close of ${formatDay(date)} could not be loaded.`);
      if (!state.snapshot) {
        loadView(null);
        return;
      }
    } else if (state.renderedDate) {
      showNotice(
        "Live data is unavailable. Still showing the close of " +
        `${formatDay(state.renderedDate)}.`,
      );
    } else if (state.snapshot) {
      // The live numbers on screen stay; say which snapshot they are.
      setStatus(
        "is-error",
        `Live data unavailable · showing snapshot ${snapshotTime(state.snapshot.generated_at)}`,
      );
    } else {
      setStatus("is-error", "Data unavailable");
      elements.rows.innerHTML = '<tr class="empty-row"><td colspan="11">The market snapshot could not be loaded. Try refreshing shortly.</td></tr>';
    }
  } finally {
    if (request === state.requestId) {
      elements.refreshButton.classList.remove("is-loading");
      elements.refreshButton.disabled = false;
      renderViewState();
      finishNavigation(reached);
    }
  }
  return reached;
}

function goLive() {
  hideNotice();
  loadView(null, { navigate: true });
}

// Refresh always shows live data, so it also leaves a past close.
elements.refreshButton.addEventListener("click", goLive);
elements.liveButton.addEventListener("click", goLive);

// The open coverage list lies over the page on wider screens, so Escape,
// a click elsewhere or moving focus out of it closes it.
elements.historyCoverage.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !elements.historyCoverage.querySelector("details[open]")) return;
  event.preventDefault();
  closeCoverageList({ focus: true });
});
elements.historyCoverage.addEventListener("focusout", (event) => {
  if (event.relatedTarget && !elements.historyCoverage.contains(event.relatedTarget)) {
    closeCoverageList();
  }
});
document.addEventListener("pointerdown", (event) => {
  if (!elements.historyCoverage.contains(event.target)) closeCoverageList();
});

elements.historySelect.addEventListener("change", () => {
  const date = elements.historySelect.value;
  hideNotice();
  loadView(state.historyDays.includes(date) ? date : null, { navigate: true });
});

elements.compareSelect.addEventListener("change", () => {
  const date = elements.compareSelect.value;
  hideNotice();
  cancelPendingLink();
  setCompare(compareDays().includes(date) ? date : null);
});

elements.marketButtons.forEach((button) => {
  button.addEventListener("click", () => {
    selectMarket(button.dataset.market, true);
  });
});

elements.downloadCsv.addEventListener("click", downloadBoardCsv);
elements.shareButton.addEventListener("click", copyShareLink);
// The whole link stays selected, ready to copy, whenever the field is focused.
elements.shareField.addEventListener("focus", () => elements.shareField.select());

// Fetch the selected contract's archived closes for the History table. Focus
// waits on the loading status, then moves on to the table.
elements.historyLoad.addEventListener("click", () => {
  state.historyOpen = true;
  renderInspectorHistory(selectedContract());
  (elements.inspectorHistoryScroll.hidden
    ? elements.inspectorHistoryStatus
    : elements.inspectorHistoryScroll).focus();
});

// Fetch again only the closes on screen that failed to load. The table and
// chart stay up with every loaded row while they are retried.
elements.historyRetry.addEventListener("click", () => {
  const button = elements.historyRetry;
  if (button.getAttribute("aria-disabled") === "true") return;
  const days = button.dataset.days.split(" ").filter(Boolean);
  fetchHistoryDays(days, { retry: true });
  renderInspectorHistory(selectedContract());
});

// A plain click on a History date or a History chart point opens that close
// in place, like the View menu, with the same market, maturity and period. A
// comparison that isn't earlier than that close is dropped, as the link
// leaves it out.
async function openHistoryLink(event) {
  const link = event.target.closest("a[data-history-day]");
  if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return;
  }
  event.preventDefault();
  const day = link.dataset.historyDay;
  hideNotice();
  // Dropping the comparison is part of the move, so the entry it leaves keeps it.
  beginNavigation();
  state.requestedMaturity = state.selectedKey;
  if (state.compareDate && !(state.compareDate < day)) {
    clearCompare();
    // Redrawn without it at once, so a close that then fails to load leaves
    // no comparison on screen that the address and the menu have dropped.
    renderComparison();
  }
  // A later load, such as Back's, may take over; it applies its own maturity.
  if (await loadView(day, { navigate: true }) === undefined) return;
  state.requestedMaturity = null;
  if (focusLost()) {
    (elements.inspectorHistoryScroll.hidden || elements.inspector.hidden
      ? elements.curveTitle
      : elements.inspectorHistoryScroll).focus();
  }
}

// Whether the focused element was redrawn away, leaving focus on the page.
function focusLost() {
  return document.activeElement === document.body || !document.activeElement;
}

elements.inspectorHistoryRows.addEventListener("click", openHistoryLink);
elements.historyChartSvg.addEventListener("click", openHistoryLink);

// The button and the browser's own print command print the same page: both
// fill the header as printing starts, and the charts redraw at the printed
// width once the print styles apply, then again at the screen's afterwards.
elements.printPage.addEventListener("click", () => window.print());
window.addEventListener("beforeprint", renderPrintHeader);
window.matchMedia("print").addEventListener("change", (event) => {
  if (event.matches) renderPrintHeader();
  elements.tooltip.hidden = true;
  elements.yieldTooltip.hidden = true;
  renderCharts();
});

elements.rows.addEventListener("click", (event) => {
  const button = event.target.closest(".select-button");
  if (button) toggleSelection(button.closest("tr").dataset.key);
});

// The line hides with the selection, so focus moves on to the charts' heading.
elements.selectionClear.addEventListener("click", () => {
  setSelection(null);
  elements.curveTitle.focus();
});

window.addEventListener("resize", () => {
  window.clearTimeout(state.resizeTimer);
  state.resizeTimer = window.setTimeout(renderCharts, 120);
});

// Press the button of the period shown. The default, daily, stays out of the URL.
function markYieldPeriod() {
  elements.yieldPeriodButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.yieldPeriod === state.yieldPeriod));
  });
  updateUrlParam("period", state.yieldPeriod === "daily" ? null : state.yieldPeriod);
}

elements.yieldPeriodButtons.forEach((button) => {
  button.addEventListener("click", () => {
    state.yieldPeriod = button.dataset.yieldPeriod;
    markYieldPeriod();
    elements.yieldTooltip.hidden = true;
    renderYieldChart();
    syncKeyboardPoint(charts.yield);
    renderInspector(selectedContract());
  });
});

// Both days' values for one maturity month, and the change from the
// comparison close to the view. A side without the contract reads "not listed".
function comparisonLines(point, format, formatDelta) {
  const value = (side) => point[side] ? format(point[side].value) : "not listed";
  const delta = point.current && point.compare
    ? `Δ ${formatDelta(point.current.value - point.compare.value)}`
    : "Δ —";
  // Days left and the last trade describe only the day on screen.
  return [
    { text: `${formatDay(referenceDate())}: ${value("current")}` },
    { text: `${formatDay(state.compareDate)}: ${value("compare")}` },
    { text: delta, delta: true },
    ...(point.current
      ? [
        { text: `${point.current.contract.days_to_maturity} days left` },
        lastTradeLine(point.current.contract),
      ]
      : [{ text: "Not listed on the viewed day" }]),
  ];
}

// One point's tooltip as plain text: its maturity label and the lines below
// it. Pointer and keyboard both show it, and the live region reads it out.
function priceTooltip(point) {
  const unit = state.data.spot_unit;
  return {
    label: point.label,
    lines: comparisonMarket()
      ? comparisonLines(point, formatPrice, (delta) => `${formatSignedPrice(delta)} ${unit}`)
      : [
        { text: `${formatPrice(point.current.value)} · ${unit}` },
        { text: `${point.current.contract.days_to_maturity} days left` },
        lastTradeLine(point.current.contract),
      ],
  };
}

function yieldTooltip(point) {
  const settings = YIELD_PERIODS[state.yieldPeriod];
  const lines = comparisonMarket()
    ? comparisonLines(
      point,
      (value) => `${formatYield(value)} ${settings.shortLabel}`,
      (delta) => formatYieldDelta(delta),
    )
    : [
      { text: `${formatYield(point.current.value)} ${settings.shortLabel}` },
      { text: `${point.current.contract.days_to_maturity} days left` },
      lastTradeLine(point.current.contract),
    ];
  if (point.isPeak) lines.push({ text: `Highest ${settings.label.toLowerCase()} yield` });
  if (point.nearExpiry) {
    lines.push({ text: `Near expiry: ${NEAR_EXPIRY_NOISE}` });
  }
  if (point.compareNearExpiry) {
    lines.push({
      text: `Near expiry on ${formatDay(state.compareDate)}, with ` +
        `${countText(point.compare.contract.days_to_maturity, "day", "days")} left`,
    });
  }
  const edge = (offScale) => offScale === "above" ? "top" : "bottom";
  if (point.offScale) {
    lines.push({ text: `Off the scale, drawn at the chart’s ${edge(point.offScale)} edge` });
  }
  if (point.compareOffScale) {
    lines.push({
      text: `${formatDay(state.compareDate)}: off the scale, drawn at the chart’s ` +
        `${edge(point.compareOffScale)} edge`,
    });
  }
  return { label: point.label, lines };
}

// Snapshot strings go in as text nodes, never as HTML.
function fillTooltip(tooltip, { label, lines }) {
  const title = document.createElement("strong");
  title.textContent = label;
  const nodes = [title];
  lines.forEach(({ text, delta }, index) => {
    if (index) nodes.push(document.createElement("br"));
    if (delta) {
      const span = document.createElement("span");
      span.className = "tooltip-delta";
      span.textContent = text;
      nodes.push(span);
    } else {
      nodes.push(document.createTextNode(text));
    }
  });
  tooltip.replaceChildren(...nodes);
}

function placeTooltip(tooltip, point, bounds, minX) {
  tooltip.classList.toggle("is-compare", Boolean(comparisonMarket()));
  tooltip.hidden = false;
  const tooltipX = Math.min(Math.max(point.x + 12, minX), bounds.width - tooltip.offsetWidth - 1);
  const tooltipY = Math.max(point.y - tooltip.offsetHeight - 12, 8);
  tooltip.style.left = `${tooltipX}px`;
  tooltip.style.top = `${tooltipY}px`;
}

// Each chart's tooltip and keyboard state. The active point is the one the
// arrow keys move from, kept by maturity across redraws; keyboard is true
// while a keyboard-opened tooltip and its marker show.
const charts = {
  price: {
    canvas: elements.canvas,
    tooltip: elements.tooltip,
    marker: elements.marker,
    announcer: elements.announcer,
    minX: 45,
    points: () => state.chartPoints,
    content: priceTooltip,
    activeIndex: null,
    activeKey: null,
    keyboard: false,
  },
  yield: {
    canvas: elements.yieldCanvas,
    tooltip: elements.yieldTooltip,
    marker: elements.yieldMarker,
    announcer: elements.yieldAnnouncer,
    minX: 60,
    points: () => state.yieldChartPoints,
    content: yieldTooltip,
    activeIndex: null,
    activeKey: null,
    keyboard: false,
  },
};

function setActivePoint(chart, index) {
  chart.activeIndex = index;
  chart.activeKey = chart.points()[index].key;
}

function endKeyboardPoint(chart) {
  chart.keyboard = false;
  chart.marker.hidden = true;
  chart.announcer.textContent = "";
}

function hideKeyboardPoint(chart) {
  endKeyboardPoint(chart);
  chart.tooltip.hidden = true;
}

// Show the point's tooltip and marker, and put its text in the live region.
// The region only changes when the text does, so a redraw with the same
// values isn't read out again.
function showKeyboardPoint(chart, index) {
  setActivePoint(chart, index);
  chart.keyboard = true;
  const point = chart.points()[index];
  const content = chart.content(point);
  fillTooltip(chart.tooltip, content);
  placeTooltip(chart.tooltip, point, chart.canvas.getBoundingClientRect(), chart.minX);
  chart.marker.style.left = `${chart.canvas.offsetLeft + point.x}px`;
  chart.marker.style.top = `${chart.canvas.offsetTop + point.y}px`;
  chart.marker.hidden = false;
  const text = `${[content.label, ...content.lines.map((line) => line.text)].join(". ")}.`;
  if (chart.announcer.textContent !== text) chart.announcer.textContent = text;
}

// After a redraw, keep the active maturity if it's still plotted, otherwise
// clamp to the new points; a keyboard tooltip follows with fresh values.
function syncKeyboardPoint(chart) {
  const points = chart.points();
  if (!points.length) {
    chart.activeIndex = null;
    chart.activeKey = null;
    if (chart.keyboard) hideKeyboardPoint(chart);
    return;
  }
  if (chart.activeIndex !== null) {
    const same = points.findIndex((point) => point.key === chart.activeKey);
    setActivePoint(chart, same >= 0 ? same : Math.min(chart.activeIndex, points.length - 1));
  }
  if (chart.keyboard) showKeyboardPoint(chart, chart.activeIndex);
}

function renderCharts() {
  renderChart();
  renderYieldChart();
  if (state.historyChart) renderHistoryChart();
  syncKeyboardPoint(charts.price);
  syncKeyboardPoint(charts.yield);
}

const KEY_STEPS = { ArrowLeft: -1, ArrowRight: 1 };

function handleChartKey(chart, event) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const points = chart.points();
  if (!points.length) return;
  const last = points.length - 1;
  let index;
  if (event.key === "Escape") {
    if (!chart.keyboard) return;
    event.preventDefault();
    hideKeyboardPoint(chart);
    return;
  } else if (event.key === "Home") {
    index = 0;
  } else if (event.key === "End") {
    index = last;
  } else if (event.key in KEY_STEPS) {
    index = chart.activeIndex === null
      ? 0
      : Math.min(Math.max(chart.activeIndex + KEY_STEPS[event.key], 0), last);
  } else if (event.key === "Enter" || event.key === " ") {
    // Select the active point, after opening it if no point is active yet.
    // A held key repeats; only its first press toggles the selection.
    event.preventDefault();
    if (event.repeat) return;
    showKeyboardPoint(chart, chart.activeIndex ?? 0);
    selectPoint(points[chart.activeIndex]);
    return;
  } else {
    return;
  }
  event.preventDefault();
  showKeyboardPoint(chart, index);
}

// A point plotted from the day on screen selects its maturity; one listed
// only on the comparison day can't be selected.
function selectPoint(point) {
  if (point?.current) toggleSelection(point.key);
}

// The index of the point nearest the pointer across, or null when none is
// within 35px of it.
function nearestPointIndex(chart, event) {
  const points = chart.points();
  if (!points.length) return null;
  const x = event.clientX - chart.canvas.getBoundingClientRect().left;
  const index = points.reduce((best, point, candidate) =>
    Math.abs(point.x - x) < Math.abs(points[best].x - x) ? candidate : best, 0);
  return Math.abs(points[index].x - x) > 35 ? null : index;
}

Object.values(charts).forEach((chart) => {
  chart.canvas.addEventListener("pointermove", (event) => {
    const points = chart.points();
    if (!points.length) return;
    const index = nearestPointIndex(chart, event);
    // The pointer takes over from the keyboard; arrow keys go on from its point.
    if (chart.keyboard) endKeyboardPoint(chart);

    if (index === null) {
      chart.tooltip.hidden = true;
      return;
    }

    const nearest = points[index];
    setActivePoint(chart, index);
    fillTooltip(chart.tooltip, chart.content(nearest));
    placeTooltip(chart.tooltip, nearest, chart.canvas.getBoundingClientRect(), chart.minX);
  });

  // A click or tap on a point selects its maturity, or clears it if selected.
  chart.canvas.addEventListener("click", (event) => {
    const index = nearestPointIndex(chart, event);
    if (index !== null) selectPoint(chart.points()[index]);
  });

  chart.canvas.addEventListener("pointerleave", () => {
    hideKeyboardPoint(chart);
  });

  chart.canvas.addEventListener("keydown", (event) => handleChartKey(chart, event));

  // A click focuses the canvas too, but only keyboard focus opens a tooltip.
  chart.canvas.addEventListener("focus", () => {
    if (!chart.canvas.matches(":focus-visible") || !chart.points().length) return;
    showKeyboardPoint(chart, chart.activeIndex ?? 0);
  });

  chart.canvas.addEventListener("blur", () => {
    hideKeyboardPoint(chart);
  });
});

// The yield period a link asks for, or daily with a notice for one that isn't
// a period. Doesn't redraw; the caller renders next.
function applyLinkPeriod(params) {
  const requested = params.get("period");
  if (requested !== null && Object.hasOwn(YIELD_PERIODS, requested)) {
    state.yieldPeriod = requested;
  } else {
    state.yieldPeriod = "daily";
    if (requested !== null) {
      addNotice("That yield period is not 1D, 30D or 365D. Showing daily yields.");
    }
  }
  markYieldPeriod();
}

// A link date as the notices name it: its day, or as given if it isn't one.
function linkDayText(day) {
  return Number.isNaN(parseMarketDate(day).getTime()) ? day : formatDay(day);
}

// Say which of a link's dates wait for the archive, and that they will open.
function pendingLinkNotice({ date, compare }) {
  const dateText = date && linkDayText(date);
  const compareText = compare && linkDayText(compare);
  if (date && compare) {
    return `The archive could not be read, so the close of ${dateText} and its ` +
      `comparison with the close of ${compareText} are not open yet. Showing live ` +
      "data; they will open once the archive can be read.";
  }
  if (date) {
    return `The archive could not be read, so the close of ${dateText} is not open ` +
      "yet. Showing live data; it will open once the archive can be read.";
  }
  return `The archive could not be read, so the comparison with the close of ` +
    `${compareText} is not shown yet. It will appear once the archive can be read.`;
}

// Apply the comparison a link asks for, once the archive's dates are known,
// and return the view date it asks for: an archived close, or null for live.
// Dates that aren't archived fall back with a notice. While the history index
// has never been read, well-formed dates can't be checked yet: they wait in
// state.pendingLink, and the address, for the first read that succeeds.
function applyLinkDates(params) {
  // The entry this link names replaces whatever another one waited for.
  state.pendingLink = null;
  state.linkRequestId += 1;
  const requestedCompare = params.get("compare");
  const requested = params.get("date");
  if (state.historyIndexReadAt === null) {
    const pending = {
      date: requested && HISTORY_DATE.test(requested) ? requested : null,
      compare: requestedCompare && HISTORY_DATE.test(requestedCompare) ? requestedCompare : null,
    };
    if (pending.date || pending.compare) state.pendingLink = pending;
  }
  const waiting = state.pendingLink;

  const compare = requestedCompare && state.historyDays.includes(requestedCompare)
    ? requestedCompare
    : null;
  if (requestedCompare && !compare && !waiting?.compare) {
    addNotice(
      HISTORY_DATE.test(requestedCompare)
        ? `No archived close for ${requestedCompare} to compare with.`
        : "That comparison date is not in the archive.",
    );
  }
  // Checked against the view's date once that has rendered.
  if (compare !== state.compareDate) setCompare(compare);
  else updateCompareUrl();

  if (requested && state.historyDays.includes(requested)) return requested;
  if (requested && !waiting?.date) {
    addNotice(
      HISTORY_DATE.test(requested)
        ? `No archived close for ${requested}. Showing live data.`
        : "That date is not in the archive. Showing live data.",
    );
  }
  if (waiting) addNotice(pendingLinkNotice(waiting));
  return null;
}

// Drop a link's waiting dates because the user moved elsewhere, such as to
// live data or a comparison, and take them out of the address. A market,
// maturity or period change keeps them.
function cancelPendingLink() {
  state.linkRequestId += 1;
  // A waiting close still loading is dropped before it can render, and the
  // view on screen stays, with an address that names neither it nor the
  // comparison that was to follow it.
  if (state.linkLoad !== null && state.linkLoad === state.requestId) {
    state.requestId += 1;
    state.viewDate = state.renderedDate;
    elements.refreshButton.classList.remove("is-loading");
    elements.refreshButton.disabled = false;
    renderViewState();
    updateCompareUrl();
    renderShareLink();
  }
  state.linkLoad = null;
  if (!state.pendingLink) return;
  state.pendingLink = null;
  updateUrlParam("date", state.renderedDate);
  updateCompareUrl();
}

// Once the history index has been read, open what a link waited for in
// place, as the link would have: its close, without a history entry and with
// the market, maturity and period on screen, then its comparison. A date the
// index doesn't list, or a close that can't be loaded, falls back as a link's
// does. A move the user makes before it is on screen stops it.
async function openPendingLink() {
  const pending = state.pendingLink;
  if (!pending) return;
  state.pendingLink = null;
  const request = ++state.linkRequestId;
  hideNotice();

  const date = pending.date && state.historyDays.includes(pending.date) ? pending.date : null;
  if (date) {
    const load = loadView(date, { keepSelection: true });
    state.linkLoad = state.requestId;
    await load;
    if (state.linkLoad === state.requestId) state.linkLoad = null;
    // A move the user makes, or another entry, stops the link. A close that
    // can't be loaded before any view has rendered falls back to live data in
    // a load of its own, which is not a move: the comparison still follows,
    // as a fresh link's does.
    if (request !== state.linkRequestId) return;
  } else if (pending.date) {
    addNotice(`No archived close for ${pending.date}. Showing live data.`);
    renderViewState();
  }

  if (!pending.compare) return;
  const compare = state.historyDays.includes(pending.compare) ? pending.compare : null;
  const reference = referenceDate();
  if (!compare) {
    addNotice(`No archived close for ${pending.compare} to compare with.`);
  } else if (reference && !(compare < reference)) {
    addNotice(
      `The close of ${formatDay(compare)} is not earlier than ` +
      `${formatDay(reference)}, so the comparison is off.`,
    );
  } else {
    setCompare(compare);
    return;
  }
  updateCompareUrl();
}

// Back and Forward restore an entry's address; show what it names in place,
// as a fresh link would, without adding an entry. A close already loaded is
// reused, and one that can't be loaded falls back as a link's does.
window.addEventListener("popstate", async () => {
  // A link to a fragment, such as the skip link, and Back or Forward over
  // one change only the fragment: the view, its notice and any move still
  // loading stay as they are.
  if (window.location.search === state.shownSearch) return;
  state.shownSearch = window.location.search;
  // A move still loading is abandoned for the entry the browser went to.
  state.navigation = null;
  hideNotice();
  const params = new URLSearchParams(window.location.search);
  applyLinkPeriod(params);

  // The maturity applies as the view renders, if it is listed then, with a
  // notice as for a link.
  const maturity = params.get("maturity");
  if (maturity === null) updateSelection(null);
  state.requestedMaturity = maturity;
  // The market switches at once, with its data, so nothing drawn while the
  // view loads mixes two markets.
  if (state.snapshot) {
    const market = params.get("market")?.toUpperCase();
    const restored = state.snapshot.markets[market] ? market : state.snapshot.default_market;
    if (restored !== state.marketKey) selectMarket(restored);
  }

  const date = applyLinkDates(params);
  if (state.snapshot && date === state.viewDate && date === state.renderedDate) {
    renderSnapshot(state.snapshot);
    renderViewState();
  } else {
    let reached = await loadView(date);
    // A close that can't be loaded any more falls back to live, as its link would.
    if (reached === false && date) reached = await loadView(null);
    // With nothing loadable, the view on screen stays, shown with the entry's
    // market, maturity and period so the address matches it.
    if (reached === false && state.snapshot) {
      renderSnapshot(state.snapshot);
      renderViewState();
    }
  }
  // Focus left on a link or point that was redrawn returns to the charts.
  if (focusLost()) elements.curveTitle.focus({ preventScroll: true });
});

async function init() {
  const params = new URLSearchParams(window.location.search);
  // The yield period applies before anything renders.
  applyLinkPeriod(params);
  state.requestedMaturity = params.get("maturity");

  await loadHistoryIndex();
  loadView(applyLinkDates(params));
  // The poll only refreshes the live view; a past close stays until the user
  // leaves it. The history index is read again on any view once it is stale.
  state.refreshTimer = window.setInterval(() => {
    if (!state.viewDate) loadView(null);
    refreshHistoryIndex();
  }, 60_000);
  // A tab coming back, such as a laptop waking, catches up at once.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") refreshHistoryIndex();
  });
}

init();
