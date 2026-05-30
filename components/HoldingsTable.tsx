"use client";

// Holdings table for the current portfolio. Pure presentation over the snapshot
// data it's handed (no fetching). Rows are clickable -> /stocks/[ticker], with a
// real anchor on the ticker for keyboard/screen-reader access.

import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Holding } from "@/lib/types";

function firstLine(text: string, max = 96): string {
  const line = (text || "").split("\n")[0].trim();
  return line.length > max ? line.slice(0, max) + "…" : line;
}

export default function HoldingsTable({ holdings }: { holdings: Holding[] }) {
  const router = useRouter();

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-zinc-800 text-left text-[0.7rem] uppercase tracking-wider text-zinc-500">
            <th className="py-2 pr-4 font-medium">Ticker</th>
            <th className="py-2 pr-4 text-right font-medium">Weight</th>
            <th className="py-2 pr-4 text-right font-medium">Entry</th>
            <th className="py-2 pr-4 font-medium">Thesis</th>
            <th className="py-2 font-medium" aria-hidden />
          </tr>
        </thead>
        <tbody>
          {holdings.map((h) => {
            const href = `/stocks/${encodeURIComponent(h.ticker)}`;
            return (
              <tr
                key={h.ticker}
                onClick={() => router.push(href)}
                className="cursor-pointer border-b border-zinc-900 transition-colors hover:border-gold/40 hover:bg-zinc-900"
              >
                <td className="py-3 pr-4">
                  <Link
                    href={href}
                    onClick={(e) => e.stopPropagation()}
                    className="font-bold text-gold hover:underline"
                  >
                    {h.ticker}
                  </Link>
                </td>
                <td className="py-3 pr-4 text-right tabular-nums text-zinc-300">
                  {(h.weight * 100).toFixed(1)}%
                </td>
                <td className="py-3 pr-4 text-right tabular-nums text-zinc-400">
                  {h.entry_price != null ? `$${h.entry_price.toFixed(2)}` : "—"}
                </td>
                <td className="py-3 pr-4 text-zinc-400">{firstLine(h.thesis)}</td>
                <td className="py-3 text-right text-zinc-600">→</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
