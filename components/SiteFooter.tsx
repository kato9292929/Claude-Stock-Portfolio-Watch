// Footer in the shared x402 Inc. style: muted, monospace, top border.

const REPO_URL = "https://github.com/kato9292929/Claude-Stock-Portfolio-Watch";

export default function SiteFooter() {
  return (
    <footer className="border-t border-zinc-800 bg-black">
      <div className="mx-auto max-w-5xl px-5 py-6 text-xs text-zinc-500">
        <p>
          Claude Stock Portfolio Watch · paper portfolio · not investment advice
        </p>
        <p className="mt-1">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-gold"
          >
            github.com/kato9292929/Claude-Stock-Portfolio-Watch
          </a>
        </p>
        <p className="mt-3 text-zinc-600">
          銘柄選定は Claude API の出力をそのまま掲載しており、人間による編集は行っていません。
          投資判断はご自身の責任で行ってください。
        </p>
      </div>
    </footer>
  );
}
