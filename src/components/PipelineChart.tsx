"use client";

import type { ApplicationStatus } from "@/types/application";

interface PipelineChartProps {
  statusCounts: Record<ApplicationStatus, number>;
  activeStatus: ApplicationStatus | "all";
  onSelectStatus: (status: ApplicationStatus | "all") => void;
}

const STAGES: {
  key: ApplicationStatus;
  label: string;
  barClass: string;
}[] = [
  { key: "saved", label: "Saved", barClass: "bg-slate-400" },
  { key: "applied", label: "Applied", barClass: "bg-blue-500" },
  { key: "oa", label: "OA / Test", barClass: "bg-amber-500" },
  { key: "interview", label: "Interview", barClass: "bg-purple-500" },
  { key: "offer", label: "Offer", barClass: "bg-emerald-500" },
  { key: "rejected", label: "Rejected", barClass: "bg-rose-400" },
];

export function PipelineChart({
  statusCounts,
  activeStatus,
  onSelectStatus,
}: PipelineChartProps) {
  const total = Object.values(statusCounts).reduce((sum, n) => sum + n, 0);
  const submitted = total - statusCounts.saved;
  const progressed =
    statusCounts.oa + statusCounts.interview + statusCounts.offer;
  const interviewed = statusCounts.interview + statusCounts.offer;

  const responseRate = submitted > 0 ? Math.round((progressed / submitted) * 100) : 0;
  const interviewRate = submitted > 0 ? Math.round((interviewed / submitted) * 100) : 0;

  return (
    <section
      aria-label="Pipeline funnel breakdown"
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Pipeline Funnel
          </h2>
          <p className="text-xs text-slate-500">
            Click any stage to filter your table (URL updates automatically).
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <span className="text-slate-600">
            Response rate:{" "}
            <strong className="font-semibold text-slate-900">
              {responseRate}%
            </strong>
          </span>
          <span className="text-slate-600">
            Interview rate:{" "}
            <strong className="font-semibold text-purple-700">
              {interviewRate}%
            </strong>
          </span>
        </div>
      </div>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {STAGES.map((stage) => {
          const count = statusCounts[stage.key];
          const pct = total > 0 ? Math.round((count / total) * 100) : 0;
          const isSelected = activeStatus === stage.key;

          return (
            <button
              key={stage.key}
              type="button"
              onClick={() =>
                onSelectStatus(isSelected ? "all" : stage.key)
              }
              className={`rounded-lg border px-3 py-2 text-left transition ${
                isSelected
                  ? "border-slate-900 bg-slate-50 ring-1 ring-slate-900"
                  : "border-slate-200 hover:border-slate-300 hover:bg-slate-50/70"
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700">{stage.label}</span>
                <span className="text-slate-500">
                  <strong className="font-semibold text-slate-900">{count}</strong>{" "}
                  ({pct}%)
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${stage.barClass}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}