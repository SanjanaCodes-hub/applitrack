"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  STATUS_OPTIONS,
  type Application,
  type ApplicationStatus,
} from "@/types/application";

interface ApplicationModalProps {
  initialData: Application | null;
  onClose: () => void;
  onSave: (data: Omit<Application, "id">, existingId?: string) => void;
}

export function ApplicationModal({
  initialData,
  onClose,
  onSave,
}: ApplicationModalProps) {
  const isEditing = initialData !== null;

  const [company, setCompany] = useState(initialData?.company ?? "");
  const [role, setRole] = useState(initialData?.role ?? "");
  const [location, setLocation] = useState(initialData?.location ?? "");
  const [stipend, setStipend] = useState(
    initialData?.stipend !== undefined ? String(initialData.stipend) : ""
  );
  const [jobUrl, setJobUrl] = useState(initialData?.jobUrl ?? "");
  const [status, setStatus] = useState<ApplicationStatus>(
    initialData?.status ?? "saved"
  );
  const [appliedAt, setAppliedAt] = useState(
    initialData?.appliedAt ?? new Date().toISOString().slice(0, 10)
  );
  const [followUpAt, setFollowUpAt] = useState(initialData?.followUpAt ?? "");
  const [notes, setNotes] = useState(initialData?.notes ?? "");
  const [error, setError] = useState("");

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!company.trim() || !role.trim() || !location.trim()) {
      setError("Company, role, and location are required.");
      return;
    }

    const trimmedStipend = stipend.trim();
    const parsedStipend = trimmedStipend === "" ? undefined : Number(trimmedStipend);
    if (parsedStipend !== undefined && (Number.isNaN(parsedStipend) || parsedStipend < 0)) {
      setError("Stipend must be a valid positive number.");
      return;
    }

    const trimmedUrl = jobUrl.trim();
    if (
      trimmedUrl !== "" &&
      !trimmedUrl.startsWith("https://") &&
      !trimmedUrl.startsWith("http://")
    ) {
      setError("Job URL must start with https:// or http://");
      return;
    }

    setError("");
    onSave(
      {
        company: company.trim(),
        role: role.trim(),
        location: location.trim(),
        stipend: parsedStipend,
        jobUrl: trimmedUrl || undefined,
        status,
        appliedAt,
        followUpAt: followUpAt || undefined,
        notes: notes.trim() || undefined,
      },
      initialData?.id
    );
  }

  const inputClass =
    "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="application-modal-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <h2
              id="application-modal-title"
              className="text-lg font-semibold text-slate-900"
            >
              {isEditing ? "Edit Application" : "Add Application"}
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              {isEditing
                ? "Update details, stage, or follow-up notes."
                : "Track a new internship opportunity."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </p>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="company" className="text-xs font-medium text-slate-700">
                Company *
              </label>
              <input
                id="company"
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Razorpay"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="role" className="text-xs font-medium text-slate-700">
                Role *
              </label>
              <input
                id="role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Full-Stack Intern"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="location" className="text-xs font-medium text-slate-700">
                Location *
              </label>
              <input
                id="location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Remote / Bengaluru"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="stipend" className="text-xs font-medium text-slate-700">
                Monthly Stipend (INR)
              </label>
              <input
                id="stipend"
                type="number"
                min="0"
                step="500"
                value={stipend}
                onChange={(e) => setStipend(e.target.value)}
                placeholder="e.g. 30000"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="status" className="text-xs font-medium text-slate-700">
                Status
              </label>
              <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
                className={inputClass}
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="appliedAt" className="text-xs font-medium text-slate-700">
                Date Added / Applied
              </label>
              <input
                id="appliedAt"
                type="date"
                value={appliedAt}
                onChange={(e) => setAppliedAt(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="followUpAt" className="text-xs font-medium text-slate-700">
                Follow-up Date
              </label>
              <input
                id="followUpAt"
                type="date"
                value={followUpAt}
                onChange={(e) => setFollowUpAt(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="jobUrl" className="text-xs font-medium text-slate-700">
              Job Posting URL
            </label>
            <input
              id="jobUrl"
              type="url"
              value={jobUrl}
              onChange={(e) => setJobUrl(e.target.value)}
              placeholder="https://company.com/careers/intern"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="notes" className="text-xs font-medium text-slate-700">
              Notes
            </label>
            <textarea
              id="notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Resume version used, recruiter contact, next steps..."
              className={inputClass}
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              {isEditing ? "Save Changes" : "Create Application"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}