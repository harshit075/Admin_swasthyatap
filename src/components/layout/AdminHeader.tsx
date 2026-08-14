'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, User, ShieldAlert } from 'lucide-react';

interface AdminHeaderProps {
  adminName?: string;
  role?: string;
}

export function AdminHeader({ adminName = 'Admin', role = 'viewer' }: AdminHeaderProps) {
  const router = Router();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="h-16 bg-white/90 backdrop-blur-md border-b border-emerald-100 px-8 flex items-center justify-between sticky top-0 z-10 shadow-2xs">
      <div className="flex items-center space-x-3">
        <h2 className="text-lg font-bold text-slate-900 tracking-tight">Admin SwasthyaTAp Operations</h2>
        <span className="text-emerald-300 font-bold">•</span>
        <span className="text-xs text-emerald-800 bg-emerald-100/80 px-2.5 py-1 rounded-full border border-emerald-300 font-medium flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" /> Live Atlas Connection
        </span>
      </div>

      <div className="flex items-center space-x-4">
        {role === 'viewer' && (
          <span className="text-xs bg-amber-50 text-amber-800 border border-amber-200 px-3 py-1 rounded-lg flex items-center gap-1 font-medium">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-600" /> Read-Only Mode (PII Masked)
          </span>
        )}

        <div className="flex items-center space-x-3 bg-emerald-50/70 px-3.5 py-1.5 rounded-xl border border-emerald-200/80">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-emerald-600 to-teal-600 flex items-center justify-center text-white font-bold text-sm shadow-xs">
            <User className="w-4 h-4" />
          </div>
          <div className="text-left leading-tight">
            <p className="text-sm font-semibold text-slate-800">{adminName}</p>
            <p className="text-[10px] uppercase font-bold text-emerald-700 tracking-wider">{role}</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="p-2.5 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 border border-slate-200 hover:border-rose-200 transition-all duration-200 cursor-pointer"
          title="Log out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}

function Router() {
  return useRouter();
}
