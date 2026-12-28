import { z } from "zod";

export const APPLICATION_STATUS_VALUES = [
  "saved",
  "applied",
  "oa",
  "interview",
  "offer",
  "rejected",
] as const;

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const optionalText = (maxLen: number) =>
  z
    .string()
    .trim()
    .max(maxLen, `Must be at most ${maxLen} characters.`)
    .nullable()
    .optional()
    .transform((val) => (val === "" || val === undefined ? null : val));

export const applicationSchema = z.object({
  company: z
    .string()
    .trim()
    .min(1, "Company name is required.")
    .max(120, "Company name must be at most 120 characters."),
  role: z
    .string()
    .trim()
    .min(1, "Role is required.")
    .max(120, "Role must be at most 120 characters."),
  location: z
    .string()
    .trim()
    .min(1, "Location is required.")
    .max(120, "Location must be at most 120 characters."),
  stipend: z
    .number()
    .int("Stipend must be a whole number.")
    .min(0, "Stipend cannot be negative.")
    .max(1_000_000, "Stipend must be 10,00,000 or less.")
    .nullable()
    .optional()
    .transform((val) => (val === undefined ? null : val)),
  jobUrl: z
    .string()
    .trim()
    .nullable()
    .optional()
    .transform((val) => (val === "" || val === undefined ? null : val))
    .refine(
      (val) =>
        val === null || val.startsWith("https://") || val.startsWith("http://"),
      "Job URL must start with https:// or http://"
    ),
  status: z.enum(APPLICATION_STATUS_VALUES),
  appliedAt: z
    .string()
    .regex(ISO_DATE_REGEX, "Applied date must be in YYYY-MM-DD format."),
  followUpAt: z
    .string()
    .trim()
    .nullable()
    .optional()
    .transform((val) => (val === "" || val === undefined ? null : val))
    .refine(
      (val) => val === null || ISO_DATE_REGEX.test(val),
      "Follow-up date must be in YYYY-MM-DD format."
    ),
  notes: optionalText(1000),
});

export const applicationIdSchema = z
  .string()
  .uuid("Invalid application ID format.");

export type ApplicationInput = z.infer<typeof applicationSchema>;

/** Converts validated camelCase input into snake_case Postgres columns. */
export function toDbPayload(input: ApplicationInput) {
  return {
    company: input.company,
    role: input.role,
    location: input.location,
    stipend: input.stipend,
    job_url: input.jobUrl,
    status: input.status,
    applied_at: input.appliedAt,
    follow_up_at: input.followUpAt,
    notes: input.notes,
  };
}