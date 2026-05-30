// Vercel Cron entrypoint for the daily performance update.
// Scheduled in vercel.json: "30 21 * * *" (21:30 UTC = 06:30 JST next day).
//
// See the note in ../update-portfolio/route.ts about Vercel's ephemeral FS and
// the recommended local/CI runner for git-committed persistence.

import { NextResponse } from "next/server";
import { runPerformanceUpdate } from "@/lib/jobs";
import { isAuthorizedCron } from "@/lib/cronAuth";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

export async function GET(req: Request) {
  if (!isAuthorizedCron(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    const point = await runPerformanceUpdate();
    return NextResponse.json({ ok: true, point });
  } catch (err) {
    console.error("[cron/update-performance]", err);
    return NextResponse.json(
      { ok: false, error: (err as Error).message },
      { status: 500 },
    );
  }
}
