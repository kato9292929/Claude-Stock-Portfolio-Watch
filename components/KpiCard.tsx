import { formatPct } from "@/lib/portfolio";

// Reusable KPI card. Shows a label, a large monospace percentage (emerald for
// positive, rose for negative), and a sub-label. When there's no data yet the
// "—" placeholder sits over a subtle gold wash so the card never looks empty.

export default function KpiCard({
  label,
  value,
  subLabel,
}: {
  label: string;
  value: number | null | undefined;
  subLabel?: string;
}) {
  const hasData = value !== null && value !== undefined && Number.isFinite(value);
  const tone = !hasData
    ? "text-zinc-600"
    : (value as number) >= 0
      ? "text-emerald-400"
      : "text-rose-400";

  return (
    <div
      className="relative overflow-hidden rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-4"
      role="group"
      aria-label={label}
    >
      {/* subtle gold wash so empty/initial state still reads as "alive" */}
      {!hasData && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-gold/[0.07] via-transparent to-transparent"
        />
      )}
      <div className="relative">
        <div className="text-[0.7rem] uppercase tracking-wider text-zinc-500">
          {label}
        </div>
        <div className={`mt-2 font-mono text-3xl font-bold tabular-nums ${tone}`}>
          {hasData ? formatPct(value) : "—"}
        </div>
        {subLabel && <div className="mt-1 text-[0.7rem] text-zinc-500">{subLabel}</div>}
      </div>
    </div>
  );
}
