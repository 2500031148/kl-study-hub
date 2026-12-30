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
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Internships Board
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Curated and updated weekly for KL University B.Tech students. Apply directly on official job postings, and track progress locally.
        </p>
      </header>

      <InternshipsBrowser internships={internships} initialTodayIST={initialTodayIST} />
    </div>
  );
}
