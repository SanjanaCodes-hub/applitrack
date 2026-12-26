import type { ApplicationStatus } from "@/types/application";

const STATUS_STYLES: Record<ApplicationStatus, { label: string; className: string }> = {
  saved: {
    label: "Saved",
    className: "bg-slate-100 text-slate-700 ring-slate-200",
  },
  applied: {
    label: "Applied",
    className: "bg-blue-50 text-blue-700 ring-blue-200",
  },
  oa: {
    label: "OA / Test",
    className: "bg-amber-50 text-amber-800 ring-amber-200",
  },
  interview: {
    label: "Interview",
    className: "bg-purple-50 text-purple-700 ring-purple-200",
  },
  offer: {
    label: "Offer",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
  rejected: {
    label: "Rejected",
    className: "bg-rose-50 text-rose-700 ring-rose-200",
  },
};

interface StatusBadgeProps {
  status: ApplicationStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const { label, className } = STATUS_STYLES[status];

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${className}`}
    >
      {label}
    </span>
  );
}