# Supabase Setup & Pre-Launch Checklist (KL Study Hub)

## 1. Create Supabase Project
1. Sign up at [supabase.com](https://supabase.com) and create a new **Free** project (region: **ap-south-1 Mumbai** recommended for KL University students).
2. Open **Project Settings → API Keys** and copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **Publishable key** (`sb_publishable_...`) → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - *Do NOT use the legacy `anon` key or expose any secret / `service_role` key in Vercel or client code.*

## 2. Run Schema, Grants, RLS & Verification
1. Open **SQL Editor → New Query**.
2. Paste and run `supabase/migrations/20261226000001_initial_schema.sql`.
3. Paste and run `supabase/tests/rls_verification.sql` — confirm all 6 `PASS:` notices appear in the output (the script rolls back cleanly).
4. Optional starter data: paste and run `supabase/seed.sql` so Study Hub, Community, and Internships are populated immediately.

## 3. Disable Public Signups & Create the 2 Admin Accounts
1. Go to **Authentication → Providers → Email** (or Auth Settings) and **disable "Allow new users to sign up"**.
2. Go to **Authentication → Users → Add User** and create accounts for you and your co-admin friend (use strong unique passwords).
3. Copy both user UUIDs, then run in **SQL Editor**:

```sql
insert into public.admin_users (user_id, display_name)
values
  ('YOUR_USER_UUID_HERE', 'Admin 1'),
  ('FRIEND_USER_UUID_HERE', 'Admin 2');
```

## 4. Import Your Existing Study Materials (CSV)
1. Copy `scripts/sample-study-resources.csv` to `materials.csv` and fill in your Drive links (use **"Anyone with the link" → Viewer** on every Google Drive file/folder!).
2. Run locally (never commit `.env.local` or `materials.csv`):

```bash
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='your-password' npm run import:resources -- ./materials.csv
```

## 5. Free-Tier & Pre-Launch Reminders
- **WhatsApp Channel first:** Standard WhatsApp groups cap near 1,024 members. Point the Home page's main CTA to a **WhatsApp Channel** (`https://whatsapp.com/channel/...`) in `/admin`.
- **Google Drive sharing:** Double-check every Drive file is shared as **"Anyone with the link" (Viewer)** so students never hit "Request access".
- **Backups & pause prevention:** Supabase Free Tier has no automatic backups and can pause inactive projects after 7 quiet days. Enable the included `.github/workflows/weekly-backup.yml` workflow or run `npm run backup:export` weekly.
- **Vercel Hobby terms:** Vercel's free Hobby plan is for non-commercial, personal use only. Upgrade to Vercel Pro before adding paid promotions or sponsored listings.
