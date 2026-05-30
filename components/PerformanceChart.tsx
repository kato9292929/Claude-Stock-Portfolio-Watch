"use client";

// Client-side recharts line chart comparing cumulative returns:
// Claude Portfolio vs SPY vs NASDAQ. Values are fractions (0.05 = +5%).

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

export default function PerformanceChart({
  points,
}: {
  points: PerformancePoint[];
}) {
  if (!points || points.length === 0) {
    return (
      <p className="muted">
        パフォーマンスデータはまだありません（日次ジョブの初回実行後に表示されます）。
      </p>
    );
  }

  return (
    <div style={{ width: "100%", height: 320 }}>
      <ResponsiveContainer>
        <LineChart data={points} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
          <CartesianGrid stroke="#263041" strokeDasharray="3 3" />
          <XAxis dataKey="date" stroke="#8b97a8" fontSize={12} />
          <YAxis
            stroke="#8b97a8"
            fontSize={12}
            tickFormatter={(v) => pct(v as number)}
            width={56}
          />
          <Tooltip
            contentStyle={{
              background: "#141925",
              border: "1px solid #263041",
              borderRadius: 8,
              color: "#e6edf3",
            }}
            formatter={(v: number, name: string) => [pct(v), name]}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="portfolio"
            name="Claude Portfolio"
            stroke="#6ea8fe"
            strokeWidth={2}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="spy"
            name="SPY"
            stroke="#3fb950"
            strokeWidth={2}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="nasdaq"
            name="NASDAQ (QQQ)"
            stroke="#d29922"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
