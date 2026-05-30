import Disclaimer from "@/components/Disclaimer";
import PerformanceChart from "@/components/PerformanceChart";
import KpiCard from "@/components/KpiCard";
import HoldingsTable from "@/components/HoldingsTable";
import GoldGlow from "@/components/GoldGlow";
import { getCurrentSnapshot, readPerformanceHistory } from "@/lib/data";
import { latestPerformance } from "@/lib/portfolio";

// Always render fresh from the committed data files.
export const dynamic = "force-dynamic";

function nextMondayJst(from = new Date()): string {
  // Weekly job runs Mon 21:00 UTC (Tue 06:00 JST). Show the next occurrence.
  const d = new Date(from);
  const day = d.getUTCDay(); // 0=Sun..6=Sat
  let add = (1 - day + 7) % 7; // days until Monday
  if (add === 0) add = 7;
  d.setUTCDate(d.getUTCDate() + add);
  d.setUTCHours(21, 0, 0, 0);
  return d.toISOString().replace("T", " ").slice(0, 16) + " UTC";
}

export default async function HomePage() {
  const snapshot = await getCurrentSnapshot();
  const perf = await readPerformanceHistory();
  const latest = latestPerformance(perf.points);
  const excess =
    latest && Number.isFinite(latest.portfolio) && Number.isFinite(latest.spy)
      ? latest.portfolio - latest.spy
      : null;

  return (
    <div className="space-y-10">
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="space-y-3">
        <GoldGlow as="h1" animated className="text-3xl font-bold sm:text-4xl">
          Current Portfolio
        </GoldGlow>
        <p className="text-zinc-300">
          Claude が毎週月曜に 10 銘柄を選ぶ paper portfolio。SPY / NASDAQ と比較して
          公開しています。
        </p>
        <p className="text-xs text-zinc-500">
          開始日 {perf.start_date}
          {snapshot && (
            <>
              {" · "}最新更新 {new Date(snapshot.generated_at).toUTCString()}
            </>
          )}
        </p>
        <Disclaimer />
      </section>

      {/* ── Performance KPIs ────────────────────────────────── */}
      <section className="space-y-4" aria-label="パフォーマンス指標">
        <h2 className="text-sm uppercase tracking-wider text-zinc-500">
          Performance (since inception)
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard label="Claude Portfolio" value={latest?.portfolio} subLabel="累積リターン" />
          <KpiCard label="SPY" value={latest?.spy} subLabel="S&P 500 ETF" />
          <KpiCard label="NASDAQ (QQQ)" value={latest?.nasdaq} subLabel="NASDAQ-100 ETF" />
          <KpiCard label="vs SPY" value={excess} subLabel="超過リターン" />
        </div>
      </section>

      {/* ── Holdings ────────────────────────────────────────── */}
      <section className="space-y-4">
        <h2 className="text-sm uppercase tracking-wider text-zinc-500">Holdings</h2>
        {!snapshot ? (
          <div className="rounded-lg border border-zinc-800 bg-zinc-950 px-5 py-8 text-sm text-zinc-400">
            <p className="text-zinc-300">初回ジョブ未実行</p>
            <p className="mt-2">
              まだポートフォリオが生成されていません。
              <code className="mx-1 rounded bg-zinc-900 px-1.5 py-0.5 text-gold">
                npm run update:portfolio
              </code>
              を実行すると最初の選定が行われます。
            </p>
          </div>
        ) : (
          <>
            <p className="text-xs text-zinc-500">
              次回更新予定 {nextMondayJst()} · モデル {snapshot.model}
            </p>
            <HoldingsTable holdings={snapshot.holdings} />
          </>
        )}
      </section>

      {/* ── Performance chart ───────────────────────────────── */}
      <section className="space-y-4">
        <h2 className="text-sm uppercase tracking-wider text-zinc-500">Performance chart</h2>
        <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-4">
          <PerformanceChart points={perf.points} />
        </div>
      </section>

      {/* ── Weekly thesis ───────────────────────────────────── */}
      {snapshot?.rationale && (
        <section className="space-y-4">
          <h2 className="text-sm uppercase tracking-wider text-zinc-500">
            今週のテーゼ (Claude の reasoning)
          </h2>
          <div className="whitespace-pre-wrap rounded-lg border border-zinc-800 bg-zinc-950 p-5 text-sm leading-relaxed text-zinc-300">
            {snapshot.rationale}
          </div>
        </section>
      )}
    </div>
  );
}
