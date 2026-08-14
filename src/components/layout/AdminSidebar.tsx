'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Building2,
  Stethoscope,
  Droplet,
  PackageCheck,
  Activity,
  CreditCard,
  ShieldCheck,
  FileSpreadsheet,
} from 'lucide-react';
import { clsx } from 'clsx';

const NAV_ITEMS = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Citizens', href: '/citizens', icon: Users },
  { name: 'Hospitals', href: '/hospitals', icon: Building2 },
  { name: 'PHCs', href: '/phcs', icon: Stethoscope },
  { name: 'Blood Banks', href: '/blood-banks', icon: Droplet },
  { name: 'Orders Pipeline', href: '/orders', icon: PackageCheck },
  { name: 'Surveillance', href: '/surveillance', icon: Activity },
  { name: 'NFC Cards', href: '/cards', icon: CreditCard },
  { name: 'Admin Users', href: '/admins', icon: ShieldCheck, superadminOnly: true },
  { name: 'Audit Logs', href: '/audit', icon: FileSpreadsheet, superadminOnly: true },
];

export function AdminSidebar({ role }: { role?: string }) {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-white border-r border-emerald-100 flex flex-col h-screen sticky top-0 text-slate-700 shadow-sm z-20">
      {/* Brand Header */}
      <div className="p-6 border-b border-emerald-100 flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-600 flex items-center justify-center font-bold text-white shadow-md shadow-emerald-600/20 text-lg">
          ST
        </div>
        <div>
          <h1 className="font-bold text-slate-900 tracking-tight text-base leading-tight">Admin SwasthyaTAp</h1>
          <p className="text-[11px] text-emerald-600 font-semibold tracking-wider uppercase mt-0.5">Control Panel</p>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          if (item.superadminOnly && role !== 'superadmin') return null;

          const isActive =
            item.href === '/'
              ? pathname === '/'
              : pathname.startsWith(item.href);

          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={clsx(
                'flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group',
                isActive
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80 font-semibold shadow-xs'
                  : 'text-slate-600 hover:text-emerald-700 hover:bg-emerald-50/50'
              )}
            >
              <Icon
                className={clsx(
                  'w-5 h-5 mr-3 transition-colors duration-200',
                  isActive ? 'text-emerald-600' : 'text-slate-400 group-hover:text-emerald-600'
                )}
              />
              <span>{item.name}</span>
              {isActive && (
                <div className="ml-auto w-2 h-2 rounded-full bg-emerald-600 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Role Badge */}
      <div className="p-4 border-t border-emerald-100 bg-emerald-50/30">
        <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white border border-emerald-100 shadow-2xs">
          <span className="text-xs text-slate-500 font-medium">Access Role</span>
          <span
            className={clsx(
              'px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize',
              role === 'superadmin' && 'bg-emerald-100 text-emerald-800 border border-emerald-300',
              role === 'operator' && 'bg-teal-100 text-teal-800 border border-teal-300',
              role === 'viewer' && 'bg-slate-100 text-slate-700 border border-slate-200'
            )}
          >
            {role || 'Viewer'}
          </span>
        </div>
      </div>
    </aside>
  );
}
