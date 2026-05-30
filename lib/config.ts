// Centralised, env-driven configuration. No secrets are ever hard-coded here.

export const config = {
  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY ?? "",
    model: process.env.ANTHROPIC_MODEL ?? "claude-opus-4-7",
  },
  x402: {
    internalApiKey: process.env.INTERNAL_API_KEY ?? "",
    stocksUrl: process.env.OSD_STOCKS_URL ?? "https://osd-coral.vercel.app/api/stocks",
    analystUrl: process.env.OSD_ANALYST_URL ?? "https://osd-coral.vercel.app/api/analyst",
    smartMoneyUrl:
      process.env.SMART_MONEY_URL ??
      "https://smartmoneyscreener.vercel.app/api/screener/smart-money",
    apacMacroUrl:
      process.env.APAC_MACRO_URL ?? "https://x402amd.vercel.app/api/macro/dashboard",
  },
  benchmarks: {
    provider: (process.env.BENCHMARK_PROVIDER ?? "yahoo") as "yahoo" | "alphavantage",
    alphaVantageKey: process.env.ALPHAVANTAGE_API_KEY ?? "",
  },
  cronSecret: process.env.CRON_SECRET ?? "",
  startDate: process.env.PORTFOLIO_START_DATE ?? "2026-06-02",
} as const;

/** Number of holdings the portfolio targets each week. */
export const TARGET_HOLDINGS = 10;
