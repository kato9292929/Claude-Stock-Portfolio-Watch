// Shared domain types for the Claude paper portfolio.

export interface Holding {
  ticker: string;
  /** Fraction of the portfolio, 0..1. All holdings should sum to ~1.0. */
  weight: number;
  /** 1-2 paragraph reasoning from Claude. */
  thesis: string;
  /** What data supported entering this position. */
  entry_basis?: string;
  /** Price recorded when the holding first entered the portfolio. */
  entry_price?: number | null;
  /** ISO date (YYYY-MM-DD) the holding first entered the portfolio. */
  entry_date?: string;
}

export type ChangeAction = "added" | "removed" | "weight_changed";

export interface PortfolioChange {
  action: ChangeAction;
  ticker: string;
  reason: string;
  from?: number;
  to?: number;
}

/** One weekly snapshot of the portfolio. */
export interface PortfolioSnapshot {
  /** ISO timestamp when this snapshot was generated. */
  generated_at: string;
  /** ISO date (YYYY-MM-DD) this snapshot is effective for. */
  effective_date: string;
  /** Model used to generate the selection. */
  model: string;
  /** Overall 2-3 paragraph thesis for the week. */
  rationale: string;
  holdings: Holding[];
  changes_from_previous: PortfolioChange[];
}

export interface PortfolioHistory {
  start_date: string;
  snapshots: PortfolioSnapshot[];
}

/** A single day's performance datapoint. */
export interface PerformancePoint {
  /** ISO date (YYYY-MM-DD). */
  date: string;
  /** Cumulative return since inception, as a fraction (0.05 = +5%). */
  portfolio: number;
  spy: number;
  nasdaq: number;
  /** Raw closing levels used for the calculation (optional, for auditing). */
  closes?: {
    portfolio_index?: number;
    spy?: number;
    nasdaq?: number;
  };
}

export interface PerformanceHistory {
  start_date: string;
  points: PerformancePoint[];
}
