'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { DataTable } from '@/components/ui/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { Activity, ShieldAlert, CheckCircle2, Clock, UserCheck, EyeOff } from 'lucide-react';

const ReportMap = dynamic(() => import('@/components/ui/ReportMap'), { ssr: false });

interface ReportRow {
  _id: string;
  citizenId?: string;
  disease: string;
  reportingFor: string;
  submitAnonymously: boolean;
  severityLevel: 'mild' | 'moderate' | 'severe';
  lat?: number;
  lng?: number;
  locationDescription?: string;
  additionalNotes: string;
  status: 'submitted' | 'reviewed' | 'resolved';
  createdAt: string;
}

const SEVERITY_STYLES: Record<string, string> = {
  mild: 'bg-teal-100 text-teal-800 border-teal-300',
  moderate: 'bg-amber-100 text-amber-800 border-amber-300',
  severe: 'bg-rose-100 text-rose-800 border-rose-300 animate-pulse',
};

export default function SurveillancePage() {
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [diseaseFilter, setDiseaseFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const fetchReports = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: String(page),
        limit: '10',
        disease: diseaseFilter,
        severity: severityFilter,
        status: statusFilter,
      });

      const res = await fetch(`/api/health-reports?${queryParams.toString()}`);
      const data = await res.json();
      if (data.success) {
        setReports(data.healthReports);
        setPageCount(data.pagination.totalPages);
        setTotalRecords(data.pagination.total);
      }
    } catch (err) {
      console.error('Failed to fetch surveillance reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [page, diseaseFilter, severityFilter, statusFilter]);

  const handleUpdateStatus = async (reportId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/health-reports/${reportId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) fetchReports();
    } catch (err) {
      console.error('Update status error:', err);
    }
  };

  const columns: ColumnDef<ReportRow>[] = [
    {
      accessorKey: 'disease',
      header: 'Reported Disease',
      cell: ({ row }) => (
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 font-bold">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <p className="font-semibold text-slate-800">{row.original.disease}</p>
            <p className="text-[11px] text-slate-500 capitalize">For: {row.original.reportingFor}</p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'citizenId',
      header: 'Reporting Citizen',
      cell: ({ row }) =>
        row.original.submitAnonymously ? (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200 flex items-center gap-1.5 w-fit">
            <EyeOff className="w-3.5 h-3.5" /> Anonymous
          </span>
        ) : (
          <span className="font-mono text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 font-bold">
            {row.original.citizenId || 'Verified User'}
          </span>
        ),
    },
    {
      accessorKey: 'severityLevel',
      header: 'Severity',
      cell: ({ row }) => {
        const style = SEVERITY_STYLES[row.original.severityLevel] || SEVERITY_STYLES.mild;
        return (
          <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase border ${style}`}>
            {row.original.severityLevel}
          </span>
        );
      },
    },
    {
      accessorKey: 'locationDescription',
      header: 'Location',
      cell: ({ row }) => (
        <span className="text-slate-700 text-xs">
          {row.original.locationDescription || (row.original.lat ? `${row.original.lat.toFixed(2)}, ${row.original.lng?.toFixed(2)}` : 'N/A')}
        </span>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Triage Status',
      cell: ({ row }) => (
        <select
          value={row.original.status}
          onChange={(e) => handleUpdateStatus(row.original._id, e.target.value)}
          className="bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-2.5 py-1 focus:outline-none focus:border-emerald-500 font-medium"
        >
          <option value="submitted">Submitted</option>
          <option value="reviewed">Reviewed</option>
          <option value="resolved">Resolved</option>
        </select>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Disease Surveillance & Triage</h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time disease outbreak monitoring, geographic cluster tracking, and health report triage.
          </p>
        </div>
      </div>

      {/* Map View */}
      <ReportMap reports={reports} />

      <DataTable
        columns={columns}
        data={reports}
        pageCount={pageCount}
        currentPage={page}
        onPageChange={(p) => setPage(p)}
        isLoading={loading}
        totalRecords={totalRecords}
        actions={
          <div className="flex items-center space-x-2">
            <select
              value={severityFilter}
              onChange={(e) => {
                setSeverityFilter(e.target.value);
                setPage(1);
              }}
              className="bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2.5 font-medium"
            >
              <option value="">All Severities</option>
              <option value="mild">Mild</option>
              <option value="moderate">Moderate</option>
              <option value="severe">Severe</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2.5 font-medium"
            >
              <option value="">All Statuses</option>
              <option value="submitted">Submitted</option>
              <option value="reviewed">Reviewed</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
        }
      />
    </div>
  );
}
