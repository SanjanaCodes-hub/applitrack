import type { ApplicationStatus } from "@/types/application";

interface SummaryStripProps {
  statusCounts: Record<ApplicationStatus, number>;
}

export function SummaryStrip({ statusCounts }: SummaryStripProps) {
  const total = Object.values(statusCounts).reduce((sum, n) => sum + n, 0);
  const active =
    statusCounts.applied +
    statusCounts.oa +
    statusCounts.interview +
    statusCounts.offer;

  const stats = [
    { label: "Total Tracked", value: total, accent: "text-slate-900" },
    { label: "Active Pipeline", value: active, accent: "text-blue-700" },
    { label: "OA / Tests", value: statusCounts.oa, accent: "text-amber-700" },
    { label: "Interviews", value: statusCounts.interview, accent: "text-purple-700" },
    { label: "Offers", value: statusCounts.offer, accent: "text-emerald-700" },
  ];

  return (
    <section
      aria-label="Pipeline summary"
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
    >
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 shadow-xs"
        >
          <p className="text-xs font-medium text-slate-500">{stat.label}</p>
          <p className={`mt-1 text-2xl font-semibold tracking-tight ${stat.accent}`}>
            {stat.value}
          </p>
        </div>
      ))}
    </section>
  );
}