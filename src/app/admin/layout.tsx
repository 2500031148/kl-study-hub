import type { Metadata } from 'next';
import { getAdminSession } from '@/lib/auth';
import { AdminNav } from '@/components/AdminNav';

export const metadata: Metadata = {
  title: 'Admin Console',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();

  return (
    <div>
      {session ? <AdminNav displayName={session.displayName} /> : null}
      {children}
    </div>
  );
}
