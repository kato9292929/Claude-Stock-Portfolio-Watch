import Link from "next/link";
import Disclaimer from "@/components/Disclaimer";
import PerformanceChart from "@/components/PerformanceChart";
import { getCurrentSnapshot, readPerformanceHistory } from "@/lib/data";
import { formatPct, latestPerformance } from "@/lib/portfolio";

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

function signClass(v: number | null | undefined): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "";
  return v >= 0 ? "pos" : "neg";
}

export default async function HomePage() {
  const snapshot = await getCurrentSnapshot();
  const perf = await readPerformanceHistory();
  const latest = latestPerformance(perf.points);

  return (
    <>
      <h1>現在の Claude Portfolio</h1>
      <p className="muted">
        Claude が毎週選定する米株 10 銘柄の仮想ポートフォリオを、SPY / NASDAQ
        と比較して公開しています。
      </p>
      <Disclaimer />

      <section className="panel">
        <h2 style={{ marginTop: 0 }}>パフォーマンス（開始来）</h2>
        <div className="stat-grid">
          <div className="stat">
            <div className="label">Claude Portfolio</div>
            <div className={`value ${signClass(latest?.portfolio)}`}>
              {formatPct(latest?.portfolio)}
            </div>
          </div>
          <div className="stat">
            <div className="label">SPY</div>
            <div className={`value ${signClass(latest?.spy)}`}>
              {formatPct(latest?.spy)}
            </div>
          </div>
          <div className="stat">
            <div className="label">NASDAQ (QQQ)</div>
            <div className={`value ${signClass(latest?.nasdaq)}`}>
              {formatPct(latest?.nasdaq)}
            </div>
          </div>
          <div className="stat">
            <div className="label">vs SPY (超過)</div>
            <div
              className={`value ${signClass(
                latest ? latest.portfolio - latest.spy : null,
              )}`}
            >
              {latest ? formatPct(latest.portfolio - latest.spy) : "—"}
            </div>
          </div>
        </div>
        <div style={{ marginTop: 18 }}>
          <PerformanceChart points={perf.points} />
        </div>
        <p className="muted" style={{ fontSize: "0.82rem" }}>
          開始日: {perf.start_date} ／ 最新データ: {latest?.date ?? "—"}
        </p>
      </section>

      <section className="panel">
        <h2 style={{ marginTop: 0 }}>保有銘柄</h2>
        {!snapshot ? (
          <p className="empty">
            まだポートフォリオが生成されていません。
            <br />
            <code>npm run update:portfolio</code> を実行すると最初の選定が行われます。
          </p>
        ) : (
          <>
            <p className="muted" style={{ fontSize: "0.85rem" }}>
              最終更新: {new Date(snapshot.generated_at).toUTCString()} ／ 次回更新予定:{" "}
              {nextMondayJst()} ／ モデル: {snapshot.model}
            </p>
            <table>
              <thead>
                <tr>
                  <th>ティッカー</th>
                  <th>比率</th>
                  <th>サマリ</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {snapshot.holdings.map((h) => (
                  <tr key={h.ticker}>
                    <td className="ticker">{h.ticker}</td>
                    <td>{(h.weight * 100).toFixed(1)}%</td>
                    <td>{h.thesis.split("\n")[0].slice(0, 120)}</td>
                    <td>
                      <Link href={`/stocks/${encodeURIComponent(h.ticker)}`}>
                        詳細 →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </section>

      {snapshot?.rationale && (
        <section className="panel">
          <h2 style={{ marginTop: 0 }}>今週のテーゼ（Claude の reasoning）</h2>
          <p className="thesis">{snapshot.rationale}</p>
        </section>
      )}
    </>
  );
}
