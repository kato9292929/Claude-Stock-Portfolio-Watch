import Disclaimer from "@/components/Disclaimer";
import PerformanceChart from "@/components/PerformanceChart";
import GoldGlow from "@/components/GoldGlow";
import { readPerformanceHistory, readPortfolioHistory } from "@/lib/data";
import { formatPct } from "@/lib/portfolio";
import type { PortfolioChange } from "@/lib/types";

export const dynamic = "force-dynamic";

const ACTION_LABEL: Record<PortfolioChange["action"], string> = {
  added: "added",
  removed: "removed",
  weight_changed: "weight",
};

// Bullet color per change action.
const ACTION_COLOR: Record<PortfolioChange["action"], string> = {
  added: "text-emerald-400",
  removed: "text-rose-400",
  weight_changed: "text-amber-400",
};

function changeDetail(c: PortfolioChange): string {
  if (c.action === "weight_changed" && c.from != null && c.to != null) {
    return ` ${formatPct(c.from, 0)} → ${formatPct(c.to, 0)}`;
  }
  return "";
}

export default async function HistoryPage() {
  const history = await readPortfolioHistory();
  const perf = await readPerformanceHistory();
  const snapshots = [...history.snapshots].reverse();

  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <GoldGlow as="h1" className="text-3xl font-bold sm:text-4xl">
          History
        </GoldGlow>
        <p className="text-zinc-300">
          週ごとの銘柄の追加・除外・比率変更と、その理由を記録しています。
        </p>
        <Disclaimer />
      </section>

      <section className="space-y-4">
        <h2 className="text-sm uppercase tracking-wider text-zinc-500">Performance chart</h2>
        <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-4">
          <PerformanceChart points={perf.points} />
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-sm uppercase tracking-wider text-zinc-500">Weekly changes</h2>
        {snapshots.length === 0 ? (
          <p className="text-sm text-zinc-500">まだ履歴がありません。</p>
        ) : (
          <ol className="space-y-6 border-l border-zinc-800 pl-5">
            {snapshots.map((s) => (
              <li
                key={s.effective_date + s.generated_at}
                className="relative"
              >
                <span
                  aria-hidden
                  className="absolute -left-[1.45rem] top-1.5 h-2.5 w-2.5 rounded-full bg-gold shadow-[0_0_8px_rgba(212,175,55,0.6)]"
                />
                <GoldGlow as="h3" className="text-xl font-bold">
                  {s.effective_date}
                </GoldGlow>
                <p className="mt-0.5 text-xs text-zinc-500">
                  生成 {new Date(s.generated_at).toUTCString()} · モデル {s.model}
                </p>

                {s.changes_from_previous.length === 0 ? (
                  <p className="mt-3 text-sm text-zinc-500">
                    前週からの変更なし（初週、または保有維持）。
                  </p>
                ) : (
                  <ul className="mt-3 space-y-1.5 text-sm">
                    {s.changes_from_previous.map((c, i) => (
                      <li key={i} className="flex flex-wrap items-baseline gap-2">
                        <span
                          className={`w-16 shrink-0 uppercase ${ACTION_COLOR[c.action]}`}
                        >
                          {ACTION_LABEL[c.action]}
                        </span>
                        <span className="font-bold text-gold">{c.ticker}</span>
                        <span className="text-zinc-500">{changeDetail(c)}</span>
                        <span className="text-zinc-400">— {c.reason}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {s.rationale && (
                  <details className="mt-3">
                    <summary className="cursor-pointer text-xs text-zinc-500 hover:text-gold">
                      今週のテーゼを表示
                    </summary>
                    <p className="mt-2 whitespace-pre-wrap rounded-lg border border-zinc-800 bg-zinc-950 p-4 text-sm leading-relaxed text-zinc-300">
                      {s.rationale}
                    </p>
                  </details>
                )}
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
