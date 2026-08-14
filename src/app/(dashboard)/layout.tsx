import { getAdminSession } from '@/lib/auth/session';
import { AdminSidebar } from '@/components/layout/AdminSidebar';
import { AdminHeader } from '@/components/layout/AdminHeader';
import { redirect } from 'next/navigation';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();

  if (!session) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-emerald-50/30 flex font-sans text-slate-800 antialiased selection:bg-emerald-600 selection:text-white">
      <AdminSidebar role={session.role} />
      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader adminName={session.name} role={session.role} />
        <main className="flex-1 p-8 overflow-y-auto max-w-7xl mx-auto w-full space-y-8">
          {children}
        </main>
      </div>
    </div>
  );
}
