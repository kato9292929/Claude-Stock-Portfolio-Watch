// Benchmark + ticker close-price retrieval from free sources.
//
// Two providers are supported:
//   - "yahoo"        : Yahoo Finance v8 chart JSON endpoint (no key, default)
//   - "alphavantage" : Alpha Vantage GLOBAL_QUOTE (free-tier key required)
//
// SPY  -> S&P 500 ETF proxy
// QQQ  -> NASDAQ-100 ETF proxy (used as the "NASDAQ" benchmark)
//
// Everything is best-effort: a failed lookup returns null so a single missing
// quote never aborts the daily performance run.

import { config } from "./config";

export const SPY_TICKER = "SPY";
export const NASDAQ_TICKER = "QQQ";

async function fetchYahooClose(ticker: string): Promise<number | null> {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
    ticker,
  )}?range=5d&interval=1d`;
  try {
    const res = await fetch(url, {
      headers: { "user-agent": "Mozilla/5.0 (compatible; ClaudePortfolioWatch/1.0)" },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json: any = await res.json();
    const result = json?.chart?.result?.[0];
    const closes: (number | null)[] | undefined =
      result?.indicators?.quote?.[0]?.close;
    const meta = result?.meta;
    if (Array.isArray(closes)) {
      for (let i = closes.length - 1; i >= 0; i--) {
        if (typeof closes[i] === "number") return closes[i] as number;
      }
    }
    if (typeof meta?.regularMarketPrice === "number") return meta.regularMarketPrice;
    return null;
  } catch (err) {
    console.warn(`[benchmarks] yahoo ${ticker} failed:`, (err as Error).message);
    return null;
  }
}

async function fetchAlphaVantageClose(ticker: string): Promise<number | null> {
  if (!config.benchmarks.alphaVantageKey) {
    console.warn("[benchmarks] ALPHAVANTAGE_API_KEY not set");
    return null;
  }
  const url = `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${encodeURIComponent(
    ticker,
  )}&apikey=${config.benchmarks.alphaVantageKey}`;
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return null;
    const json: any = await res.json();
    const price = json?.["Global Quote"]?.["05. price"];
    const n = price !== undefined ? Number(price) : NaN;
    return Number.isFinite(n) ? n : null;
  } catch (err) {
    console.warn(`[benchmarks] alphavantage ${ticker} failed:`, (err as Error).message);
    return null;
  }
}

/** Latest close for a single ticker, via the configured provider. */
export function getClose(ticker: string): Promise<number | null> {
  return config.benchmarks.provider === "alphavantage"
    ? fetchAlphaVantageClose(ticker)
    : fetchYahooClose(ticker);
}

/** Fetch closes for many tickers, returning a ticker -> close map. */
export async function getCloses(
  tickers: string[],
): Promise<Record<string, number | null>> {
  const out: Record<string, number | null> = {};
  // Sequential to stay friendly to free-tier rate limits.
  for (const t of tickers) {
    out[t] = await getClose(t);
  }
  return out;
}

/** Convenience: SPY + NASDAQ(QQQ) closes. */
export async function getBenchmarkCloses(): Promise<{
  spy: number | null;
  nasdaq: number | null;
}> {
  const spy = await getClose(SPY_TICKER);
  const nasdaq = await getClose(NASDAQ_TICKER);
  return { spy, nasdaq };
}
