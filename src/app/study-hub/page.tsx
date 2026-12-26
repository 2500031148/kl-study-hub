import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getStudyCatalog } from '@/lib/data';
import { StudyHubBrowser } from '@/components/StudyHubBrowser';

export const revalidate = 120;

export const metadata: Metadata = {
  title: 'Study Hub',
  description:
    'Filter KL University B.Tech notes, PYQs, lab manuals, syllabi, and roadmaps by branch, year, and odd/even semester.',
};

export default async function StudyHubPage() {
  const { resources, subjects } = await getStudyCatalog();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          B.Tech Study Hub
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Curated notes, PYQs, and shared 1st-year materials. Use the share button to paste filtered links straight into WhatsApp.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading Study Hub…
          </div>
        }
      >
        <StudyHubBrowser resources={resources} subjects={subjects} />
      </Suspense>
    </div>
  );
}
