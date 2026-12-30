import type { ApplicationStatus } from "@/types/application";
import { APPLICATION_STATUS_VALUES } from "@/lib/validations/application";

export const PAGE_SIZE = 8; // 22 seeded rows -> 3 clean real pages!

export const SORT_OPTIONS = [
  { value: "applied_desc", label: "Applied: Newest" },
  { value: "applied_asc", label: "Applied: Oldest" },
  { value: "stipend_desc", label: "Stipend: High → Low" },
  { value: "company_asc", label: "Company: A → Z" },
] as const;

export type SortOption = (typeof SORT_OPTIONS)[number]["value"];

export interface ApplicationQueryParams {
  q: string;
  status: ApplicationStatus | "all";
  sort: SortOption;
  page: number;
}

type RawSearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

/** Strips PostgREST filter syntax characters so search stays safe & valid. */
export function sanitizeSearch(raw: string): string {
  return raw.replace(/[,()%\\]/g, "").trim().slice(0, 80);
}

export function parseApplicationQuery(
  raw: RawSearchParams
): ApplicationQueryParams {
  const q = sanitizeSearch(firstValue(raw.q));

  const rawStatus = firstValue(raw.status);
  const status: ApplicationStatus | "all" = (
    APPLICATION_STATUS_VALUES as readonly string[]
  ).includes(rawStatus)
    ? (rawStatus as ApplicationStatus)
    : "all";

  const rawSort = firstValue(raw.sort);
  const validSorts = SORT_OPTIONS.map((opt) => opt.value) as readonly string[];
  const sort: SortOption = validSorts.includes(rawSort)
    ? (rawSort as SortOption)
    : "applied_desc";

  const parsedPage = Number.parseInt(firstValue(raw.page), 10);
  const page = Number.isFinite(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

  return { q, status, sort, page };
}

export function buildQueryString(
  params: Partial<ApplicationQueryParams>
): string {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.status && params.status !== "all") search.set("status", params.status);
  if (params.sort && params.sort !== "applied_desc") search.set("sort", params.sort);
  if (params.page && params.page > 1) search.set("page", String(params.page));
  const qs = search.toString();
  return qs ? `?${qs}` : "/";
}