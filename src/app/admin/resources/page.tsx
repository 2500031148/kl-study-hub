import { requireAdmin } from '@/lib/auth';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import {
  BRANCH_CODES,
  BRANCH_LABELS,
  RESOURCE_TYPES,
  RESOURCE_TYPE_LABELS,
  SEMESTER_OPTIONS,
  YEAR_OPTIONS,
  getSemesterLabel,
} from '@/lib/constants';
import {
  createResourceAction,
  createSubjectAction,
  deleteResourceAction,
  toggleResourcePublishedAction,
} from '../actions';
import type { StudyResource, StudySubject } from '@/lib/types';
import { SubmitButton } from '@/components/SubmitButton';

export default async function AdminResourcesPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; err?: string }>;
}) {
  await requireAdmin();
  const { ok, err } = await searchParams;
  const supabase = await createServerSupabaseClient();

  const [subjectsRes, resourcesRes] = await Promise.all([
    supabase
      .from('study_subjects')
      .select('id, name, code, slug, created_at')
      .order('name', { ascending: true }),
    supabase
      .from('study_resources')
      .select(
        'id, title, description, branches, year, semester, subject_id, resource_type, external_url, is_published, created_at, updated_at, subject:study_subjects(id, name, code, slug)'
      )
      .order('created_at', { ascending: false })
      .limit(100),
  ]);

  const subjects = (subjectsRes.data ?? []) as StudySubject[];
  const resources = ((resourcesRes.data ?? []) as Array<Record<string, unknown>>).map((row) => ({
    ...row,
    subject: Array.isArray(row.subject) ? row.subject[0] : row.subject,
  })) as StudyResource[];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Manage Study Hub</h1>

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

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="text-base font-semibold text-slate-900">1. Add Subject (if missing)</h2>
        <form action={createSubjectAction} className="mt-3 grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            name="name"
            required
            placeholder="Subject name (e.g., Computer Networks)"
            className="min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm sm:col-span-2"
          />
          <div className="flex gap-2">
            <input
              type="text"
              name="code"
              placeholder="Code (optional)"
              className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
            />
            <SubmitButton
              pendingLabel="Adding…"
              className="min-h-[44px] shrink-0 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Add
            </SubmitButton>
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="text-base font-semibold text-slate-900">2. Add Study Material</h2>
        <p className="mt-1 text-xs text-slate-500">
          Ensure every Google Drive link is set to &ldquo;Anyone with the link&rdquo; (Viewer).
        </p>

        <form action={createResourceAction} className="mt-4 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-xs font-medium text-slate-700">
              Title
              <input
                type="text"
                name="title"
                required
                className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </label>
            <label className="block space-y-1 text-xs font-medium text-slate-700">
              Subject
              <select
                name="subject_id"
                required
                className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              >
                <option value="">Select subject…</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                    {s.code ? ` (${s.code})` : ''}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <fieldset className="space-y-1.5">
            <legend className="text-xs font-medium text-slate-700">
              Branches (pick All Branches for shared 1st-year subjects)
            </legend>
            <div className="flex flex-wrap gap-2">
              {BRANCH_CODES.map((code) => (
                <label
                  key={code}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 px-2.5 text-xs font-medium text-slate-700"
                >
                  <input type="checkbox" name="branches" value={code} defaultChecked={code === 'all'} />
                  {BRANCH_LABELS[code]}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block space-y-1 text-xs font-medium text-slate-700">
              Year
              <select
                name="year"
                defaultValue="1"
                className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              >
                {YEAR_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-xs font-medium text-slate-700">
              Semester (Odd / Even)
              <select
                name="semester"
                defaultValue="1"
                className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              >
                {SEMESTER_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-xs font-medium text-slate-700">
              Resource Type
              <select
                name="resource_type"
                defaultValue="notes"
                className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              >
                {RESOURCE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {RESOURCE_TYPE_LABELS[t]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1 text-xs font-medium text-slate-700">
            External Link (https:// Google Drive / PDF)
            <input
              type="url"
              name="external_url"
              required
              placeholder="https://drive.google.com/..."
              className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
            />
          </label>

          <label className="block space-y-1 text-xs font-medium text-slate-700">
            Short Description (optional)
            <input
              type="text"
              name="description"
              className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
            />
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
            <input type="checkbox" name="is_published" defaultChecked />
            Publish immediately
          </label>

          <div>
            <SubmitButton
              pendingLabel="Saving…"
              className="min-h-[44px] rounded-xl bg-rose-800 px-5 text-sm font-semibold text-white hover:bg-rose-900"
            >
              Save Resource
            </SubmitButton>
          </div>
        </form>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          Recent Resources ({resources.length})
        </h2>
        <div className="space-y-2">
          {resources.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {item.title}{' '}
                  {!item.is_published ? (
                    <span className="ml-1 rounded bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-700">
                      Hidden
                    </span>
                  ) : null}
                </p>
                <p className="text-xs text-slate-500">
                  {item.subject?.name ?? 'Unknown'} ·{' '}
                  {item.branches.map((b) => BRANCH_LABELS[b] ?? b).join(', ')} ·{' '}
                  {getSemesterLabel(item.semester)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <form action={toggleResourcePublishedAction}>
                  <input type="hidden" name="id" value={item.id} />
                  <input type="hidden" name="next" value={String(!item.is_published)} />
                  <button
                    type="submit"
                    className="min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {item.is_published ? 'Hide' : 'Publish'}
                  </button>
                </form>
                <form action={deleteResourceAction}>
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
          ))}
        </div>
      </section>
    </div>
  );
}
