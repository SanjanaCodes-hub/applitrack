import type { Application } from "@/types/application";

interface SummaryStripProps {
  applications: Application[];
}

export function SummaryStrip({ applications }: SummaryStripProps) {
  const total = applications.length;
  const active = applications.filter(
    (app) => app.status !== "saved" && app.status !== "rejected"
  ).length;
  const oaCount = applications.filter((app) => app.status === "oa").length;
  const interviewCount = applications.filter((app) => app.status === "interview").length;
  const offerCount = applications.filter((app) => app.status === "offer").length;

  const stats = [
    { label: "Total Tracked", value: total, accent: "text-slate-900" },
    { label: "Active Pipeline", value: active, accent: "text-blue-700" },
    { label: "OA / Tests", value: oaCount, accent: "text-amber-700" },
    { label: "Interviews", value: interviewCount, accent: "text-purple-700" },
    { label: "Offers", value: offerCount, accent: "text-emerald-700" },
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