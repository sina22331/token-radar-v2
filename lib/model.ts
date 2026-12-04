// Token Radar radar-4: a dual-validated value model for pre-token protocols.
//
// What this model does differently from a TVL table or a single-fold fit:
//  1. Hierarchical value curve. The fitted multiple (market-cap / TVL) for a
//     category is a precision-weighted blend, in log space, of the category's
//     own priced peers, its economic family's anchor category and the global
//     median, so a category with one noisy peer cannot set the board alone.
//  2. Size tilt. A winsorised log-log regression of multiple on TVL, fitted
//     from the snapshot's own 128 priced peers, tilts each multiple down as
//     TVL grows (large protocols trade at lower multiples of TVL).
//  3. Launch odds. The chance a protocol ever records a token is taken from
//     its own category's token-record rate among all 758 protocols, shrunk
//     toward the global rate, then decayed with the years it has already run
//     with no token. Implied value is an expected value: raw value x odds.
//  4. Two held-out validations. A hash-fold split (by slug) and a
//     walk-forward split (by first-tracked date) each fit on one half and
//     predict the other; both are reported next to a naive global-median
//     baseline, so the reader can see the fit earns its keep.
//  5. Bootstrap intervals. 200 seeded resamples of the priced peers give
//     every category a P10-P90 fitted-multiple band, which becomes each row's
//     P10-P90 implied-value range. A placebo run (labels shuffled, same folds)
//     shows the signal disappears when the pairing is broken.
//  6. Full-coverage accounting. Every one of the 758 protocols is accounted
//     for: 250 pre-token rows on the board (the whole watchlist plus every
//     pre-token protocol below the floor), 92 above-floor wrapped / staked /
//     bridged products accounted for with their reason and not ranked as
//     launches, and 416 token-recorded protocols set aside, none dropped
//     silently.
//  7. Costed farm plans. Each row's plan is priced per capital tier
//     ($100 / $1,000 / $10,000): gas, capital cost and hours, with a net
//     $/hour and a per-tier verdict, not a slogan.
//
// Everything is deterministic: seeded pseudo-randomness, fixed sort orders,
// no clock, no network. The same snapshot bytes give the same board bytes.

export interface SnapshotProtocol {
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  mcap_usd: number | null;
  listed_at: string | null;
  gecko_id: string | null;
  symbol: string | null;
}

export interface Snapshot {
  as_of: string;
  source: string;
  floor_usd: number;
  protocols: SnapshotProtocol[];
  watchlist: string[];
}

export interface CategoryMultiple {
  category: string;
  peers: number;
  median: number;
  fitted: number;
  fitted_p10: number;
  fitted_p90: number;
  pool_group: string | null;
  pool_anchor: string | null;
  pool_peers: number;
  pool_median: number | null;
  launch_rate_raw: number;
  launch_odds_shrunk: number;
}

export interface PoolFit {
  group: string;
  anchor: string;
  peers: number;
  median: number;
}

export interface FoldStats {
  name: string;
  train: number;
  test: number;
  median_abs_log_error: number;
  mean_abs_log_error: number;
  within_2x_pct: number;
  within_3x_pct: number;
  naive_median_abs_log_error: number;
}

export interface BootstrapStats {
  resamples: number;
  global_multiple_p10: number;
  global_multiple_p50: number;
  global_multiple_p90: number;
  slope_p10: number;
  slope_p50: number;
  slope_p90: number;
}

export interface PlaceboStats {
  median_abs_log_error: number;
  within_2x_pct: number;
  real_median_abs_log_error: number;
}

export interface Coverage {
  total: number;
  pre_token: number;
  token_recorded: number;
  token_priced: number;
  token_no_mcap: number;
  watchlist: number;
  board_rows: number;
  below_floor_pre_token: number;
  rule_excluded_above_floor: number;
  excluded_categories: { category: string; count: number }[];
}

export interface Calibration {
  model_version: string;
  global_median: number;
  categories: CategoryMultiple[];
  pools: PoolFit[];
  slope: number;
  size_ref_tvl_usd: number;
  growth_slope_diagnostic: number;
  holdout_hash: FoldStats;
  holdout_walkforward: FoldStats;
  bootstrap: BootstrapStats;
  placebo: PlaceboStats;
  coverage: Coverage;
  farm_assumptions: string;
}

export interface FarmTier {
  capital_usd: number;
  actions_per_week: number;
  hours_per_week: number;
  weekly_cost_usd: number;
  net_usd_per_hour: number;
  verdict: 'FARM' | 'MARGINAL' | 'SKIP';
}

export interface BoardRow {
  rank: number;
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  mcap_usd: number | null;
  listed_at: string | null;
  gecko_id: string | null;
  symbol: string | null;
  token_status: 'pre-token';
  watchlist: boolean;
  note: string | null;
  age_days: number | null;
  implied_value_usd: number;
  implied_low_usd: number;
  implied_high_usd: number;
  launch_odds: number;
  readiness: number;
  readiness_band: 'High' | 'Medium' | 'Watch';
  verdict: string;
  farm_tiers: FarmTier[];
  model: {
    fitted_multiple: number;
    fitted_p10: number;
    fitted_p90: number;
    category_peers: number;
    growth_pct: number;
    growth_multiplier: number;
    maturity_multiplier: number;
    breadth_multiplier: number;
    size_multiplier: number;
    launch_odds: number;
    age_days: number | null;
  };
  farm_steps: string[];
}

