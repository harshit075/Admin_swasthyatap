'use client';

import { useState, useEffect } from 'react';
import {
  Users,
  CreditCard,
  PackageCheck,
  Activity,
  Droplets,
  Award,
  TrendingUp,
  ShieldCheck,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import Link from 'next/link';

interface OverviewStats {
  totalCitizens: number;
  newCitizens7d: number;
  activeNfcCards: number;
  pendingOrders: number;
  healthReports7d: number;
  activeBloodRequests: number;
  avgCompleteness: number;
}

interface TimeseriesData {
  signups: Array<{ date: string; count: number }>;
  ordersStatus: Array<{ status: string; count: number }>;
  bloodGroups: Array<{ bloodGroup: string; count: number }>;
  topDiseases: Array<{ disease: string; count: number }>;
}

const STATUS_COLORS: Record<string, string> = {
  ordered: '#f59e0b',
  programmed: '#3b82f6',
  shipped: '#8b5cf6',
  delivered: '#10b981',
};

export default function DashboardPage() {
  const [overview, setOverview] = useState<OverviewStats | null>(null);
  const [timeseries, setTimeseries] = useState<TimeseriesData | null>(null);
  const [recentLogs, setRecentLogs] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [overviewRes, timeseriesRes, auditRes] = await Promise.all([
          fetch('/api/stats/overview').then((r) => r.json()),
          fetch('/api/stats/timeseries').then((r) => r.json()),
          fetch('/api/audit?limit=5').then((r) => r.json()).catch(() => ({ logs: [] })),
        ]);

        if (overviewRes.success) setOverview(overviewRes.overview);
        if (timeseriesRes.success) setTimeseries(timeseriesRes.timeseries);
        if (auditRes.success) setRecentLogs(auditRes.logs || []);
      } catch (err) {
        console.error('Failed to load dashboard metrics:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="h-96 flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
        <p className="text-sm font-medium text-slate-500">Loading Admin SwasthyaTAp Analytics...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-emerald-600 via-emerald-700 to-teal-700 p-6 rounded-3xl text-white shadow-md">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
            Admin SwasthyaTAp Platform Overview <TrendingUp className="w-6 h-6 text-emerald-200" />
          </h1>
          <p className="text-sm text-emerald-100 mt-1">
            Real-time public health metrics & network status connected to MongoDB Atlas.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Link
            href="/surveillance"
            className="px-4 py-2.5 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-semibold backdrop-blur-sm transition-all flex items-center gap-2 border border-white/20"
          >
            <Activity className="w-4 h-4 text-emerald-200" /> Disease Surveillance
          </Link>
          <Link
            href="/orders"
            className="px-4 py-2.5 rounded-xl bg-white text-emerald-800 hover:bg-emerald-50 text-xs font-semibold shadow-md transition-all flex items-center gap-2"
          >
            <PackageCheck className="w-4 h-4 text-emerald-700" /> Manage Orders
          </Link>
        </div>
      </div>

      {/* KPI Tiles Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Citizens */}
        <div className="bg-white border border-emerald-100 p-6 rounded-2xl shadow-xs relative overflow-hidden group hover:border-emerald-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Citizens
            </span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-extrabold text-slate-900">
              {overview?.totalCitizens.toLocaleString() || 0}
            </h3>
            <p className="text-xs text-emerald-700 font-semibold mt-1">
              +{overview?.newCitizens7d || 0} new in last 7 days
            </p>
          </div>
        </div>

        {/* Active NFC Cards */}
        <div className="bg-white border border-emerald-100 p-6 rounded-2xl shadow-xs relative overflow-hidden group hover:border-teal-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Active NFC Cards
            </span>
            <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-600">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-extrabold text-slate-900">
              {overview?.activeNfcCards.toLocaleString() || 0}
            </h3>
            <p className="text-xs text-slate-500 font-medium mt-1">Programmed & Issued</p>
          </div>
        </div>

        {/* Pending Orders */}
        <div className="bg-white border border-emerald-100 p-6 rounded-2xl shadow-xs relative overflow-hidden group hover:border-amber-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Pending Orders
            </span>
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
              <PackageCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-extrabold text-amber-600">
              {overview?.pendingOrders.toLocaleString() || 0}
            </h3>
            <p className="text-xs text-slate-500 font-medium mt-1">Awaiting Delivery</p>
          </div>
        </div>

        {/* Health Reports & Completeness */}
        <div className="bg-white border border-emerald-100 p-6 rounded-2xl shadow-xs relative overflow-hidden group hover:border-emerald-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Avg Completeness
            </span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-extrabold text-slate-900">
              {overview?.avgCompleteness || 0}%
            </h3>
            <p className="text-xs text-emerald-700 font-semibold mt-1">
              {overview?.healthReports7d || 0} disease reports filed 7d
            </p>
          </div>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Signups Line Chart */}
        <div className="bg-white border border-emerald-100 p-6 rounded-2xl shadow-xs">
          <h2 className="text-base font-bold text-slate-800 mb-4">Citizen Signups (Last 30 Days)</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={timeseries?.signups || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#cbd5e1',
                    borderRadius: '0.75rem',
                    color: '#0f172a',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ fill: '#10b981', r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Orders Status Bar Chart */}
        <div className="bg-white border border-emerald-100 p-6 rounded-2xl shadow-xs">
          <h2 className="text-base font-bold text-slate-800 mb-4">Orders Distribution by Lifecycle</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timeseries?.ordersStatus || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="status" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#cbd5e1',
                    borderRadius: '0.75rem',
                    color: '#0f172a',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {(timeseries?.ordersStatus || []).map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={STATUS_COLORS[entry.status] || '#10b981'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Blood Group Distribution */}
        <div className="bg-white border border-emerald-100 p-6 rounded-2xl shadow-xs">
          <h2 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Droplets className="w-5 h-5 text-rose-500" /> Blood Group Distribution
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timeseries?.bloodGroups || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="bloodGroup" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#cbd5e1',
                    borderRadius: '0.75rem',
                    color: '#0f172a',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  }}
                />
                <Bar dataKey="count" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top 10 Disease Surveillance */}
        <div className="bg-white border border-emerald-100 p-6 rounded-2xl shadow-xs">
          <h2 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-600" /> Top Reported Diseases
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timeseries?.topDiseases || []} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis type="number" stroke="#94a3b8" fontSize={11} />
                <YAxis dataKey="disease" type="category" stroke="#94a3b8" fontSize={11} width={100} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#cbd5e1',
                    borderRadius: '0.75rem',
                    color: '#0f172a',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  }}
                />
                <Bar dataKey="count" fill="#059669" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Audit Log Activity */}
      {recentLogs.length > 0 && (
        <div className="bg-white border border-emerald-100 p-6 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" /> Recent Audit Activity
            </h2>
            <Link
              href="/audit"
              className="text-xs text-emerald-600 hover:underline flex items-center gap-1 font-semibold"
            >
              View Full Audit Log <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recentLogs.map((log, idx) => (
              <div key={idx} className="py-3 flex items-center justify-between text-xs">
                <div className="flex items-center space-x-3">
                  <span className="font-semibold text-slate-800">
                    {String(log.adminName || 'Admin')}
                  </span>
                  <span className="text-slate-300">•</span>
                  <span className="uppercase font-mono text-[10px] bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded border border-emerald-200 font-semibold">
                    {String(log.action)}
                  </span>
                  <span className="text-slate-600 font-medium">
                    {String(log.entity)} #{String(log.entityId)}
                  </span>
                </div>
                <span className="text-slate-400 font-mono">
                  {new Date(String(log.at)).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
