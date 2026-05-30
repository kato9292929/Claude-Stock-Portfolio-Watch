// Weekly portfolio update (target schedule: Mon 06:00 JST / via Vercel Cron in UTC).
//
// Usage:
//   npm run update:portfolio
//
// Reads inputs from the x402 endpoints, asks Claude for the coming week's
// 10-stock selection, and appends the result to data/portfolio-history.json.
// Commit the changed JSON to git afterwards for a transparent public history.

import { loadEnv } from "./loadEnv";
loadEnv();

import { runPortfolioUpdate } from "../lib/jobs";

runPortfolioUpdate()
  .then((snapshot) => {
    console.log(
      `\nDone. New portfolio for ${snapshot.effective_date}:\n` +
        snapshot.holdings
          .map((h) => `  ${h.ticker.padEnd(6)} ${(h.weight * 100).toFixed(1)}%`)
          .join("\n"),
    );
    process.exit(0);
  })
  .catch((err) => {
    console.error("[update-portfolio] failed:", err);
    process.exit(1);
  });
