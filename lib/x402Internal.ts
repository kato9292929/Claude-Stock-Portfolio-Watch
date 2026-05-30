// Thin client for the existing x402 endpoints, gated by an internal shared
// secret (INTERNAL_API_KEY) so we don't have to settle the USDC paywall on
// every automated run. The same secret is sent two ways for compatibility:
//   - x-internal-api-key: <key>
//   - Authorization: Bearer <key>
//
// All calls are best-effort: on failure we return null and the caller decides
// how to degrade, so a single flaky upstream never crashes the weekly run.

import { config } from "./config";

interface FetchOpts {
  method?: "GET" | "POST";
  body?: unknown;
  query?: Record<string, string | number | undefined>;
  timeoutMs?: number;
}

function buildUrl(base: string, query?: FetchOpts["query"]): string {
  if (!query) return base;
  const url = new URL(base);
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined) url.searchParams.set(k, String(v));
  }
  return url.toString();
}

async function callInternal<T = unknown>(
  url: string,
  opts: FetchOpts = {},
): Promise<T | null> {
  const { method = "GET", body, query, timeoutMs = 30_000 } = opts;

  if (!config.x402.internalApiKey) {
    console.warn("[x402] INTERNAL_API_KEY is not set; skipping call to", url);
    return null;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(buildUrl(url, query), {
      method,
      headers: {
        "content-type": "application/json",
        "x-internal-api-key": config.x402.internalApiKey,
        authorization: `Bearer ${config.x402.internalApiKey}`,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
      cache: "no-store",
    });

    if (!res.ok) {
      console.warn(`[x402] ${method} ${url} -> ${res.status} ${res.statusText}`);
      return null;
    }
    return (await res.json()) as T;
  } catch (err) {
    console.warn(`[x402] ${method} ${url} failed:`, (err as Error).message);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

/** US-equity universe: prices / volume / fundamentals from osd /api/stocks. */
export function getStockUniverse(params?: {
  symbols?: string[];
  limit?: number;
}): Promise<unknown | null> {
  return callInternal(config.x402.stocksUrl, {
    query: {
      symbols: params?.symbols?.join(","),
      limit: params?.limit ?? 100,
    },
  });
}

/** Deep IC memo for a single ticker from osd /api/analyst (depth=deep). */
export function getAnalystMemo(ticker: string): Promise<unknown | null> {
  return callInternal(config.x402.analystUrl, {
    query: { ticker, depth: "deep" },
    timeoutMs: 60_000,
  });
}

/** Large/"smart money" institutional flows. */
export function getSmartMoneyFlows(): Promise<unknown | null> {
  return callInternal(config.x402.smartMoneyUrl);
}

/** APAC macro dashboard context. */
export function getApacMacro(): Promise<unknown | null> {
  return callInternal(config.x402.apacMacroUrl);
}
