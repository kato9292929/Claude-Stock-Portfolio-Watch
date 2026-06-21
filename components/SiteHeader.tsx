import Link from "next/link";
import GoldGlow from "./GoldGlow";

// Terminal-style sticky header:
//   $ claude-stock-portfolio          [現在] [履歴] [API]
//     paper portfolio · APAC perspective

// Portfolio leads the nav (it's the main view), followed by History and API.
const NAV = [
  { href: "/", label: "Portfolio" },
  { href: "/history", label: "History" },
  { href: "/api/portfolio/current", label: "API", external: true },
];

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-zinc-800 bg-black/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3">
        <div className="min-w-0">
          <Link href="/" className="flex items-baseline gap-2">
            <span className="text-zinc-500 select-none">$</span>
            <GoldGlow
              animated
              className="truncate text-2xl font-bold sm:text-3xl"
            >
              claude-stock-portfolio
            </GoldGlow>
          </Link>
          <p className="mt-0.5 pl-4 text-xs text-zinc-500">
            paper portfolio · APAC perspective
          </p>
        </div>
        <nav aria-label="メインナビゲーション" className="flex shrink-0 gap-4 text-sm">
          {NAV.map((item) =>
            item.external ? (
              <a
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noreferrer"
                className="text-zinc-400 transition-colors hover:text-gold"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className="text-zinc-400 transition-colors hover:text-gold"
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>
      </div>
    </header>
  );
}
