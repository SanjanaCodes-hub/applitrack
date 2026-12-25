# AppliTrack

A full-stack job and internship application tracker built to manage outreach, statuses, and follow-ups in one place.

## Tech Stack
- **Frontend & API:** Next.js (App Router), TypeScript, Tailwind CSS
- **Database & Auth:** Supabase (PostgreSQL + Auth)
- **Validation & Icons:** Zod, Lucide React
- **Deployment:** Vercel

## MVP User Flows
1. Sign up, log in, or click **Try Demo Account**.
2. Create, view, edit, and delete internship/job applications.
3. Update status (`saved → applied → oa → interview → offer → rejected`) and follow-up date.
4. Search by company/role, filter by status, sort by date, with URL-synced pagination.
5. View a summary strip with stage counts and response rate.

## Planned Database Tables
- `applications`: `id`, `user_id`, `company`, `role`, `job_url`, `location`, `stipend`, `status`, `applied_at`, `follow_up_at`, `notes`, `created_at`, `updated_at`
- `application_events`: `id`, `application_id`, `user_id`, `event_type`, `note`, `event_date`, `created_at`

## Out of Scope (v1)
- Chrome extension, email scraping, AI resume rewriter, team collaboration.