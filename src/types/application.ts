export type ApplicationStatus =
  | "saved"
  | "applied"
  | "oa"
  | "interview"
  | "offer"
  | "rejected";

export interface Application {
  id: string;
  company: string;
  role: string;
  location: string;
  stipend?: number; // monthly INR, optional
  jobUrl?: string;  // optional link to job posting
  status: ApplicationStatus;
  appliedAt: string;   // ISO date string e.g. "2026-12-26"
  followUpAt?: string; // optional reminder date
  notes?: string;
}

export const STATUS_OPTIONS: { value: ApplicationStatus; label: string }[] = [
  { value: "saved", label: "Saved" },
  { value: "applied", label: "Applied" },
  { value: "oa", label: "OA / Test" },
  { value: "interview", label: "Interview" },
  { value: "offer", label: "Offer" },
  { value: "rejected", label: "Rejected" },
];