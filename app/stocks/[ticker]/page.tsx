import Link from "next/link";
import { notFound } from "next/navigation";
import Disclaimer from "@/components/Disclaimer";
import GoldGlow from "@/components/GoldGlow";
import { getClose } from "@/lib/benchmarks";
import { readPortfolioHistory } from "@/lib/data";
import { formatPct, simpleReturn } from "@/lib/portfolio";
import type { Holding, PortfolioSnapshot } from "@/lib/types";

export const dynamic = "force-dynamic";

interface TickerView {
  ticker: string;
  holding: Holding | null;
  isCurrent: boolean;
  removedDate: string | null;
  removedReason: string | null;
}

function buildView(
  snapshots: PortfolioSnapshot[],
  ticker: string,
): TickerView | null {
  const upper = ticker.toUpperCase();
  // Most recent snapshot that contained the ticker.
  let lastHeld: { snapshot: PortfolioSnapshot; holding: Holding } | null = null;
  for (const s of snapshots) {
    const h = s.holdings.find((x) => x.ticker.toUpperCase() === upper);
    if (h) lastHeld = { snapshot: s, holding: h };
  }
  if (!lastHeld) return null;

  const current = snapshots[snapshots.length - 1];
  const isCurrent = current.holdings.some((x) => x.ticker.toUpperCase() === upper);

  // If removed, find the snapshot where it disappeared + the removal reason.
  let removedDate: string | null = null;
  let removedReason: string | null = null;
  if (!isCurrent) {
    const lastIdx = snapshots.indexOf(lastHeld.snapshot);
    const after = snapshots[lastIdx + 1];
    if (after) {
      removedDate = after.effective_date;
      removedReason =
        after.changes_from_previous.find(
          (c) => c.action === "removed" && c.ticker.toUpperCase() === upper,
        )?.reason ?? null;
    }
  }

  return {
    ticker: lastHeld.holding.ticker,
    holding: lastHeld.holding,
    isCurrent,
    removedDate,
    removedReason,
  };
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: string;
}) {
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3">
      <div className="text-[0.7rem] uppercase tracking-wider text-zinc-500">{label}</div>
      <div className={`mt-1 font-mono text-lg font-bold tabular-nums ${tone ?? "text-zinc-100"}`}>
        {value}
      </div>
    </div>
  );
}

export default async function StockPage({
  params,
}: {
  params: { ticker: string };
}) {
  const history = await readPortfolioHistory();
  const view = buildView(history.snapshots, params.ticker);
  if (!view || !view.holding) notFound();

  const h = view.holding;
  const currentPrice = await getClose(h.ticker).catch(() => null);
  const ret = simpleReturn(h.entry_price ?? null, currentPrice);
  const retTone = ret != null ? (ret >= 0 ? "text-emerald-400" : "text-rose-400") : "text-zinc-600";

  return (
    <div className="space-y-8">
      <Link href="/" className="inline-block text-sm text-zinc-500 hover:text-gold">
        ← back
      </Link>

      <section className="space-y-2">
        <div className="flex flex-wrap items-baseline gap-3">
          <GoldGlow as="h1" className="text-4xl font-bold">
            {view.ticker}
          </GoldGlow>
          {view.isCurrent ? (
            <span className="rounded-full border border-emerald-400/40 bg-emerald-400/10 px-2 py-0.5 text-xs text-emerald-400">
              holding
            </span>
          ) : (
            <span className="rounded-full border border-rose-400/40 bg-rose-400/10 px-2 py-0.5 text-xs text-rose-400">
              removed
            </span>
          )}
        </div>
        <p className="text-xs text-zinc-500">
          added: {h.entry_date ?? "—"}
          {!view.isCurrent && view.removedDate && <> · removed: {view.removedDate}</>}
        </p>
        <Disclaimer />
      </section>

      {/* Position info */}
      <section className="space-y-4">
        <h2 className="text-sm uppercase tracking-wider text-zinc-500">Position info</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <Stat label="Weight" value={`${(h.weight * 100).toFixed(1)}%`} tone="text-gold" />
          <Stat label="Entry" value={h.entry_price != null ? `$${h.entry_price.toFixed(2)}` : "—"} />
          <Stat label="Current" value={currentPrice != null ? `$${currentPrice.toFixed(2)}` : "—"} />
          <Stat label="Change" value={formatPct(ret)} tone={retTone} />
          <Stat label="Entry date" value={h.entry_date ?? "—"} />
        </div>
      </section>

      {!view.isCurrent && (
        <section className="space-y-3">
          <h2 className="text-sm uppercase tracking-wider text-zinc-500">Removed</h2>
          <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-5 text-sm">
            <p className="text-zinc-500">除外日: {view.removedDate ?? "—"}</p>
            <p className="mt-2 whitespace-pre-wrap text-amber-400">
              撤退理由: {view.removedReason ?? "（理由の記録なし）"}
            </p>
          </div>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-sm uppercase tracking-wider text-zinc-500">Claude thesis</h2>
        <div className="whitespace-pre-wrap rounded-lg border border-zinc-800 bg-zinc-950 p-5 text-sm leading-relaxed text-zinc-300">
          {h.thesis}
        </div>
        {h.entry_basis && (
          <>
            <h2 className="pt-2 text-sm uppercase tracking-wider text-zinc-500">
              Entry basis
            </h2>
            <div className="whitespace-pre-wrap rounded-lg border border-zinc-800 bg-zinc-950 p-5 text-sm leading-relaxed text-zinc-300">
              {h.entry_basis}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
