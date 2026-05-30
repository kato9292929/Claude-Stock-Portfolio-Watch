"use client";

// Client-side recharts line chart comparing cumulative returns:
// Claude Portfolio (gold) vs SPY (zinc) vs NASDAQ (amber). Values are fractions.
// Colors unified with the dark + gold x402 Inc. theme.

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PerformancePoint } from "@/lib/types";

const pct = (v: number) => `${(v * 100).toFixed(1)}%`;

// Palette pulled from the shared theme.
const GOLD = "#d4af37"; // Claude Portfolio
const ZINC = "#a1a1aa"; // SPY (zinc-400)
const AMBER = "#fbbf24"; // NASDAQ (amber-400)
const GRID = "#27272a"; // zinc-800
const AXIS = "#71717a"; // zinc-500

export default function PerformanceChart({
  points,
  emptyMessage = "日次データが集まり次第表示されます。",
}: {
  points: PerformancePoint[];
  emptyMessage?: string;
}) {
  if (!points || points.length === 0) {
    return <p className="text-sm text-zinc-500">{emptyMessage}</p>;
  }

  return (
    <div style={{ width: "100%", height: 320 }}>
      <ResponsiveContainer>
        <LineChart data={points} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
          <CartesianGrid stroke={GRID} strokeDasharray="3 3" />
          <XAxis dataKey="date" stroke={AXIS} fontSize={12} />
          <YAxis
            stroke={AXIS}
            fontSize={12}
            tickFormatter={(v) => pct(v as number)}
            width={56}
          />
          <Tooltip
            contentStyle={{
              background: "#09090b",
              border: "1px solid #27272a",
              borderRadius: 8,
              color: "#f4f4f5",
              fontFamily: "var(--font-geist-mono), monospace",
            }}
            formatter={(v: number, name: string) => [pct(v), name]}
          />
          <Legend wrapperStyle={{ fontSize: 12, color: "#a1a1aa" }} />
          <Line
            type="monotone"
            dataKey="portfolio"
            name="Claude Portfolio"
            stroke={GOLD}
            strokeWidth={2.5}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="spy"
            name="SPY"
            stroke={ZINC}
            strokeWidth={2}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="nasdaq"
            name="NASDAQ (QQQ)"
            stroke={AMBER}
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
