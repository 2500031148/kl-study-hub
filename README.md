# KL Study Hub

Mobile-first full-stack web platform built for **KL University B.Tech** students: curated Study Hub notes & PYQs, spam-free Community topic feeds with WhatsApp links, and a daily Internships board with external apply links + device-local **Saved / Applied** tracking — **zero student login required**.

- **Live App:** [kl-study-hub-ssa1.vercel.app](https://kl-study-hub-ssa1.vercel.app)
- **Repository:** [github.com/2500031148/kl-study-hub](https://github.com/2500031148/kl-study-hub)

---

## Features

- **Study Hub (`/study-hub`)** — Filter B.Tech notes, PYQs, lab manuals, syllabi, and roadmaps by branch (`all`, `cse`, `csit`, `aids`, `ece`, `eee`, `me`, `ce`, `bt`), year, odd/even semester, subject, type, and keyword. URL-safe filters make it easy to copy and share filtered links straight into WhatsApp.
- **Internships Board (`/internships`)** — Daily curated roles with external apply links, tabs for **Open / All / Saved / Applied**, work mode / eligible year / tag filters, client-side **India time (`Asia/Kolkata`)** deadline checks, and `localStorage` tracking (gracefully falls back in memory if storage is blocked).
- **Community Feeds (`/community`)** — Admin-curated announcements, roadmaps, and internship alerts linked directly to topic WhatsApp Channels / Groups for live chat (zero anonymous spam risk).
- **Protected Admin Console (`/admin`)** — Server-action login backed by Supabase Auth + `public.admin_users` allowlist, site settings (main WhatsApp link & banner), Study Hub & Subjects CRUD, fast daily Internship posting (with optional one-click alert post to `/community/internships`), and Community Groups/Posts CRUD.
- **Day-1 Bulk Import & Weekly Backups** — Local CSV bulk-import CLI (`npm run import:resources`) authenticating with admin email/password, plus a weekly GitHub Actions backup & keep-alive workflow (`.github/workflows/weekly-backup.yml`).

---

## Tech Stack

- **Frontend & Server:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Backend & Database:** Supabase (PostgreSQL, Auth, Row Level Security, `@supabase/ssr`)
- **Validation & Safety:** Zod, `react-markdown` (raw HTML disabled, `https://`-only link sanitizer)
- **Testing & Tooling:** Vitest (`tests/`), ESLint, `tsx`, `csv-parse`
- **Hosting:** Vercel Hobby *(non-commercial use only)*

---

## Security & Architecture Highlights

- **No student login, no student PII stored** on the server in v1; only admin accounts exist in `public.admin_users`.
- **Supabase publishable key only** (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) — no legacy `anon` env names, no `service_role` / secret keys in web code or scripts, and no browser-side Supabase client.
- **Explicit SQL `GRANT`s + RLS on every table** using `TO anon` / `TO authenticated` clauses (never deprecated `auth.role()`). Admin helper `private.is_admin()` lives in a non-exposed `private` schema.
- **Database integrity constraints:** URL-safe branch allowlist, year/semester parity check (e.g., blocks Year 1 + Sem 7), `https://`-only URL checks, `unique (title, external_url)` dedupe constraint, and parent-community `is_published = true` check on `community_posts`.
- **ISR caching (`revalidate = 120`)** for fast WhatsApp traffic bursts, plus `revalidatePath('/', 'layout')` after every admin edit and client-side IST deadline evaluation so expired internships never show an active Apply button.

---

## Project Structure

```text
src/
  app/                 App Router pages (/, /study-hub, /internships, /community, /admin)
  components/          UI components, SafeMarkdown, inline SVG Icons, browser filters
  lib/                 Constants, Zod validation, IST dates, tracker, CSV parser, Supabase SSR helpers
scripts/
  import-study-resources.ts   Local admin-authenticated CSV bulk import CLI
  export-backup.ts            JSON snapshot export & Supabase keep-alive script
  sample-study-resources.csv  Template CSV showing expected columns
supabase/
  migrations/          Initial schema, explicit GRANTs, RLS policies & constraints
  seed.sql             Optional starter seed data
  tests/               rls_verification.sql (6 transactional PASS/FAIL checks)
tests/                 Vitest unit tests (validation, dates, tracker, import, markdown)
docs/supabase-setup.md Step-by-step Supabase & launch guide
```

---

## Local Development

```bash
git clone https://github.com/2500031148/kl-study-hub.git
cd kl-study-hub
npm install
npm run dev
```

Without `.env.local`, the app runs in **Preview mode** with realistic sample data so you can explore every student flow immediately.

## Production Setup (Supabase + Vercel)

1. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
2. Follow [docs/supabase-setup.md](docs/supabase-setup.md) to run:
   - `supabase/migrations/20261226000001_initial_schema.sql`
   - `supabase/tests/rls_verification.sql` (confirm all 6 `PASS:` notices)
   - Disable public signups in Supabase Auth and insert admin UUIDs into `public.admin_users`
3. Deploy to Vercel with `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `NEXT_PUBLIC_SITE_URL` (`Config` type).
   - *Do **not** add `ADMIN_EMAIL` or `ADMIN_PASSWORD` to Vercel.*
4. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to **GitHub → Settings → Secrets and variables → Actions** to enable weekly backups & pause prevention.

---

## Bulk Importing Study Materials

1. Copy `scripts/sample-study-resources.csv` to `materials.csv` (already gitignored) and ensure every Google Drive link uses `https://` and is shared as **"Anyone with the link" (Viewer)**.
2. Run locally with a hidden password prompt:

```bash
set -a && source .env.local && set +a
read -s "ADMIN_PASSWORD?Enter Supabase admin password: " && echo
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD="$ADMIN_PASSWORD" npm run import:resources -- ./materials.csv
unset ADMIN_PASSWORD
```

---

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start local dev server |
| `npm test` | Run Vitest unit tests (`tests/`) |
| `npm run typecheck` | Run TypeScript check (`tsc --noEmit`) |
| `npm run lint` | Run ESLint |
| `npm run build` | Production build check |
| `npm run import:resources -- <csv>` | Admin-authenticated CSV bulk import |
| `npm run backup:export` | Export public tables snapshot to `backups/` |

---

## Roadmap (v2 Ideas)

- Optional `@kluniversity.in` student login for cross-device Saved / Applied sync
- Direct in-app internship applications with private PDF resume storage
- Student resource submission queue with admin approval
- On-site Q&A inside Community groups
