# KL Study Hub (v1)

Mobile-first full-stack web platform for **KL University B.Tech** students: curated Study Hub notes/PYQs, spam-free Community topic feeds with WhatsApp Channel/Group links, and a daily Internships board with external apply links + device-local **Saved / Applied** tracking — **zero student login required**.

Built with **Next.js (App Router + TypeScript + Tailwind CSS)** and **Supabase (PostgreSQL + Auth + RLS)**.

---

## Quick Start (Local Preview)

```bash
npm install
npm run dev
```

Without `.env.local`, the app runs in **Preview mode** with realistic sample data so you can inspect every student flow immediately.

## Production Setup (Supabase + Vercel)

1. Copy `.env.example` to `.env.local` and fill in your Supabase **Project URL** and **Publishable key** (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`).
2. Follow [docs/supabase-setup.md](docs/supabase-setup.md) step by step to:
   - Run `supabase/migrations/20261226000001_initial_schema.sql` (schema, explicit SQL `GRANT`s, `private.is_admin()`, RLS policies, constraints)
   - Verify all 6 rules with `supabase/tests/rls_verification.sql`
   - Optionally load `supabase/seed.sql`
   - Disable public signups and add your 2 admin accounts to `public.admin_users`
3. Bulk-import your existing Study Hub materials (local CLI, signs in with admin email/password — **no `service_role` key needed**):
   ```bash
   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='your-password' npm run import:resources -- ./materials.csv
   ```
4. Deploy to **Vercel** with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. *(Vercel Hobby is non-commercial only — upgrade to Pro before adding paid promotions.)*

## Useful Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Local development server |
| `npm test` | Run Vitest unit tests (`tests/`) |
| `npm run typecheck` | Run TypeScript check |
| `npm run lint` | Run ESLint |
| `npm run build` | Production build check |
| `npm run import:resources -- <csv>` | Admin-authenticated CSV bulk import |
| `npm run backup:export` | Weekly JSON snapshot export + keep-alive |
