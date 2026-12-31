import type { Metadata } from 'next';
import { getInternships } from '@/lib/data';
import { getTodayIST } from '@/lib/dates';
import { InternshipsBrowser } from '@/components/InternshipsBrowser';

export const revalidate = 120;

export const metadata: Metadata = {
  title: 'Internships',
  description:
    'Curated B.Tech internships updated weekly for KL University students with external apply links and device-local Saved / Applied tracking.',
  alternates: {
    canonical: '/internships',
  },
};

export default async function InternshipsPage() {
  const { internships } = await getInternships();
  const initialTodayIST = getTodayIST();

  return (
    <div className="space-y-6">
      <header>
        <span className="editorial-badge inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold">
          INTERNSHIPS
        </span>
        <h1 className="mt-2 text-3xl font-black uppercase tracking-tight text-slate-900 sm:text-4xl">
          Internships Board
        </h1>
        <p className="mt-1 text-sm font-medium text-slate-600">
          Curated and updated weekly for KL University B.Tech students. Apply directly on official job postings, and track progress locally.
        </p>
      </header>

      <InternshipsBrowser internships={internships} initialTodayIST={initialTodayIST} />
    </div>
  );
}
