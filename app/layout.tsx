import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Claude Stock Portfolio Watch",
  description:
    "Claude が毎週選ぶ米株 paper portfolio を SPY / NASDAQ と比較して公開する長期プロジェクト。実取引なし・投資助言ではありません。",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body>
        <header className="site-header">
          <div className="container header-inner">
            <Link href="/" className="brand">
              📈 Claude Stock Portfolio Watch
            </Link>
            <nav className="nav">
              <Link href="/">現在</Link>
              <Link href="/history">履歴</Link>
              <a href="/api/portfolio/current" target="_blank" rel="noreferrer">
                API
              </a>
            </nav>
          </div>
        </header>
        <main className="container">{children}</main>
        <footer className="site-footer">
          <div className="container">
            <p>
              ⚠️ これは <strong>paper portfolio</strong>（仮想ポートフォリオ）です。
              実際の売買は一切行っていません。本サイトの内容は{" "}
              <strong>投資助言ではありません</strong>。銘柄選定は Claude API
              の出力をそのまま掲載しており、人間による編集は行っていません。
              投資判断はご自身の責任で行ってください。
            </p>
            <p className="muted">
              Claude Stock Portfolio Watch — an APAC-perspective public paper
              portfolio experiment. Not investment advice. No real money traded.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
