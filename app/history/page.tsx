import Disclaimer from "@/components/Disclaimer";
import PerformanceChart from "@/components/PerformanceChart";
import { readPerformanceHistory, readPortfolioHistory } from "@/lib/data";
import { formatPct } from "@/lib/portfolio";
import type { PortfolioChange } from "@/lib/types";

export const dynamic = "force-dynamic";

const ACTION_LABEL: Record<PortfolioChange["action"], string> = {
  added: "追加",
  removed: "除外",
  weight_changed: "比率変更",
};

function changeDetail(c: PortfolioChange): string {
  if (c.action === "weight_changed" && c.from != null && c.to != null) {
    return `${formatPct(c.from, 0)} → ${formatPct(c.to, 0)}`;
  }
  return "";
}

export default async function HistoryPage() {
  const history = await readPortfolioHistory();
  const perf = await readPerformanceHistory();
  const snapshots = [...history.snapshots].reverse();

  return (
    <>
      <h1>ポートフォリオ変更履歴</h1>
      <p className="muted">週ごとの銘柄の追加・除外・比率変更と、その理由を記録しています。</p>
      <Disclaimer />

      <section className="panel">
        <h2 style={{ marginTop: 0 }}>パフォーマンス推移</h2>
        <PerformanceChart points={perf.points} />
      </section>

      {snapshots.length === 0 ? (
        <p className="empty">まだ履歴がありません。</p>
      ) : (
        snapshots.map((s) => (
          <section className="panel" key={s.effective_date + s.generated_at}>
            <h2 style={{ marginTop: 0 }}>{s.effective_date} 週</h2>
            <p className="muted" style={{ fontSize: "0.82rem" }}>
              生成: {new Date(s.generated_at).toUTCString()} ／ モデル: {s.model}
            </p>

            {s.changes_from_previous.length === 0 ? (
              <p className="muted">前週からの変更なし（初週、または保有維持）。</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>区分</th>
                    <th>ティッカー</th>
                    <th>変更</th>
                    <th>理由</th>
                  </tr>
                </thead>
                <tbody>
                  {s.changes_from_previous.map((c, i) => (
                    <tr key={i}>
                      <td>
                        <span className={`badge ${c.action}`}>
                          {ACTION_LABEL[c.action]}
                        </span>
                      </td>
                      <td className="ticker">{c.ticker}</td>
                      <td>{changeDetail(c)}</td>
                      <td>{c.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {s.rationale && (
              <details style={{ marginTop: 12 }}>
                <summary className="muted">今週のテーゼを表示</summary>
                <p className="thesis" style={{ marginTop: 8 }}>
                  {s.rationale}
                </p>
              </details>
            )}
          </section>
        ))
      )}
    </>
  );
}
