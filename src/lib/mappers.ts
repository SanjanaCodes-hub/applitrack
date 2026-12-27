import type { Application, ApplicationStatus } from "@/types/application";

export interface ApplicationRow {
  id: string;
  user_id: string;
  company: string;
  role: string;
  location: string;
  stipend: number | null;
  job_url: string | null;
  status: ApplicationStatus;
  applied_at: string;
  follow_up_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export function mapApplicationRow(row: ApplicationRow): Application {
  return {
    id: row.id,
    company: row.company,
    role: row.role,
    location: row.location,
    stipend: row.stipend ?? undefined,
    jobUrl: row.job_url ?? undefined,
    status: row.status,
    appliedAt: row.applied_at,
    followUpAt: row.follow_up_at ?? undefined,
    notes: row.notes ?? undefined,
  };
}