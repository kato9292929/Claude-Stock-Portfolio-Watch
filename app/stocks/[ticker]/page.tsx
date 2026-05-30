import Link from "next/link";
import { notFound } from "next/navigation";
import Disclaimer from "@/components/Disclaimer";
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

  return (
    <>
      <Link href="/" className="back-link">
        ← トップに戻る
      </Link>
      <h1>
        <span className="ticker">{view.ticker}</span>{" "}
        {view.isCurrent ? (
          <span className="badge added">保有中</span>
        ) : (
          <span className="badge removed">除外済み</span>
        )}
      </h1>
      <Disclaimer />

      <section className="panel">
        <div className="stat-grid">
          <div className="stat">
            <div className="label">比率 (weight)</div>
            <div className="value">{(h.weight * 100).toFixed(1)}%</div>
          </div>
          <div className="stat">
            <div className="label">エントリー日</div>
            <div className="value" style={{ fontSize: "1.1rem" }}>
              {h.entry_date ?? "—"}
            </div>
          </div>
          <div className="stat">
            <div className="label">エントリー価格</div>
            <div className="value" style={{ fontSize: "1.1rem" }}>
              {h.entry_price != null ? `$${h.entry_price.toFixed(2)}` : "—"}
            </div>
          </div>
          <div className="stat">
            <div className="label">現在価格</div>
            <div className="value" style={{ fontSize: "1.1rem" }}>
              {currentPrice != null ? `$${currentPrice.toFixed(2)}` : "—"}
            </div>
          </div>
          <div className="stat">
            <div className="label">リターン</div>
            <div
              className={`value ${
                ret != null ? (ret >= 0 ? "pos" : "neg") : ""
              }`}
            >
              {formatPct(ret)}
            </div>
          </div>
        </div>
      </section>

      {!view.isCurrent && (
        <section className="panel">
          <h2 style={{ marginTop: 0 }}>除外について</h2>
          <p>除外日: {view.removedDate ?? "—"}</p>
          <p className="thesis">撤退理由: {view.removedReason ?? "（理由の記録なし）"}</p>
        </section>
      )}

      <section className="panel">
        <h2 style={{ marginTop: 0 }}>Thesis（Claude による投資テーゼ）</h2>
        <p className="thesis">{h.thesis}</p>
        {h.entry_basis && (
          <>
            <h2>エントリー根拠</h2>
            <p className="thesis">{h.entry_basis}</p>
          </>
        )}
      </section>
    </>
  );
}