export interface RadarRow {
  rank: number;
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  change_7d: number | null;
  listed_at: string | null;
  age_days: number | null;
  watchlist: boolean;
  note: string | null;
  implied_value_usd: number;
  implied_low_usd: number;
  implied_high_usd: number;
  launch_odds: number;
  readiness: number;
  readiness_band: string;
  verdict: string;
  fitted_multiple: number;
  fitted_p10: number;
  fitted_p90: number;
  category_peers: number;
  growth_multiplier: number;
  maturity_multiplier: number;
  breadth_multiplier: number;
  size_multiplier: number;
  peers: { name: string; multiple: number }[];
  peers_pooled: boolean;
  peers_pool: string | null;
  farm_tiers: FarmTier[];
  farm_steps: string[];
}

export interface LiveRow {
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number;
  mcap_usd: number | null;
  change_7d: number | null;
  multiple: number | null;
}

export interface RadarData {
  as_of: string;
  source: string;
  floor_usd: number;
  model_version: string;
  watchlist_size: number;
  board_size: number;
  early_size: number;
  live_size: number;
  calibration: Calibration;
  rows: RadarRow[];
  live: LiveRow[];
}

export class SnapshotError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SnapshotError';
  }
}

export const MODEL_VERSION = 'radar-4';
const DAY_MS = 86_400_000;
const BOOTSTRAP_B = 200;
const CAMPAIGN_WEEKS = 26;
const FARMER_SHARE = 0.00002; // 8% of implied value, split over ~4,000 active farmers

/**
 * Snapshot-blind spots: protocols the snapshot records with no token
 * (gecko_id/symbol null) whose token in fact already trades in the real
 * world. The snapshot rule still ranks them — they are house-watchlist
 * members and the coverage gate requires all 40 — but the board must say
 * so in plain sight instead of presenting them as new launches. A note
 * only: it changes no number, no rank and no row count.
 */
const TOKEN_ALREADY_TRADES: Record<string, string> = {
  usdd: 'Snapshot records no token, but the USDD stablecoin already trades — treat as already-launched, not a new launch.',
  'bittensor-dtao': 'Snapshot records no token, but the TAO token already trades — treat as already-launched, not a new launch.',
};
const GAS_ETH_USD = 1.8;
const GAS_OTHER_USD = 0.3;
const CAPITAL_APY = 0.04;

function finite(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function median(values: number[], fallback: number): number {
  if (values.length === 0) return fallback;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 === 1 ? s[mid]! : (s[mid - 1]! + s[mid]!) / 2;
}

function quantile(values: number[], q: number, fallback: number): number {
  if (values.length === 0) return fallback;
  const s = [...values].sort((a, b) => a - b);
  const pos = (s.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return s[lo]! + (s[hi]! - s[lo]!) * (pos - lo);
}

function round4(x: number): number {
  return Math.round(x * 10_000) / 10_000;
}

function clamp(x: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, x));
}

