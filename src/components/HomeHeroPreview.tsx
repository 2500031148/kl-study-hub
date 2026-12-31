'use client';

import Link from 'next/link';
import { useUrlSearchParams } from '@/lib/useUrlSearchParams';
import { HeroArtwork, type HeroStyle } from './HeroArtwork';
import { ExternalLinkIcon, PinIcon, SearchIcon } from './Icons';

interface UrgentPreview {
  title: string;
  communityName: string;
  communitySlug: string;
}

interface LatestNotePreview {
  title: string;
  subjectCode: string | null;
  semesterLabel: string;
  safeUrl: string | null;
}

const STYLES: Array<{ id: HeroStyle; short: string; label: string }> = [
  { id: 'night', short: 'A', label: 'Night Study' },
  { id: 'editorial', short: 'B', label: 'Bold Editorial' },
  { id: 'playful', short: 'C', label: 'Campus Notebook' },
];

function parseStyle(raw: string | null): HeroStyle {
  if (raw === 'editorial' || raw === 'b') return 'editorial';
  if (raw === 'playful' || raw === 'c') return 'playful';
  return 'night';
}

export function HomeHeroPreview({
  urgent,
  bannerText,
  latestNote,
}: {
  urgent: UrgentPreview | null;
  bannerText: string | null;
  latestNote: LatestNotePreview | null;
}) {
  const { params, updateParams } = useUrlSearchParams('/');
  const style = parseStyle(params.get('style'));

  return (
    <div className="space-y-3">
      {/* Temporary preview switcher so you can compare A, B, and C side by side */}
      <div
        role="region"
        aria-label="Hero style preview switcher"
        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2"
      >
        <span className="px-1 text-xs font-semibold text-slate-600">
          Style preview (pick one):
        </span>
        <div className="flex flex-wrap gap-1.5">
          {STYLES.map((opt) => {
            const active = style === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-current={active ? 'true' : undefined}
                onClick={() => updateParams({ style: opt.id === 'night' ? '' : opt.id })}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition ${
                  active
                    ? 'bg-rose-800 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <span className="font-mono">{opt.short}</span>
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Hero canvas styled by selected direction */}
      <section
        data-hero-style={style}
        className={`identity-hero identity-hero-${style} relative overflow-hidden rounded-3xl p-5 sm:p-8 lg:p-10`}
      >
        {style === 'night' ? (
          <>
            <div aria-hidden="true" className="night-glow-one pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full" />
            <div aria-hidden="true" className="night-glow-two pointer-events-none absolute -bottom-24 right-8 h-72 w-72 rounded-full" />
          </>
        ) : null}

        <div className="relative grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-8">
          <div className="space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold tracking-wide ${
                  style === 'night'
                    ? 'bg-rose-500/20 font-mono text-rose-100 ring-1 ring-rose-300/35'
                    : style === 'editorial'
                      ? 'editorial-badge'
                      : 'playful-badge'
                }`}
              >
                {style === 'night'
                  ? 'KL · B.TECH · NIGHT LIBRARY'
                  : style === 'editorial'
                    ? 'ISSUE 01 · KL B.TECH ARCHIVE'
                    : 'Student-built · Zero login'}
              </span>
            </div>

            {style === 'editorial' ? (
              <div className="space-y-2">
                <h1 className="editorial-headline font-black uppercase tracking-[-0.045em] leading-[0.94]">
                  Study <span className="editorial-highlight">Smarter</span>
                  <br />
                  Land Roles.
                </h1>
                <p className="editorial-subtext max-w-xl text-sm font-medium sm:text-base">
                  KL University B.Tech notes, PYQs &amp; weekly verified internships — no login, no clutter.
                </p>
              </div>
            ) : (
              <div className="max-w-2xl space-y-2">
                <h1
                  className={`font-extrabold tracking-tight leading-[1.06] ${
                    style === 'night'
                      ? 'text-3xl text-white sm:text-4xl lg:text-5xl'
                      : 'playful-headline text-3xl sm:text-4xl lg:text-5xl'
                  }`}
                >
                  {style === 'night'
                    ? 'Your 2 AM companion for notes, PYQs & internships.'
                    : 'Notes, PYQs & internships — all in one notebook.'}
                </h1>
                <p
                  className={`text-sm sm:text-base ${
                    style === 'night' ? 'text-rose-100' : 'playful-subtext'
                  }`}
                >
                  Curated study materials and weekly verified internships for KL University students.
                </p>
              </div>
            )}

            <form
              action="/study-hub"
              method="GET"
              role="search"
              className="flex flex-col gap-2 pt-1 sm:flex-row"
            >
              <label className="relative flex-1">
                <span className="sr-only">Search subject or course code</span>
                <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                <input
                  type="search"
                  name="q"
                  placeholder="Search subject or code (e.g., LACE)…"
                  className={`min-h-[50px] w-full rounded-xl pl-11 pr-4 text-sm font-medium sm:min-h-[54px] sm:text-base lg:pr-12 ${
                    style === 'editorial'
                      ? 'editorial-input'
                      : style === 'playful'
                        ? 'playful-input'
                        : 'night-input'
                  }`}
                />
                <kbd
                  aria-hidden="true"
                  className="search-kbd pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded px-1.5 py-0.5 font-mono text-xs font-semibold lg:inline-block"
                >
                  /
                </kbd>
              </label>
              <button
                type="submit"
                className={`inline-flex min-h-[50px] shrink-0 items-center justify-center rounded-xl px-6 text-sm font-bold transition sm:min-h-[54px] sm:text-base ${
                  style === 'editorial'
                    ? 'editorial-btn'
                    : style === 'playful'
                      ? 'playful-btn'
                      : 'night-btn'
                }`}
              >
                Search
              </button>
            </form>

            {/* Compact urgent / latest meta row inside hero */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {urgent ? (
                <Link
                  href={`/community/${urgent.communitySlug}`}
                  className={`inline-flex max-w-full items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    style === 'night'
                      ? 'bg-amber-300/20 text-amber-100 ring-1 ring-amber-200/35 hover:bg-amber-300/30'
                      : 'border border-amber-300 bg-amber-50 text-amber-950 hover:bg-amber-100'
                  }`}
                >
                  <PinIcon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{urgent.title}</span>
                  <span className="shrink-0 underline">Read</span>
                </Link>
              ) : bannerText ? (
                <span className="text-xs font-medium opacity-90">{bannerText}</span>
              ) : null}

              {latestNote?.safeUrl ? (
                <a
                  href={latestNote.safeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    style === 'night'
                      ? 'bg-white/15 text-white hover:bg-white/25'
                      : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <span>Latest: {latestNote.subjectCode || latestNote.semesterLabel}</span>
                  <ExternalLinkIcon className="h-3.5 w-3.5" />
                </a>
              ) : null}
            </div>
          </div>

          <div className="flex items-center justify-center lg:col-span-5">
            <HeroArtwork style={style} />
          </div>
        </div>
      </section>
    </div>
  );
}
