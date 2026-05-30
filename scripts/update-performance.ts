// Daily performance update (target schedule: 06:30 JST / via Vercel Cron in UTC).
//
// Usage:
//   npm run update:performance
//
// Fetches current closes for each holding and the SPY / NASDAQ benchmarks,
// computes cumulative returns since inception, and appends a datapoint to
// data/performance-history.json. Commit the changed JSON to git afterwards.

import { loadEnv } from "./loadEnv";
loadEnv();

import { runPerformanceUpdate } from "../lib/jobs";

runPerformanceUpdate()
  .then((point) => {
    if (!point) {
      console.log("No portfolio yet — run update:portfolio first.");
    }
    process.exit(0);
  })
  .catch((err) => {
    console.error("[update-performance] failed:", err);
    process.exit(1);
  });
