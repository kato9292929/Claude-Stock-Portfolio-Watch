// Vercel Cron entrypoint for the weekly portfolio update.
// Scheduled in vercel.json: "0 21 * * 1" (Mon 21:00 UTC = Tue 06:00 JST).
//
// NOTE: Vercel's filesystem is ephemeral, so writes here will not persist /
// commit to git. For the transparent, git-committed history described in the
// README, run the scripts locally or in GitHub Actions. This route is provided
// so the cron schedule is wired and can trigger generation in environments with
// writable/persistent storage.

import { NextResponse } from "next/server";
import { runPortfolioUpdate } from "@/lib/jobs";
import { isAuthorizedCron } from "@/lib/cronAuth";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET(req: Request) {
  if (!isAuthorizedCron(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    const snapshot = await runPortfolioUpdate();
    return NextResponse.json({ ok: true, effective_date: snapshot.effective_date });
  } catch (err) {
    console.error("[cron/update-portfolio]", err);
    return NextResponse.json(
      { ok: false, error: (err as Error).message },
      { status: 500 },
    );
  }
}
