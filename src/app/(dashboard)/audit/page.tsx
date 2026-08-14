'use client';

import { useState, useEffect } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { FileSpreadsheet, Eye, X } from 'lucide-react';

interface AuditLogRow {
  _id: string;
  adminId: string;
  adminName: string;
  action: string;
  entity: string;
  entityId: string;
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
  diffKeys: string[];
  ip: string;
  at: string;
}

export default function AuditPage() {
  const [logs, setLogs] = useState<AuditLogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [search, setSearch] = useState('');
  const [entityFilter, setEntityFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [selectedLog, setSelectedLog] = useState<AuditLogRow | null>(null);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: String(page),
        limit: '15',
        search,
        entity: entityFilter,
        action: actionFilter,
      });

      const res = await fetch(`/api/audit?${queryParams.toString()}`);
      const data = await res.json();
      if (data.success) {
        setLogs(data.logs);
        setPageCount(data.pagination.totalPages);
        setTotalRecords(data.pagination.total);
      }
    } catch (err) {
      console.error('Failed to fetch audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [page, search, entityFilter, actionFilter]);

  const columns: ColumnDef<AuditLogRow>[] = [
    {
      accessorKey: 'at',
      header: 'Timestamp',
      cell: ({ row }) => (
        <span className="font-mono text-xs text-slate-600">
          {new Date(row.original.at).toLocaleString()}
        </span>
      ),
    },
    {
      accessorKey: 'adminName',
      header: 'Performed By',
      cell: ({ row }) => (
        <div>
          <p className="font-semibold text-slate-800">{row.original.adminName}</p>
          <p className="text-[11px] font-mono text-slate-500">ID: {row.original.adminId}</p>
        </div>
      ),
    },
    {
      accessorKey: 'action',
      header: 'Action',
      cell: ({ row }) => (
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800 border border-emerald-300">
          {row.original.action}
        </span>
      ),
    },
    {
      accessorKey: 'entity',
      header: 'Target Entity',
      cell: ({ row }) => (
        <div>
          <span className="font-semibold capitalize text-slate-800">{row.original.entity}</span>
          <p className="text-[11px] font-mono text-slate-500">#{row.original.entityId}</p>
        </div>
      ),
    },
    {
      accessorKey: 'diffKeys',
      header: 'Modified Fields',
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1 max-w-xs">
          {(row.original.diffKeys || []).slice(0, 3).map((k) => (
            <span
              key={k}
              className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-100 text-slate-700 border border-slate-200"
            >
              {k}
            </span>
          ))}
          {(row.original.diffKeys || []).length > 3 && (
            <span className="text-[10px] text-slate-500 font-mono">
              +{(row.original.diffKeys || []).length - 3} more
            </span>
          )}
        </div>
      ),
    },
    {
      id: 'actions',
      header: 'Diff Viewer',
      cell: ({ row }) => (
        <button
          onClick={() => setSelectedLog(row.original)}
          className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5 text-emerald-700" /> View Diff
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Audit Trail & Compliance</h1>
          <p className="text-sm text-slate-500 mt-1">
            Immutable log of all administrative write, update, delete, and authentication events.
          </p>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={logs}
        pageCount={pageCount}
        currentPage={page}
        onPageChange={(p) => setPage(p)}
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search by admin, entityId, or modified fields..."
        isLoading={loading}
        totalRecords={totalRecords}
        actions={
          <div className="flex items-center space-x-2">
            <select
              value={entityFilter}
              onChange={(e) => {
                setEntityFilter(e.target.value);
                setPage(1);
              }}
              className="bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2.5 font-medium"
            >
              <option value="">All Entities</option>
              <option value="citizen">Citizen</option>
              <option value="hospital">Hospital</option>
              <option value="phc">PHC</option>
              <option value="bloodBank">Blood Bank</option>
              <option value="order">Order</option>
              <option value="nfcCard">NFC Card</option>
              <option value="healthReport">Health Report</option>
              <option value="admin">Admin</option>
            </select>

            <select
              value={actionFilter}
              onChange={(e) => {
                setActionFilter(e.target.value);
                setPage(1);
              }}
              className="bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2.5 font-medium"
            >
              <option value="">All Actions</option>
              <option value="create">Create</option>
              <option value="update">Update</option>
              <option value="delete">Delete</option>
              <option value="login">Login</option>
              <option value="revoke">Revoke</option>
            </select>
          </div>
        }
      />

      {/* JSON Diff Modal */}
      {selectedLog && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-emerald-100 rounded-3xl p-6 w-full max-w-4xl shadow-2xl space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-emerald-100 pb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-emerald-600" /> Audit Log Event #{selectedLog._id}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Action: <span className="uppercase text-emerald-800 font-bold">{selectedLog.action}</span> on{' '}
                  <span className="capitalize text-slate-800 font-semibold">{selectedLog.entity}</span> ({selectedLog.entityId})
                </p>
              </div>
              <button
                onClick={() => setSelectedLog(null)}
                className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 overflow-y-auto font-mono text-xs">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <span className="text-rose-600 font-bold uppercase text-[10px] block mb-2">
                  BEFORE (Previous State)
                </span>
                <pre className="text-slate-800 whitespace-pre-wrap break-all">
                  {selectedLog.before
                    ? JSON.stringify(selectedLog.before, null, 2)
                    : '(No previous state - Creation event)'}
                </pre>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <span className="text-emerald-700 font-bold uppercase text-[10px] block mb-2">
                  AFTER (New State)
                </span>
                <pre className="text-slate-800 whitespace-pre-wrap break-all">
                  {selectedLog.after
                    ? JSON.stringify(selectedLog.after, null, 2)
                    : '(No future state - Deletion event)'}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
