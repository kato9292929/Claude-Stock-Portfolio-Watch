// The two scheduled jobs, written as plain async functions so they can be
// invoked from either a CLI script (scripts/*.ts) or a Vercel Cron HTTP route.
//
// Both jobs read + write the committed JSON files in /data. When run locally or
// in CI (e.g. GitHub Actions) the changes can then be `git commit`ed for
// transparency. On Vercel's read-only/ephemeral FS the writes won't persist, so
// the recommended runner for persistence is local/CI — see README.

import { selectPortfolio } from "./claude";
import { config, TARGET_HOLDINGS } from "./config";
import {
  readPerformanceHistory,
  readPortfolioHistory,
  writePerformanceHistory,
  writePortfolioHistory,
} from "./data";
import {
  getApacMacro,
  getSmartMoneyFlows,
  getStockUniverse,
} from "./x402Internal";
import { getBenchmarkCloses, getCloses } from "./benchmarks";
import {
  carryForwardEntries,
  diffHoldings,
  normalizeWeights,
  portfolioReturn,
  simpleReturn,
  validateSnapshot,
} from "./portfolio";
import type { PerformancePoint, PortfolioSnapshot } from "./types";

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Weekly job: ask Claude to choose the coming week's portfolio, diff against
 * the previous snapshot, record entry prices, and append to portfolio history.
 */
export async function runPortfolioUpdate(): Promise<PortfolioSnapshot> {
  const effectiveDate = todayIso();
  console.log(`[portfolio] starting update for ${effectiveDate}`);

  // 1. Gather inputs from the x402 endpoints (best-effort).
  const [stockUniverse, smartMoney, apacMacro] = await Promise.all([
    getStockUniverse({ limit: 120 }),
    getSmartMoneyFlows(),
    getApacMacro(),
  ]);

  const history = await readPortfolioHistory();
  const previous = history.snapshots[history.snapshots.length - 1] ?? null;

  // 2. Ask Claude for the selection.
  const selection = await selectPortfolio({
    stockUniverse,
    smartMoney,
    apacMacro,
    previousPortfolio: previous ? { holdings: previous.holdings } : null,
  });

  const normalized = normalizeWeights(selection.holdings);

  // 3. Record entry prices for newly added tickers (carry forward survivors).
  const newTickers = normalized
    .filter((h) => !previous?.holdings.some((p) => p.ticker === h.ticker))
    .map((h) => h.ticker);
  const entryPrices = newTickers.length ? await getCloses(newTickers) : {};

  const holdings = carryForwardEntries(
    previous?.holdings ?? [],
    normalized,
    effectiveDate,
    entryPrices,
  );

  const changes = diffHoldings(
    previous?.holdings ?? [],
    holdings,
    selection.changes_from_previous,
  );

  const snapshot: PortfolioSnapshot = {
    generated_at: new Date().toISOString(),
    effective_date: effectiveDate,
    model: config.anthropic.model,
    rationale: selection.rationale,
    holdings,
    changes_from_previous: changes,
  };

  const errors = validateSnapshot(snapshot, TARGET_HOLDINGS);
  if (errors.length) {
    console.warn("[portfolio] validation warnings:", errors.join("; "));
  }

  history.snapshots.push(snapshot);
  if (!history.start_date) history.start_date = effectiveDate;
  await writePortfolioHistory(history);

  console.log(
    `[portfolio] saved snapshot ${effectiveDate} with ${holdings.length} holdings ` +
      `(${changes.length} changes)`,
  );
  return snapshot;
}

/**
 * Daily job: fetch current closes for the portfolio + benchmarks and append a
 * cumulative-return datapoint (since inception) to performance history.
 */
export async function runPerformanceUpdate(): Promise<PerformancePoint | null> {
  const date = todayIso();
  console.log(`[performance] starting update for ${date}`);

  const portfolioHistory = await readPortfolioHistory();
  const current = portfolioHistory.snapshots[portfolioHistory.snapshots.length - 1];
  if (!current) {
    console.warn("[performance] no portfolio snapshot yet; nothing to do");
    return null;
  }

  const perf = await readPerformanceHistory();
  if (!perf.start_date) perf.start_date = portfolioHistory.start_date ?? config.startDate;

  // Current closes for holdings + benchmarks.
  const holdingCloses = await getCloses(current.holdings.map((h) => h.ticker));
  const { spy, nasdaq } = await getBenchmarkCloses();

  // Portfolio return is computed from each holding's entry vs current close.
  const portfolioRet = portfolioReturn(current.holdings, holdingCloses) ?? 0;

  // Benchmark returns are measured from the first recorded benchmark close.
  const baseline = perf.points[0];
  const spyRet =
    baseline?.closes?.spy != null ? simpleReturn(baseline.closes.spy, spy) ?? 0 : 0;
  const nasdaqRet =
    baseline?.closes?.nasdaq != null
      ? simpleReturn(baseline.closes.nasdaq, nasdaq) ?? 0
      : 0;

  const point: PerformancePoint = {
    date,
    portfolio: portfolioRet,
    spy: spyRet,
    nasdaq: nasdaqRet,
    closes: {
      spy: spy ?? undefined,
      nasdaq: nasdaq ?? undefined,
    },
  };

  // Replace same-day point if the job runs twice in a day.
  const existingIdx = perf.points.findIndex((p) => p.date === date);
  if (existingIdx >= 0) perf.points[existingIdx] = point;
  else perf.points.push(point);

  await writePerformanceHistory(perf);
  console.log(
    `[performance] saved ${date}: portfolio ${(portfolioRet * 100).toFixed(2)}% ` +
      `vs SPY ${(spyRet * 100).toFixed(2)}% vs NASDAQ ${(nasdaqRet * 100).toFixed(2)}%`,
  );
  return point;
}