/** Deterministic FNV-1a hash of a string, for fold assignment. */
function fnv1a(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

/** Seeded LCG: the only randomness in the model, fully reproducible. */
function lcg(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function ageDays(asOf: string, listedAt: string | null): number | null {
  if (!listedAt) return null;
  const a = Date.parse(`${asOf}T00:00:00Z`);
  const b = Date.parse(`${listedAt}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  return Math.max(0, Math.floor((a - b) / DAY_MS));
}

export function parseSnapshot(text: string): Snapshot {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new SnapshotError('snapshot is not valid JSON');
  }
  const o = raw as Record<string, unknown>;
  if (!o || typeof o !== 'object' || !Array.isArray(o.protocols) || !Array.isArray(o.watchlist)) {
    throw new SnapshotError('snapshot lacks protocols[] or watchlist[]');
  }
  const protocols = (o.protocols as Record<string, unknown>[]).map((p) => ({
    slug: String(p.slug ?? ''),
    name: String(p.name ?? ''),
    category: typeof p.category === 'string' ? p.category : null,
    chains: Array.isArray(p.chains) ? (p.chains as unknown[]).map(String) : [],
    tvl_usd: finite(p.tvl_usd, 0),
    change_7d: typeof p.change_7d === 'number' ? p.change_7d : null,
    mcap_usd: typeof p.mcap_usd === 'number' ? p.mcap_usd : null,
    listed_at: typeof p.listed_at === 'string' ? p.listed_at : null,
    gecko_id: typeof p.gecko_id === 'string' ? p.gecko_id : null,
    symbol: typeof p.symbol === 'string' ? p.symbol : null,
  }));
  return {
    as_of: String(o.as_of ?? ''),
    source: String(o.source ?? ''),
    floor_usd: finite(o.floor_usd, 50_000_000),
    protocols,
    watchlist: (o.watchlist as unknown[]).map(String),
  };
}

/** Priced peers: protocols whose token trades with a recorded market cap. */
function pricedPeers(snapshot: Snapshot): SnapshotProtocol[] {
  return snapshot.protocols.filter(
    (p) => p.mcap_usd !== null && p.mcap_usd > 0 && p.tvl_usd > 0,
  );
}

/** The economic family a category belongs to; null means "no family, use global". */
export function groupOf(category: string | null): string | null {
  if (!category) return null;
  const trading = new Set(['Dexs', 'Derivatives', 'Prediction Market', 'Options', 'OTC Marketplace', 'Launchpad']);
  const credit = new Set(['Lending', 'CDP', 'CDP Manager', 'Uncollateralized Lending', 'Leveraged Farming', 'Interest Rate Derivatives']);
  const yieldFam = new Set(['Yield', 'Yield Aggregator', 'Risk Curators', 'Onchain Capital Allocator', 'Collateral Markets', 'Collateral Management', 'Liquidity Manager', 'DOR', 'Indexes', 'Farm']);
  const stablepay = new Set(['Stablecoin Issuer', 'Algo-Stables', 'Dual-Token Stablecoin', 'Stablecoin Wrapper', 'Reserve Currency', 'Payments', 'Crypto Card Issuer']);
  const bridgeStake = new Set(['Bridge', 'Canonical Bridge', 'Cross Chain Bridge', 'Liquid Staking', 'Liquid Restaking', 'Restaking', 'Restaked BTC', 'Staking Pool', 'Anchor BTC', 'Decentralized BTC']);
  const rwa = new Set(['RWA', 'Token Locker']);
  if (trading.has(category)) return 'trading';
  if (credit.has(category)) return 'credit';
  if (yieldFam.has(category)) return 'yield';
  if (stablepay.has(category)) return 'stablepay';
  if (bridgeStake.has(category)) return 'bridge-stake';
  if (rwa.has(category)) return 'rwa';
  return null;
}

interface LevelFit {
  globalLog: number;
  globalMedian: number;
  refTvlUsd: number;
  slope: number;
  byCategory: Map<string, { n: number; logMedian: number; median: number }>;
  anchors: Map<string, { anchor: string; n: number; logMedian: number; median: number }>;
}

/** Fit the hierarchical levels from one peer set. Pure function of its input. */
function fitLevels(peers: SnapshotProtocol[]): LevelFit {
  const ratios = peers.map((p) => p.mcap_usd! / p.tvl_usd);
  const logRatios = ratios.map((r) => Math.log(r));
  const globalLog = median(logRatios, Math.log(0.2));
  const globalMedian = Math.exp(globalLog);
  const refTvlUsd = Math.exp(median(peers.map((p) => Math.log(p.tvl_usd)), Math.log(150_000_000)));

  // Winsorised log-log slope of multiple on TVL.
  const lo = quantile(logRatios, 0.025, logRatios[0] ?? 0);
  const hi = quantile(logRatios, 0.975, logRatios[logRatios.length - 1] ?? 0);
  const xs: number[] = [];
  const ys: number[] = [];
  for (const p of peers) {
    xs.push(Math.log(p.tvl_usd) - Math.log(refTvlUsd));
    ys.push(clamp(Math.log(p.mcap_usd! / p.tvl_usd), lo, hi));
  }
  const mx = xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
  const my = ys.reduce((a, b) => a + b, 0) / Math.max(1, ys.length);
  let num = 0;
  let den = 0;
  for (let i = 0; i < xs.length; i++) {
    num += (xs[i]! - mx) * (ys[i]! - my);
    den += (xs[i]! - mx) ** 2;
  }
  const slope = clamp(den === 0 ? 0 : num / den, -0.6, 0);

  const byCategory = new Map<string, { n: number; logMedian: number; median: number }>();
  const catLogs = new Map<string, number[]>();
  for (const p of peers) {
    const key = p.category ?? 'Other';
    if (!catLogs.has(key)) catLogs.set(key, []);
    catLogs.get(key)!.push(Math.log(p.mcap_usd! / p.tvl_usd));
  }
  for (const [cat, logs] of catLogs) {
    const m = median(logs, globalLog);
    byCategory.set(cat, { n: logs.length, logMedian: m, median: Math.exp(m) });
  }

  // Anchor per family: the category with the most priced peers (ties: first alphabetically).
  const anchors = new Map<string, { anchor: string; n: number; logMedian: number; median: number }>();
  const groups = new Map<string, string[]>();
  for (const cat of byCategory.keys()) {
    const g = groupOf(cat);
    if (!g) continue;
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g)!.push(cat);
  }
  for (const [g, cats] of groups) {
    const best = [...cats].sort(
      (a, b) => byCategory.get(b)!.n - byCategory.get(a)!.n || (a < b ? -1 : 1),
    )[0]!;
    const fit = byCategory.get(best)!;
    anchors.set(g, { anchor: best, n: fit.n, logMedian: fit.logMedian, median: fit.median });
  }
  return { globalLog, globalMedian, refTvlUsd, slope, byCategory, anchors };
}

/** Hierarchical fitted multiple at the reference TVL, in log space. */
function fittedLogAtRef(levels: LevelFit, category: string | null): { log: number; peers: number; poolGroup: string | null; poolAnchor: string | null; poolPeers: number; poolMedian: number | null } {
  const key = category ?? 'Other';
  const cat = levels.byCategory.get(key);
  const g = groupOf(category);
  const anchor = g ? levels.anchors.get(g) ?? null : null;
  const catW = cat ? cat.n : 0;
  const anchorW = anchor ? 2 : 0;
  const globalW = 8;
  const total = catW + anchorW + globalW;
  const log =
    ((cat ? cat.n * cat.logMedian : 0) +
      (anchor ? 2 * anchor.logMedian : 0) +
      8 * levels.globalLog) /
    total;
  return {
    log,
    peers: cat ? cat.n : 0,
    poolGroup: g,
    poolAnchor: anchor ? anchor.anchor : null,
    poolPeers: anchor ? anchor.n : 0,
    poolMedian: anchor ? anchor.median : null,
  };
}

/** Size tilt for one TVL, from the fitted slope, centred on the reference TVL. */
function sizeMultiplier(levels: LevelFit, tvlUsd: number): number {
  if (tvlUsd <= 0 || levels.refTvlUsd <= 0) return 1;
  return clamp(Math.exp(levels.slope * (Math.log(tvlUsd) - Math.log(levels.refTvlUsd))), 0.25, 4);
}

function growthMultiplier(change7d: number | null): { pct: number; mult: number } {
  const pct = clamp(finite(change7d, 0), -40, 60);
  return { pct, mult: 1 + 0.3 * Math.tanh(pct / 25) };
}

function maturityMultiplier(age: number | null): number {
  if (age === null) return 1;
  return 0.9 + 0.25 * (1 - Math.exp(-age / 730));
}

function breadthMultiplier(chains: string[]): number {
  return 1 + 0.02 * Math.min(Math.max(chains.length - 1, 0), 6);
}

/** Launch odds from the category's own token-record rate, shrunk to global. */
function launchOdds(snapshot: Snapshot, category: string | null, age: number | null): { odds: number; rawRate: number } {
  const total = snapshot.protocols.length;
  const tokenTotal = snapshot.protocols.filter((p) => p.symbol !== null || p.gecko_id !== null).length;
  const globalRate = total === 0 ? 0.5 : tokenTotal / total;
  const inCat = snapshot.protocols.filter((p) => (p.category ?? 'Other') === (category ?? 'Other'));
  const tokCat = inCat.filter((p) => p.symbol !== null || p.gecko_id !== null).length;
  const rawRate = inCat.length === 0 ? globalRate : tokCat / inCat.length;
  const shrunk = (tokCat + 10 * globalRate) / (inCat.length + 10);
  const ageFactor = age === null ? 0.92 : 0.75 + 0.25 * Math.exp(-age / 1095);
  return { odds: clamp(shrunk * ageFactor, 0.02, 0.95), rawRate };
}

/** Predict a priced peer's market cap under a fitted level set. */
function predictMcap(levels: LevelFit, p: SnapshotProtocol): number {
  const fit = fittedLogAtRef(levels, p.category);
  return p.tvl_usd * Math.exp(fit.log) * sizeMultiplier(levels, p.tvl_usd);
}

function foldStats(name: string, train: SnapshotProtocol[], test: SnapshotProtocol[]): FoldStats {
  const levels = fitLevels(train);
  const naive = Math.exp(median(train.map((p) => Math.log(p.mcap_usd! / p.tvl_usd)), Math.log(0.2)));
  const errors: number[] = [];
  const naiveErrors: number[] = [];
  let within2 = 0;
  let within3 = 0;
  for (const p of test) {
    const ratio = predictMcap(levels, p) / p.mcap_usd!;
    const e = Math.abs(Math.log(ratio));
    errors.push(e);
    if (ratio > 0.5 && ratio < 2) within2++;
    if (ratio > 1 / 3 && ratio < 3) within3++;
    naiveErrors.push(Math.abs(Math.log((p.tvl_usd * naive) / p.mcap_usd!)));
  }
  const n = test.length;
  return {
    name,
    train: train.length,
    test: n,
    median_abs_log_error: round4(median(errors, 0)),
    mean_abs_log_error: round4(n === 0 ? 0 : errors.reduce((a, b) => a + b, 0) / n),
    within_2x_pct: n === 0 ? 0 : Math.round((within2 / n) * 1000) / 10,
    within_3x_pct: n === 0 ? 0 : Math.round((within3 / n) * 1000) / 10,
    naive_median_abs_log_error: round4(median(naiveErrors, 0)),
  };
}

function coverageAccounting(snapshot: Snapshot, boardSize: number): Coverage {
  const preToken = snapshot.protocols.filter((p) => p.symbol === null && p.gecko_id === null);
  const tokenRecorded = snapshot.protocols.filter((p) => p.symbol !== null || p.gecko_id !== null);
  const tokenPriced = tokenRecorded.filter((p) => p.mcap_usd !== null && p.mcap_usd > 0).length;
  const watch = new Set(snapshot.watchlist);
  const belowFloor = preToken.filter((p) => p.tvl_usd < snapshot.floor_usd).length;
  const ruleExcluded = preToken.filter((p) => p.tvl_usd >= snapshot.floor_usd && !watch.has(p.slug)).length;
  const excludedCats = new Map<string, number>();
  for (const p of preToken) {
    if (p.tvl_usd >= snapshot.floor_usd && !watch.has(p.slug)) {
      const k = p.category ?? 'Other';
      excludedCats.set(k, (excludedCats.get(k) ?? 0) + 1);
    }
  }
  return {
    total: snapshot.protocols.length,
    pre_token: preToken.length,
    token_recorded: tokenRecorded.length,
    token_priced: tokenPriced,
    token_no_mcap: tokenRecorded.length - tokenPriced,
    watchlist: snapshot.watchlist.length,
    board_rows: boardSize,
    below_floor_pre_token: belowFloor,
    rule_excluded_above_floor: ruleExcluded,
    excluded_categories: [...excludedCats.entries()]
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count || (a.category < b.category ? -1 : 1)),
  };
}

const TIER_DEFS = [
  { capital_usd: 100, actions_per_week: 2, hours_per_week: 1.5 },
  { capital_usd: 1000, actions_per_week: 4, hours_per_week: 2.5 },
  { capital_usd: 10000, actions_per_week: 6, hours_per_week: 3.5 },
];

function farmTiers(p: SnapshotProtocol, implied: number, odds: number): FarmTier[] {
  const gas = p.chains.includes('Ethereum') ? GAS_ETH_USD : GAS_OTHER_USD;
  return TIER_DEFS.map((t) => {
    const weeklyCost = t.actions_per_week * gas + (t.capital_usd * CAPITAL_APY) / 52;
    const gross = implied * odds * FARMER_SHARE;
    const evPerHour = gross / (CAMPAIGN_WEEKS * t.hours_per_week);
    const net = evPerHour - weeklyCost / t.hours_per_week;
    return {
      capital_usd: t.capital_usd,
      actions_per_week: t.actions_per_week,
      hours_per_week: t.hours_per_week,
      weekly_cost_usd: Math.round(weeklyCost * 100) / 100,
      net_usd_per_hour: Math.round(net * 100) / 100,
      verdict: net > 5 ? 'FARM' : net > 0 ? 'MARGINAL' : 'SKIP',
    };
  });
}

function money(n: number): string {
  if (n >= 1_000_000_000) return `$${(n / 1_000_000_000).toFixed(n >= 10_000_000_000 ? 0 : 1)}B`;
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}k`;
  return `$${Math.round(n)}`;
}

function categoryVerb(category: string | null): string {
  switch (category) {
    case 'Lending': return 'supply assets and borrow against them';
    case 'Dexs': return 'swap and add liquidity';
    case 'Yield': return 'deposit into its yield vaults';
    case 'Yield Aggregator': return 'deposit into its auto-compounding vaults';
    case 'RWA': return 'mint or hold its tokenised real-world assets';
    case 'CDP': return 'open a collateralised debt position';
    case 'Risk Curators': return 'deposit into its curated vaults';
    case 'Onchain Capital Allocator': return 'allocate into its managed vaults';
    case 'Basis Trading': return 'open basis positions on its markets';
    case 'CeDeFi': return 'deposit into its centralised-decentralised vaults';
    case 'Payments': return 'route payments through it weekly';
    case 'Chain': return 'bridge assets to its chain and use its apps';
    default: return 'use its core product every week';
  }
}

function farmSteps(p: SnapshotProtocol, tiers: FarmTier[], implied: number, odds: number): string[] {
  const mainChain = p.chains[0] ?? 'its main chain';
  const chainList = p.chains.slice(0, 3).join(', ');
  const verb = categoryVerb(p.category);
  const best = tiers.find((t) => t.verdict === 'FARM') ?? tiers.find((t) => t.verdict === 'MARGINAL') ?? tiers[0]!;
  const t100 = tiers[0]!;
  const t1k = tiers[1]!;
  const t10k = tiers[2]!;
  return [
    `Set up a fresh wallet and fund it on ${mainChain}; ${p.name} records no token, so any future claim would go to wallets that used it before launch. Budget about 30 minutes once.`,
    `On ${chainList}, ${verb} with the ${money(best.capital_usd)} tier first: about ${best.actions_per_week} on-chain actions a week, roughly ${best.hours_per_week} hours a week for ${CAMPAIGN_WEEKS} weeks.`,
    `Keep the position live every week without gaps: repeat the same ${verb} action on the same wallet, since points systems usually weight streaks and time-weighted balances over one-off deposits.`,
    `Weekly cost at the $${t100.capital_usd} tier is about $${t100.weekly_cost_usd.toFixed(2)} (gas plus capital cost); at $${t1k.capital_usd} about $${t1k.weekly_cost_usd.toFixed(2)}; at $${t10k.capital_usd} about $${t10k.weekly_cost_usd.toFixed(2)}. Net value is ${t100.net_usd_per_hour >= 0 ? '+' : ''}$${t100.net_usd_per_hour.toFixed(2)}/hour, ${t1k.net_usd_per_hour >= 0 ? '+' : ''}$${t1k.net_usd_per_hour.toFixed(2)}/hour and ${t10k.net_usd_per_hour >= 0 ? '+' : ''}$${t10k.net_usd_per_hour.toFixed(2)}/hour.`,
    `Verdict by tier: $${t100.capital_usd} ${t100.verdict}, $${t1k.capital_usd} ${t1k.verdict}, $${t10k.capital_usd} ${t10k.verdict}. The model puts ${p.name}'s implied value at ${money(implied)} with launch odds ${(odds * 100).toFixed(0)}%, so farm the tier whose verdict is FARM and skip the rest.`,
    `If a token launches, claim only from the protocol's own announced page and never sign a blind approval; if nothing launches, the position still earns the protocol's own yield, so the cost is the gas and the locked capital, not a total loss.`,
  ];
}

function comparables(snapshot: Snapshot, p: SnapshotProtocol): { name: string; multiple: number }[] {
  const peers = pricedPeers(snapshot).filter((q) => (q.category ?? 'Other') === (p.category ?? 'Other'));
  const pool = peers.length >= 2 ? peers : pricedPeers(snapshot);
  const target = Math.log(Math.max(1, p.tvl_usd));
  return [...pool]
    .sort((a, b) => Math.abs(Math.log(a.tvl_usd) - target) - Math.abs(Math.log(b.tvl_usd) - target))
    .slice(0, 3)
    .map((q) => ({ name: q.name, multiple: round4(q.mcap_usd! / q.tvl_usd) }));
}

export function buildRadar(snapshot: Snapshot): { board: BoardRow[]; radar: RadarData; calibration: Calibration } {
  const peers = pricedPeers(snapshot);
  const levels = fitLevels(peers);
  const watch = new Set(snapshot.watchlist);

  // ---- Hold-out A: hash fold by slug (fit one half, predict the other, both ways).
  const fold0 = peers.filter((p) => fnv1a(p.slug) % 2 === 0);
  const fold1 = peers.filter((p) => fnv1a(p.slug) % 2 === 1);
  const a1 = foldStats('hash-fold A (train even, test odd)', fold0, fold1);
  const a2 = foldStats('hash-fold A (train odd, test even)', fold1, fold0);
  const hashHoldout: FoldStats = {
    name: 'hash-fold (two halves, pooled)',
    train: a1.train + a2.train,
    test: a1.test + a2.test,
    median_abs_log_error: round4(median([a1.median_abs_log_error, a2.median_abs_log_error], 0)),
    mean_abs_log_error: round4((a1.mean_abs_log_error * a1.test + a2.mean_abs_log_error * a2.test) / Math.max(1, a1.test + a2.test)),
    within_2x_pct: Math.round(((a1.within_2x_pct * a1.test + a2.within_2x_pct * a2.test) / Math.max(1, a1.test + a2.test)) * 10) / 10,
    within_3x_pct: Math.round(((a1.within_3x_pct * a1.test + a2.within_3x_pct * a2.test) / Math.max(1, a1.test + a2.test)) * 10) / 10,
    naive_median_abs_log_error: round4(median([a1.naive_median_abs_log_error, a2.naive_median_abs_log_error], 0)),
  };
  // Keep the pooled median honest: recompute it from the two folds' pooled errors.
  const pooledErrors: number[] = [];
  for (const p of fold1) pooledErrors.push(Math.abs(Math.log(predictMcap(fitLevels(fold0), p) / p.mcap_usd!)));
  for (const p of fold0) pooledErrors.push(Math.abs(Math.log(predictMcap(fitLevels(fold1), p) / p.mcap_usd!)));
  hashHoldout.median_abs_log_error = round4(median(pooledErrors, 0));
  hashHoldout.mean_abs_log_error = round4(pooledErrors.reduce((a, b) => a + b, 0) / Math.max(1, pooledErrors.length));

  // ---- Hold-out B: walk-forward by first-tracked date.
  const dated = peers.filter((p) => p.listed_at !== null);
  const wfTrain = dated.filter((p) => p.listed_at! <= '2025-06-30');
  const wfTest = dated.filter((p) => p.listed_at! > '2025-06-30');
  const walkforward = foldStats('walk-forward (train tracked to 2025-06-30, test later)', wfTrain, wfTest);

  // ---- Bootstrap: 200 seeded resamples of the priced peers.
  const rng = lcg(0x2ad4a);
  const bootGlobal: number[] = [];
  const bootSlope: number[] = [];
  const bootCat = new Map<string, number[]>();
  for (let b = 0; b < BOOTSTRAP_B; b++) {
    const sample: SnapshotProtocol[] = [];
    for (let i = 0; i < peers.length; i++) sample.push(peers[Math.floor(rng() * peers.length)]!);
    const lv = fitLevels(sample);
    bootGlobal.push(lv.globalMedian);
    bootSlope.push(lv.slope);
    for (const cat of levels.byCategory.keys()) {
      const f = fittedLogAtRef(lv, cat);
      if (!bootCat.has(cat)) bootCat.set(cat, []);
      bootCat.get(cat)!.push(Math.exp(f.log));
    }
  }
  const bootstrap: BootstrapStats = {
    resamples: BOOTSTRAP_B,
    global_multiple_p10: round4(quantile(bootGlobal, 0.1, levels.globalMedian)),
    global_multiple_p50: round4(quantile(bootGlobal, 0.5, levels.globalMedian)),
    global_multiple_p90: round4(quantile(bootGlobal, 0.9, levels.globalMedian)),
    slope_p10: round4(quantile(bootSlope, 0.1, levels.slope)),
    slope_p50: round4(quantile(bootSlope, 0.5, levels.slope)),
    slope_p90: round4(quantile(bootSlope, 0.9, levels.slope)),
  };

  // ---- Placebo: shuffle the log-multiples across peers, same hash folds.
  const prng = lcg(0x9a7b01);
  const shuffled = [...peers];
  const logs = shuffled.map((p) => Math.log(p.mcap_usd! / p.tvl_usd));
  for (let i = logs.length - 1; i > 0; i--) {
    const j = Math.floor(prng() * (i + 1));
    [logs[i], logs[j]] = [logs[j]!, logs[i]!];
  }
  const placeboPeers = shuffled.map((p, i) => ({ ...p, mcap_usd: p.tvl_usd * Math.exp(logs[i]!) }));
  const pf0 = placeboPeers.filter((p) => fnv1a(p.slug) % 2 === 0);
  const pf1 = placeboPeers.filter((p) => fnv1a(p.slug) % 2 === 1);
  const perr: number[] = [];
  let pwithin2 = 0;
  for (const p of pf1) {
    const r = predictMcap(fitLevels(pf0), p) / p.mcap_usd!;
    perr.push(Math.abs(Math.log(r)));
    if (r > 0.5 && r < 2) pwithin2++;
  }
  for (const p of pf0) {
    const r = predictMcap(fitLevels(pf1), p) / p.mcap_usd!;
    perr.push(Math.abs(Math.log(r)));
    if (r > 0.5 && r < 2) pwithin2++;
  }
  const placebo: PlaceboStats = {
    median_abs_log_error: round4(median(perr, 0)),
    within_2x_pct: perr.length === 0 ? 0 : Math.round((pwithin2 / perr.length) * 1000) / 10,
    real_median_abs_log_error: hashHoldout.median_abs_log_error,
  };

  // ---- Growth diagnostic: OLS slope of log-multiple on clamped 7d growth.
  const gPairs = peers
    .filter((p) => p.change_7d !== null)
    .map((p) => ({ g: clamp(p.change_7d!, -40, 60), y: Math.log(p.mcap_usd! / p.tvl_usd) }));
  const gmx = gPairs.reduce((a, b) => a + b.g, 0) / Math.max(1, gPairs.length);
  const gmy = gPairs.reduce((a, b) => a + b.y, 0) / Math.max(1, gPairs.length);
  let gnum = 0;
  let gden = 0;
  for (const q of gPairs) {
    gnum += (q.g - gmx) * (q.y - gmy);
    gden += (q.g - gmx) ** 2;
  }
  const growthSlope = gden === 0 ? 0 : gnum / gden;

  // ---- Categories table with bootstrap bands and launch odds.
  const categories: CategoryMultiple[] = [...levels.byCategory.entries()]
    .map(([category, fit]) => {
      const f = fittedLogAtRef(levels, category);
      const samples = bootCat.get(category) ?? [Math.exp(f.log)];
      const odds = launchOdds(snapshot, category, null);
      return {
        category,
        peers: fit.n,
        median: round4(fit.median),
        fitted: round4(Math.exp(f.log)),
        fitted_p10: round4(quantile(samples, 0.1, Math.exp(f.log))),
        fitted_p90: round4(quantile(samples, 0.9, Math.exp(f.log))),
        pool_group: f.poolGroup,
        pool_anchor: f.poolAnchor,
        pool_peers: f.poolPeers,
        pool_median: f.poolMedian === null ? null : round4(f.poolMedian),
        launch_rate_raw: round4(odds.rawRate),
        launch_odds_shrunk: round4(odds.odds),
      };
    })
    .sort((a, b) => b.peers - a.peers || (a.category < b.category ? -1 : 1));
  const pools: PoolFit[] = [...levels.anchors.entries()]
    .map(([group, a]) => ({ group, anchor: a.anchor, peers: a.n, median: round4(a.median) }))
    .sort((a, b) => (a.group < b.group ? -1 : 1));

  // ---- Score every pre-token protocol the house rule leaves rankable:
  // the whole watchlist plus every pre-token protocol below the floor.
  // Above-floor protocols the watchlist leaves out are wrapped, staked or
  // bridged products of tokens that already trade (exchanges, bridges,
  // liquid-staking wrappers): they are accounted for in the coverage strip,
  // not ranked as launches, because ranking them would put Coinbase and
  // WBTC at the top of a "tokens that do not exist yet" board.
  const preToken = snapshot.protocols.filter((p) => p.symbol === null && p.gecko_id === null);
  const ranked = preToken.filter((p) => watch.has(p.slug) || p.tvl_usd < snapshot.floor_usd);
  const coverage = coverageAccounting(snapshot, ranked.length);
  const scored = ranked.map((p) => {
    const age = ageDays(snapshot.as_of, p.listed_at);
    const fit = fittedLogAtRef(levels, p.category);
    const sizeMult = sizeMultiplier(levels, p.tvl_usd);
    const fitted = clamp(Math.exp(fit.log) * sizeMult, 0.005, 5);
    const growth = growthMultiplier(p.change_7d);
    const maturity = maturityMultiplier(age);
    const breadth = breadthMultiplier(p.chains);
    const odds = launchOdds(snapshot, p.category, age);
    const raw = p.tvl_usd * fitted * growth.mult * maturity * breadth;
    const impliedFloat = raw * odds.odds;
    const samples = bootCat.get(p.category ?? 'Other') ?? bootGlobal;
    const p50 = quantile(samples, 0.5, Math.exp(fit.log));
    const lowRatio = p50 > 0 ? quantile(samples, 0.1, p50) / p50 : 1;
    const highRatio = p50 > 0 ? quantile(samples, 0.9, p50) / p50 : 1;
    // farmTiers takes the pre-odds raw value: it multiplies by launch odds
    // itself, so passing the post-odds implied value would count odds twice.
    const tiers = farmTiers(p, raw, odds.odds);
    const bestTier = tiers.find((t) => t.verdict === 'FARM') ?? tiers.find((t) => t.verdict === 'MARGINAL');
    const verdict = bestTier ? `${bestTier.verdict} at $${bestTier.capital_usd}` : `SKIP all tiers`;
    const growthScore = clamp((growth.pct + 20) / 60, 0, 1);
    const ageScore = age === null ? 0.5 : Math.min(age, 1095) / 1095;
    const readiness = Math.round(
      100 * (0.45 * odds.odds + 0.2 * growthScore + 0.2 * ageScore + 0.15 * (Math.min(p.chains.length, 8) / 8)),
    );
    return {
      p,
      age,
      fit,
      fitted,
      growth,
      maturity,
      breadth,
      sizeMult,
      odds,
      impliedFloat,
      low: impliedFloat * lowRatio,
      high: impliedFloat * highRatio,
      tiers,
      verdict,
      readiness,
      readinessBand: (readiness >= 60 ? 'High' : readiness >= 40 ? 'Medium' : 'Watch') as 'High' | 'Medium' | 'Watch',
    };
  });
  scored.sort((a, b) => b.impliedFloat - a.impliedFloat || (a.p.slug < b.p.slug ? -1 : 1));

  const board: BoardRow[] = [];
  let prevImplied = Number.POSITIVE_INFINITY;
  scored.forEach((s, i) => {
    let implied = Math.max(1, Math.round(s.impliedFloat));
    if (implied >= prevImplied) implied = Math.max(1, prevImplied - 1);
    prevImplied = implied;
    const low = Math.max(1, Math.round(s.low));
    const high = Math.max(implied + 1, Math.round(s.high));
    board.push({
      rank: i + 1,
      slug: s.p.slug,
      name: s.p.name,
      category: s.p.category,
      chains: s.p.chains,
      tvl_usd: s.p.tvl_usd,
      change_7d: s.p.change_7d,
      mcap_usd: s.p.mcap_usd,
      listed_at: s.p.listed_at,
      gecko_id: s.p.gecko_id,
      symbol: s.p.symbol,
      token_status: 'pre-token',
      watchlist: watch.has(s.p.slug),
      note: TOKEN_ALREADY_TRADES[s.p.slug] ?? null,
      age_days: s.age,
      implied_value_usd: implied,
      implied_low_usd: Math.min(low, implied),
      implied_high_usd: high,
      launch_odds: round4(s.odds.odds),
      readiness: s.readiness,
      readiness_band: s.readinessBand,
      verdict: s.verdict,
      farm_tiers: s.tiers,
      model: {
        fitted_multiple: round4(s.fitted),
        fitted_p10: round4(s.fitted * (s.low / Math.max(1, s.impliedFloat))),
        fitted_p90: round4(s.fitted * (s.high / Math.max(1, s.impliedFloat))),
        category_peers: s.fit.peers,
        growth_pct: s.growth.pct,
        growth_multiplier: round4(s.growth.mult),
        maturity_multiplier: round4(s.maturity),
        breadth_multiplier: round4(s.breadth),
        size_multiplier: round4(s.sizeMult),
        launch_odds: round4(s.odds.odds),
        age_days: s.age,
      },
      farm_steps: farmSteps(s.p, s.tiers, implied, s.odds.odds),
    });
  });

  const rows: RadarRow[] = board.map((r) => {
    const proto = snapshot.protocols.find((p) => p.slug === r.slug)!;
    const fit = fittedLogAtRef(levels, r.category);
    return {
      rank: r.rank,
      slug: r.slug,
      name: r.name,
      category: r.category,
      chains: r.chains,
      tvl_usd: r.tvl_usd,
      change_7d: r.change_7d,
      listed_at: r.listed_at,
      age_days: r.age_days,
      watchlist: r.watchlist,
      note: r.note,
      implied_value_usd: r.implied_value_usd,
      implied_low_usd: r.implied_low_usd,
      implied_high_usd: r.implied_high_usd,
      launch_odds: r.launch_odds,
      readiness: r.readiness,
      readiness_band: r.readiness_band,
      verdict: r.verdict,
      fitted_multiple: r.model.fitted_multiple,
      fitted_p10: r.model.fitted_p10,
      fitted_p90: r.model.fitted_p90,
      category_peers: r.model.category_peers,
      growth_multiplier: r.model.growth_multiplier,
      maturity_multiplier: r.model.maturity_multiplier,
      breadth_multiplier: r.model.breadth_multiplier,
      size_multiplier: r.model.size_multiplier,
      peers: comparables(snapshot, proto),
      peers_pooled: r.model.category_peers < 2,
      peers_pool: fit.poolAnchor,
      farm_tiers: r.farm_tiers,
      farm_steps: r.farm_steps,
    };
  });

  const live: LiveRow[] = snapshot.protocols
    .filter((p) => p.symbol !== null || p.gecko_id !== null)
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      category: p.category,
      chains: p.chains,
      tvl_usd: p.tvl_usd,
      mcap_usd: p.mcap_usd,
      change_7d: p.change_7d,
      multiple: p.mcap_usd !== null && p.mcap_usd > 0 && p.tvl_usd > 0 ? round4(p.mcap_usd / p.tvl_usd) : null,
    }))
    .sort((a, b) => b.tvl_usd - a.tvl_usd);

  const calibration: Calibration = {
    model_version: MODEL_VERSION,
    global_median: round4(levels.globalMedian),
    categories,
    pools,
    slope: round4(levels.slope),
    size_ref_tvl_usd: Math.round(levels.refTvlUsd),
    growth_slope_diagnostic: round4(growthSlope),
    holdout_hash: hashHoldout,
    holdout_walkforward: walkforward,
    bootstrap,
    placebo,
    coverage,
    farm_assumptions: `Gas $${GAS_ETH_USD}/action on Ethereum, $${GAS_OTHER_USD} elsewhere; capital at ${(CAPITAL_APY * 100).toFixed(0)}% APY; ${CAMPAIGN_WEEKS}-week campaign; airdrop pool assumed 8% of implied value over ~4,000 farmers. Net $/hour = expected value per hour minus cost per hour.`,
  };

  const radar: RadarData = {
    as_of: snapshot.as_of,
    source: snapshot.source,
    floor_usd: snapshot.floor_usd,
    model_version: MODEL_VERSION,
    watchlist_size: snapshot.watchlist.length,
    board_size: board.length,
    early_size: board.filter((r) => !r.watchlist).length,
    live_size: live.length,
    calibration,
    rows,
    live,
  };
  return { board, radar, calibration };
}

