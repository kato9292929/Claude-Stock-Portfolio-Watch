// GET /api/portfolio/current
// Public JSON of the current portfolio + latest performance, so external agents
// and tools can consume it programmatically. CORS-open (read-only data).

import { NextResponse } from "next/server";
import { getCurrentSnapshot, readPerformanceHistory } from "@/lib/data";
import { latestPerformance } from "@/lib/portfolio";

export const dynamic = "force-dynamic";

export async function GET() {
  const snapshot = await getCurrentSnapshot();
  const perf = await readPerformanceHistory();
  const latest = latestPerformance(perf.points);

  return NextResponse.json(
    {
      disclaimer:
        "Paper portfolio. NOT real trading. NOT investment advice. Selections are produced by the Claude API and are not edited by humans.",
      start_date: perf.start_date,
      updated_at: snapshot?.generated_at ?? null,
      model: snapshot?.model ?? null,
      rationale: snapshot?.rationale ?? null,
      holdings: snapshot?.holdings ?? [],
      performance: latest
        ? {
            as_of: latest.date,
            portfolio: latest.portfolio,
            spy: latest.spy,
            nasdaq: latest.nasdaq,
          }
        : null,
    },
    {
      headers: {
        "access-control-allow-origin": "*",
        "cache-control": "public, max-age=300",
      },
    },
  );
}
