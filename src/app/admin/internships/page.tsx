import { requireAdmin } from '@/lib/auth';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { WORK_MODES, WORK_MODE_LABELS } from '@/lib/constants';
import {
  getDaysSinceVerified,
  formatDeadlineDisplay,
  formatVerifiedDate,
  getTodayIST,
  isDeadlinePassed,
  needsInternshipVerification,
} from '@/lib/dates';
import {
  createInternshipAction,
  deleteInternshipAction,
  markInternshipVerifiedAction,
  toggleInternshipStatusAction,
} from '../actions';
import type { Internship } from '@/lib/types';
import { SubmitButton } from '@/components/SubmitButton';

export default async function AdminInternshipsPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; err?: string }>;
}) {
  await requireAdmin();
  const { ok, err } = await searchParams;
  const supabase = await createServerSupabaseClient();

  const { data } = await supabase
    .from('internships')
    .select(
      'id, company, role, description, work_mode, location, stipend, duration, tags, eligible_years, apply_url, deadline, status, is_featured, is_published, created_at, updated_at'
    )
    .order('created_at', { ascending: false })
    .limit(100);

  const internships = (data ?? []) as Internship[];
  const now = new Date();
  const todayIST = getTodayIST(now);
  const staleCount = internships.filter((item) =>
    needsInternshipVerification(item, todayIST, now)
  ).length;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Manage Internships</h1>

      {ok ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          {ok}
        </div>
      ) : null}
      {err ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-900">
          {err}
        </div>
      ) : null}
      {staleCount > 0 ? (
        <div
          role="status"
          className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
        >
          <span className="font-semibold">
            {staleCount} open internship{staleCount === 1 ? ' has' : 's have'} not been verified in the last 7 days.
          </span>{' '}
          Check the live posting and click <span className="font-semibold">Verify Today</span> (expired roles remain hidden from the public Open list).
        </div>
      ) : null}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="text-base font-semibold text-slate-900">Post New Internship</h2>
        <form action={createInternshipAction} className="mt-4 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-xs font-medium text-slate-700">
              Company
              <input
                type="text"
                name="company"
                required
                className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </label>
            <label className="block space-y-1 text-xs font-medium text-slate-700">
              Role
              <input
                type="text"
                name="role"
                required
                placeholder="Frontend Developer Intern"
                className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block space-y-1 text-xs font-medium text-slate-700">
              Work Mode
              <select
                name="work_mode"
                defaultValue="remote"
                className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              >
                {WORK_MODES.map((m) => (
                  <option key={m} value={m}>
                    {WORK_MODE_LABELS[m]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-xs font-medium text-slate-700">
              Stipend
              <input
                type="text"
                name="stipend"
                placeholder="₹20,000 / month"
                className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </label>
            <label className="block space-y-1 text-xs font-medium text-slate-700">
              Deadline (IST — optional; leave blank for rolling)
              <input
                type="date"
                name="deadline"
                className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block space-y-1 text-xs font-medium text-slate-700">
              Location
              <input
                type="text"
                name="location"
                placeholder="Remote / Hyderabad"
                className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </label>
            <label className="block space-y-1 text-xs font-medium text-slate-700">
              Duration
              <input
                type="text"
                name="duration"
                placeholder="2 months / 6 months"
                className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </label>
            <label className="block space-y-1 text-xs font-medium text-slate-700">
              Tags (comma-separated)
              <input
                type="text"
                name="tags"
                placeholder="frontend, react, 2027-batch"
                className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </label>
          </div>

          <fieldset className="space-y-1.5">
            <legend className="text-xs font-medium text-slate-700">
              Eligible Years (leave all unchecked for All Years)
            </legend>
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 4].map((y) => (
                <label
                  key={y}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 px-3 text-xs font-medium text-slate-700"
                >
                  <input type="checkbox" name="eligible_years" value={y} />
                  Year {y}
                </label>
              ))}
            </div>
          </fieldset>

          <label className="block space-y-1 text-xs font-medium text-slate-700">
            Exact Job Posting URL (https:// — link the specific role, not a general careers homepage)
            <input
              type="url"
              name="apply_url"
              required
              placeholder="https://company.com/jobs/listing/..."
              className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
            />
          </label>

          <label className="block space-y-1 text-xs font-medium text-slate-700">
            Description (safe Markdown supported; raw HTML disabled)
            <textarea
              name="description"
              required
              rows={5}
              placeholder="### Eligibility&#10;- B.Tech students..."
              className="w-full rounded-xl border border-slate-300 p-3 text-sm"
            />
          </label>

          <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-700">
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" name="is_published" defaultChecked />
              Publish immediately
            </label>
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" name="is_featured" />
              Feature on Home
            </label>
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" name="also_post_alert" defaultChecked />
              Also post alert in Internships community
            </label>
          </div>

          <SubmitButton
            pendingLabel="Posting…"
            className="min-h-[44px] rounded-xl bg-rose-800 px-5 text-sm font-semibold text-white hover:bg-rose-900"
          >
            Post Internship
          </SubmitButton>
        </form>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          Posted Internships ({internships.length})
        </h2>
        <div className="space-y-2">
          {internships.map((item) => {
            const passed = isDeadlinePassed(item.deadline, todayIST);
            const needsCheck = needsInternshipVerification(item, todayIST, now);
            const daysAgo = needsCheck ? getDaysSinceVerified(item.updated_at, now) : null;

            return (
              <div
                key={item.id}
                className={`flex flex-col gap-3 rounded-xl border bg-white p-4 sm:flex-row sm:items-center sm:justify-between ${
                  needsCheck ? 'border-amber-300' : 'border-slate-200'
                }`}
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {item.company} — {item.role}{' '}
                    <span
                      className={`ml-1 rounded px-2 py-0.5 text-xs font-semibold uppercase ${
                        item.status === 'closed'
                          ? 'bg-slate-200 text-slate-700'
                          : passed
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {item.status === 'closed' ? 'closed' : passed ? 'expired' : 'open'}
                    </span>
                    {needsCheck ? (
                      <span className="ml-1 rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">
                        Needs verification{daysAgo !== null ? ` (${daysAgo}d)` : ''}
                      </span>
                    ) : null}
                  </p>
                  <p className="text-xs text-slate-500">
                    {WORK_MODE_LABELS[item.work_mode]} · Deadline:{' '}
                    {formatDeadlineDisplay(item.deadline)} · Verified:{' '}
                    {formatVerifiedDate(item.updated_at)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <form action={markInternshipVerifiedAction}>
                    <input type="hidden" name="id" value={item.id} />
                    <button
                      type="submit"
                      className={`min-h-[44px] rounded-xl border px-3.5 text-xs font-semibold transition ${
                        needsCheck
                          ? 'border-amber-300 bg-amber-100 text-amber-900 hover:bg-amber-200'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                      }`}
                    >
                      Verify Today
                    </button>
                  </form>
                  <form action={toggleInternshipStatusAction}>
                    <input type="hidden" name="id" value={item.id} />
                    <input
                      type="hidden"
                      name="status"
                      value={item.status === 'open' ? 'closed' : 'open'}
                    />
                    <button
                      type="submit"
                      className="min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Mark {item.status === 'open' ? 'Closed' : 'Open'}
                    </button>
                  </form>
                  <form action={deleteInternshipAction}>
                    <input type="hidden" name="id" value={item.id} />
                    <button
                      type="submit"
                      className="min-h-[44px] rounded-xl border border-rose-200 px-3.5 text-xs font-semibold text-rose-800 hover:bg-rose-50"
                    >
                      Delete
                    </button>
                  </form>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