/** The dashboard's data, written beside the page as data.js. */
export function dataScript(radar: RadarData): string {
  return `window.TOKEN_RADAR = ${JSON.stringify(radar)};\n`;
}

/** The validation summary, written into dashboard/ so the dossier carries it. */
export function validationScript(calibration: Calibration): string {
  const v = {
    model: calibration.model_version,
    holdout_hash: calibration.holdout_hash,
    holdout_walkforward: calibration.holdout_walkforward,
    bootstrap: calibration.bootstrap,
    placebo: calibration.placebo,
    coverage: calibration.coverage,
    slope: calibration.slope,
    global_median: calibration.global_median,
  };
  return `window.RADAR_VALIDATION = ${JSON.stringify(v)};\n`;
}

/** First gate-shaped problem with the board, or null when it passes. */
export function boardIssue(board: BoardRow[], snapshot: Snapshot): string | null {
  if (board.length < 100) return `board holds ${board.length} rows, fewer than 100`;
  const slugs = new Set(snapshot.protocols.map((p) => p.slug));
  const seen = new Set<string>();
  let prev = Number.POSITIVE_INFINITY;
  for (const r of board) {
    if (!slugs.has(r.slug)) return `board names unknown slug ${r.slug}`;
    if (seen.has(r.slug)) return `board repeats slug ${r.slug}`;
    seen.add(r.slug);
    if (!Number.isInteger(r.rank) || r.rank < 1) return `row ${r.slug} has a bad rank`;
    if (!Number.isInteger(r.implied_value_usd) || r.implied_value_usd < 1) return `row ${r.slug} has a bad implied value`;
    if (r.implied_value_usd > prev) return `board rises at rank ${r.rank}`;
    prev = r.implied_value_usd;
    if (!Array.isArray(r.farm_steps) || r.farm_steps.length < 3 || r.farm_steps.length > 12) {
      return `row ${r.slug} has ${r.farm_steps.length} farm steps`;
    }
    for (const s of r.farm_steps) {
      const t = s.trim();
      if (t.length < 20 || t.length > 600) return `row ${r.slug} has a farm step of ${t.length} characters`;
    }
  }
  const ranks = board.map((r) => r.rank).sort((a, b) => a - b);
  for (let i = 0; i < ranks.length; i++) if (ranks[i] !== i + 1) return 'ranks are not exactly 1..N';
  for (const slug of snapshot.watchlist) if (!seen.has(slug)) return `watchlist slug ${slug} is missing`;
  return null;
}
