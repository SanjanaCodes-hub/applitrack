"use client";

import { useEffect, useState } from "react";
import {
  STATUS_OPTIONS,
  type Application,
  type ApplicationStatus,
} from "@/types/application";
import { Navbar } from "@/components/Navbar";
import { SummaryStrip } from "@/components/SummaryStrip";
import { StatusBadge } from "@/components/StatusBadge";
import { ApplicationModal } from "@/components/ApplicationModal";

interface DashboardClientProps {
  initialApplications: Application[];
  userEmail: string;
}

interface ToastState {
  type: "success" | "error";
  message: string;
}

function formatDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

function formatStipend(stipend?: number): string {
  if (stipend === undefined) return "—";
  return `₹${stipend.toLocaleString("en-IN")}/mo`;
}

export function DashboardClient({
  initialApplications,
  userEmail,
}: DashboardClientProps) {
  const [applications, setApplications] =
    useState<Application[]>(initialApplications);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | "all">("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<Application | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Application | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredApplications = applications.filter((app) => {
    const matchesStatus = statusFilter === "all" || app.status === statusFilter;
    const matchesSearch =
      normalizedQuery === "" ||
      app.company.toLowerCase().includes(normalizedQuery) ||
      app.role.toLowerCase().includes(normalizedQuery) ||
      app.location.toLowerCase().includes(normalizedQuery) ||
      (app.notes?.toLowerCase().includes(normalizedQuery) ?? false);
    return matchesStatus && matchesSearch;
  });

  function openAddModal() {
    setEditingApp(null);
    setModalError(null);
    setIsModalOpen(true);
  }

  function openEditModal(app: Application) {
    setEditingApp(app);
    setModalError(null);
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setEditingApp(null);
    setModalError(null);
  }

  async function handleSave(data: Omit<Application, "id">, existingId?: string) {
    setIsSaving(true);
    setModalError(null);

    try {
      const url = existingId
        ? `/api/applications/${existingId}`
        : "/api/applications";
      const method = existingId ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const payload = (await response.json()) as {
        data?: Application;
        error?: string;
      };

      if (!response.ok || !payload.data) {
        setModalError(payload.error ?? "Something went wrong. Please try again.");
        return;
      }

      const savedApp = payload.data;
      if (existingId) {
        setApplications((prev) =>
          prev.map((app) => (app.id === existingId ? savedApp : app))
        );
        setToast({
          type: "success",
          message: `Updated ${savedApp.company}.`,
        });
      } else {
        setApplications((prev) => [savedApp, ...prev]);
        setToast({
          type: "success",
          message: `Added ${savedApp.company} to your pipeline.`,
        });
      }
      closeModal();
    } catch {
      setModalError("Network error. Please check your connection and try again.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);

    try {
      const response = await fetch(`/api/applications/${deleteTarget.id}`, {
        method: "DELETE",
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        setToast({
          type: "error",
          message: payload.error ?? "Failed to delete application.",
        });
        return;
      }

      const deletedCompany = deleteTarget.company;
      setApplications((prev) => prev.filter((app) => app.id !== deleteTarget.id));
      setDeleteTarget(null);
      setToast({
        type: "success",
        message: `Removed ${deletedCompany}.`,
      });
    } catch {
      setToast({
        type: "error",
        message: "Network error while deleting. Please try again.",
      });
    } finally {
      setIsDeleting(false);
    }
  }

  function clearFilters() {
    setSearchQuery("");
    setStatusFilter("all");
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar userEmail={userEmail} onAddClick={openAddModal} />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Applications
            </h1>
            <p className="text-sm text-slate-500">
              Synced live with Supabase PostgreSQL &amp; Row-Level Security.
            </p>
          </div>
          <p className="text-xs font-medium text-slate-500">
            Showing {filteredApplications.length} of {applications.length}
          </p>
        </div>

        <SummaryStrip applications={applications} />

        {/* Search & Status Filter Toolbar */}
        <section className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center">
          <div className="flex-1">
            <label htmlFor="search-apps" className="sr-only">
              Search applications
            </label>
            <input
              id="search-apps"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by company, role, location, or notes..."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            />
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="status-filter" className="sr-only">
              Filter by status
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as ApplicationStatus | "all")
              }
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            >
              <option value="all">All Statuses</option>
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            {(searchQuery !== "" || statusFilter !== "all") && (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
              >
                Clear
              </button>
            )}
          </div>
        </section>

        {/* Applications Table */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          {filteredApplications.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <p className="text-base font-semibold text-slate-900">
                {applications.length === 0
                  ? "No applications yet"
                  : "No matching applications"}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {applications.length === 0
                  ? "Add your first internship application to start tracking your pipeline."
                  : "Try a different search keyword or reset your filters."}
              </p>
              <button
                type="button"
                onClick={applications.length === 0 ? openAddModal : clearFilters}
                className="mt-5 inline-flex items-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
              >
                {applications.length === 0 ? "+ Add Application" : "Clear Filters"}
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Company &amp; Role</th>
                    <th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3">Stipend</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Applied</th>
                    <th className="px-4 py-3">Follow-up</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredApplications.map((app) => (
                    <tr key={app.id} className="transition hover:bg-slate-50/80">
                      <td className="px-4 py-3.5 align-top">
                        <div className="font-medium text-slate-900">
                          {app.jobUrl &&
                          (app.jobUrl.startsWith("https://") ||
                            app.jobUrl.startsWith("http://")) ? (
                            <a
                              href={app.jobUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:underline"
                            >
                              {app.company} ↗
                            </a>
                          ) : (
                            app.company
                          )}
                        </div>
                        <div className="text-xs text-slate-600">{app.role}</div>
                        {app.notes && (
                          <p
                            className="mt-1 max-w-xs truncate text-xs text-slate-400"
                            title={app.notes}
                          >
                            {app.notes}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 align-top text-slate-600">
                        {app.location}
                      </td>
                      <td className="px-4 py-3.5 align-top font-medium text-slate-800">
                        {formatStipend(app.stipend)}
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <StatusBadge status={app.status} />
                      </td>
                      <td className="px-4 py-3.5 align-top whitespace-nowrap text-slate-600">
                        {formatDate(app.appliedAt)}
                      </td>
                      <td className="px-4 py-3.5 align-top whitespace-nowrap text-slate-600">
                        {app.followUpAt ? formatDate(app.followUpAt) : "—"}
                      </td>
                      <td className="px-4 py-3.5 align-top text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditModal(app)}
                          className="rounded-md px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(app)}
                          className="ml-1 rounded-md px-2.5 py-1 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {isModalOpen && (
        <ApplicationModal
          key={editingApp?.id ?? "new"}
          initialData={editingApp}
          isSaving={isSaving}
          serverError={modalError}
          onClose={closeModal}
          onSave={handleSave}
        />
      )}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          onClick={() => {
            if (!isDeleting) setDeleteTarget(null);
          }}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-base font-semibold text-slate-900">
              Delete application?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              This will permanently remove{" "}
              <span className="font-medium">{deleteTarget.company}</span> (
              {deleteTarget.role}) from your database.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="rounded-lg bg-rose-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div
          role="status"
          className={`fixed right-5 bottom-5 z-50 flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium shadow-lg ${
            toast.type === "success"
              ? "bg-slate-900 text-white"
              : "bg-rose-600 text-white"
          }`}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setToast(null)}
            className="text-white/70 hover:text-white"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}