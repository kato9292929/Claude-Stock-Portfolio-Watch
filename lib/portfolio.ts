// Portfolio calculation + diffing logic.
//
// Pure functions only: no I/O, no env. Everything here is deterministic and
// unit-testable, which keeps the "what did the numbers do" logic separate from
// the "where did the data come from" logic in the scripts.

import type {
  Holding,
  PerformancePoint,
  PortfolioChange,
  PortfolioSnapshot,
} from "./types";

const EPS = 1e-4;

/** Normalise weights so they sum to exactly 1.0 (guards against LLM drift). */
export function normalizeWeights(holdings: Holding[]): Holding[] {
  const total = holdings.reduce((s, h) => s + (h.weight || 0), 0);
  if (total <= 0) return holdings;
  return holdings.map((h) => ({ ...h, weight: h.weight / total }));
}

/** Total weight of a holdings list. */
export function totalWeight(holdings: Holding[]): number {
  return holdings.reduce((s, h) => s + (h.weight || 0), 0);
}

/**
 * Diff two holdings lists into added / removed / weight_changed changes.
 * Reasons are filled from the LLM-provided changes where available, otherwise
 * a neutral placeholder is used.
 */
export function diffHoldings(
  previous: Holding[],
  next: Holding[],
  llmChanges: PortfolioChange[] = [],
): PortfolioChange[] {
  const reasonFor = (action: string, ticker: string): string =>
    llmChanges.find((c) => c.action === action && c.ticker === ticker)?.reason ??
    "(no explicit reason provided)";

  const prevMap = new Map(previous.map((h) => [h.ticker, h]));
  const nextMap = new Map(next.map((h) => [h.ticker, h]));
  const changes: PortfolioChange[] = [];

  for (const h of next) {
    if (!prevMap.has(h.ticker)) {
      changes.push({ action: "added", ticker: h.ticker, reason: reasonFor("added", h.ticker) });
    }
  }
  for (const h of previous) {
    if (!nextMap.has(h.ticker)) {
      changes.push({
        action: "removed",
        ticker: h.ticker,
        reason: reasonFor("removed", h.ticker),
      });
    }
  }
  for (const h of next) {
    const prev = prevMap.get(h.ticker);
    if (prev && Math.abs(prev.weight - h.weight) > EPS) {
      changes.push({
        action: "weight_changed",
        ticker: h.ticker,
        from: prev.weight,
        to: h.weight,
        reason: reasonFor("weight_changed", h.ticker),
      });
    }
  }
  return changes;
}

/**
 * Carry entry_date / entry_price forward for holdings that survive into the new
 * snapshot, so a ticker that stays in the portfolio keeps its original entry.
 */
export function carryForwardEntries(
  previous: Holding[],
  next: Holding[],
  effectiveDate: string,
  entryPrices: Record<string, number | null> = {},
): Holding[] {
  const prevMap = new Map(previous.map((h) => [h.ticker, h]));
  return next.map((h) => {
    const prev = prevMap.get(h.ticker);
    if (prev) {
      return {
        ...h,
        entry_date: prev.entry_date ?? effectiveDate,
        entry_price: prev.entry_price ?? entryPrices[h.ticker] ?? null,
      };
    }
    return {
      ...h,
      entry_date: effectiveDate,
      entry_price: entryPrices[h.ticker] ?? null,
    };
  });
}

/**
 * Weighted portfolio "index" level given current closes.
 *
 * We model the portfolio as a fixed-weight basket rebalanced at each snapshot.
 * For a given snapshot, each holding's contribution is:
 *     weight * (currentClose / entryClose)
 * Holdings without an entry/current price are skipped and their weight is
 * redistributed proportionally across the priced holdings.
 */
export function portfolioReturn(
  holdings: Holding[],
  currentCloses: Record<string, number | null>,
): number | null {
  let usableWeight = 0;
  let weightedRatio = 0;
  for (const h of holdings) {
    const entry = h.entry_price;
    const now = currentCloses[h.ticker];
    if (typeof entry === "number" && entry > 0 && typeof now === "number" && now > 0) {
      usableWeight += h.weight;
      weightedRatio += h.weight * (now / entry);
    }
  }
  if (usableWeight <= 0) return null;
  // Renormalise to the priced subset, then convert to a return.
  return weightedRatio / usableWeight - 1;
}

/** Return since a baseline close. */
export function simpleReturn(baseline: number | null, current: number | null): number | null {
  if (typeof baseline !== "number" || baseline <= 0) return null;
  if (typeof current !== "number" || current <= 0) return null;
  return current / baseline - 1;
}

/** Format a fraction (0.0523) as a signed percentage string ("+5.23%"). */
export function formatPct(value: number | null | undefined, digits = 2): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  const pct = value * 100;
  const sign = pct > 0 ? "+" : "";
  return `${sign}${pct.toFixed(digits)}%`;
}

/** The latest performance point, or null. */
export function latestPerformance(points: PerformancePoint[]): PerformancePoint | null {
  return points.length ? points[points.length - 1] : null;
}

/** Validate an LLM-produced snapshot enough to fail loudly on garbage. */
export function validateSnapshot(snapshot: PortfolioSnapshot, target: number): string[] {
  const errors: string[] = [];
  if (!Array.isArray(snapshot.holdings) || snapshot.holdings.length === 0) {
    errors.push("snapshot has no holdings");
    return errors;
  }
  if (snapshot.holdings.length !== target) {
    errors.push(`expected ${target} holdings, got ${snapshot.holdings.length}`);
  }
  const tw = totalWeight(snapshot.holdings);
  if (Math.abs(tw - 1) > 0.02) {
    errors.push(`weights sum to ${tw.toFixed(3)}, expected ~1.0`);
  }
  for (const h of snapshot.holdings) {
    if (!h.ticker) errors.push("a holding is missing a ticker");
    if (typeof h.weight !== "number") errors.push(`holding ${h.ticker} has no numeric weight`);
  }
  return errors;
}
