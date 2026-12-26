import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getInternships } from '@/lib/data';
import { getTodayIST } from '@/lib/dates';
import { InternshipsBrowser } from '@/components/InternshipsBrowser';

export const revalidate = 120;

export const metadata: Metadata = {
  title: 'Internships',
  description:
    'Daily curated B.Tech internships for KL University students with external apply links and device-local Saved / Applied tracking.',
};

export default async function InternshipsPage() {
  const { internships } = await getInternships();
  const initialTodayIST = getTodayIST();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Internships Board
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Curated daily for KL University B.Tech students. Apply directly on official company portals or forms, and track progress locally.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading internships…
          </div>
        }
      >
        <InternshipsBrowser internships={internships} initialTodayIST={initialTodayIST} />
      </Suspense>
    </div>
  );
}
