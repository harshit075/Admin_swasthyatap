'use client';

import { useState, useEffect } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { CreditCard, Plus, Eye, EyeOff, ShieldAlert, CheckCircle2, Copy } from 'lucide-react';

interface CardRow {
  _id: string;
  publicCardId: string;
  patientId?: { fullName: string; profileId: string; bloodGroup: string };
  status: 'active' | 'inactive' | 'revoked' | 'expired';
  scanCount: number;
  issuedAt: string;
}

export default function CardsPage() {
  const [cards, setCards] = useState<CardRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [profileIdInput, setProfileIdInput] = useState('');
  const [issuedResult, setIssuedResult] = useState<{ rawToken: string; nfcWriteUrl: string; publicCardId: string } | null>(null);
  const [showSecret, setShowSecret] = useState(false);
  const [issuing, setIssuing] = useState(false);

  const fetchCards = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: String(page),
        limit: '10',
        search,
        status: statusFilter,
      });

      const res = await fetch(`/api/cards?${queryParams.toString()}`);
      const data = await res.json();
      if (data.success) {
        setCards(data.cards);
        setPageCount(data.pagination.totalPages);
        setTotalRecords(data.pagination.total);
      }
    } catch (err) {
      console.error('Failed to fetch cards:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCards();
  }, [page, search, statusFilter]);

  const handleIssueCard = async (e: React.FormEvent) => {
    e.preventDefault();
    setIssuing(true);
    try {
      const res = await fetch('/api/cards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profileId: profileIdInput }),
      });
      const data = await res.json();
      if (data.success) {
        setIssuedResult({
          rawToken: data.rawToken,
          nfcWriteUrl: data.nfcWriteUrl,
          publicCardId: data.card.publicCardId,
        });
        fetchCards();
      }
    } catch (err) {
      console.error('Issue card error:', err);
    } finally {
      setIssuing(false);
    }
  };

  const handleToggleStatus = async (publicCardId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'active' ? 'revoked' : 'active';
    try {
      const res = await fetch(`/api/cards/${publicCardId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) fetchCards();
    } catch (err) {
      console.error('Toggle status error:', err);
    }
  };

  const columns: ColumnDef<CardRow>[] = [
    {
      accessorKey: 'publicCardId',
      header: 'Public Card ID',
      cell: ({ row }) => (
        <span className="font-mono font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
          {row.original.publicCardId}
        </span>
      ),
    },
    {
      accessorKey: 'patientId',
      header: 'Linked Citizen',
      cell: ({ row }) => (
        <div>
          <p className="font-semibold text-slate-800">{row.original.patientId?.fullName || 'Unlinked'}</p>
          <p className="text-[11px] font-mono text-slate-500">
            Profile: {row.original.patientId?.profileId || 'N/A'}
          </p>
        </div>
      ),
    },
    {
      accessorKey: 'scanCount',
      header: 'Total Scans',
      cell: ({ row }) => (
        <span className="font-mono font-semibold text-slate-800">{row.original.scanCount || 0}</span>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Card Status',
      cell: ({ row }) => (
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-semibold uppercase border ${
            row.original.status === 'active'
              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
              : 'bg-rose-100 text-rose-800 border-rose-300'
          }`}
        >
          {row.original.status}
        </span>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <button
          onClick={() => handleToggleStatus(row.original.publicCardId, row.original.status)}
          className={`px-3 py-1 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
            row.original.status === 'active'
              ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200'
              : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
          }`}
        >
          {row.original.status === 'active' ? 'Revoke Card' : 'Reactivate'}
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">NFC Cards Lifecycle</h1>
          <p className="text-sm text-slate-500 mt-1">
            Program, issue, and manage cryptographic NFC tokens for citizens.
          </p>
        </div>
        <button
          onClick={() => {
            setProfileIdInput('');
            setIssuedResult(null);
            setShowIssueModal(true);
          }}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-semibold shadow-md transition-all flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Issue New NFC Card
        </button>
      </div>

      <DataTable
        columns={columns}
        data={cards}
        pageCount={pageCount}
        currentPage={page}
        onPageChange={(p) => setPage(p)}
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search Card ID, profileId, citizen..."
        isLoading={loading}
        totalRecords={totalRecords}
        actions={
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2.5 font-medium"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="revoked">Revoked</option>
          </select>
        }
      />

      {/* Issue Card Modal */}
      {showIssueModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-emerald-100 rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-emerald-600" /> Program & Issue NFC Card
            </h2>

            {!issuedResult ? (
              <form onSubmit={handleIssueCard} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    Citizen Profile ID (e.g. x7k9m2)
                  </label>
                  <input
                    type="text"
                    value={profileIdInput}
                    onChange={(e) => setProfileIdInput(e.target.value)}
                    required
                    placeholder="Enter 6-character profileId"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 font-mono"
                  />
                </div>

                <div className="flex items-center justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowIssueModal(false)}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={issuing}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold flex items-center gap-2 cursor-pointer"
                  >
                    {issuing ? 'Generating SHA-256...' : 'Program Card'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4 text-xs">
                <div className="p-4 rounded-2xl bg-emerald-100 border border-emerald-300 text-emerald-900">
                  <p className="font-bold flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" /> Card Issued Successfully!
                  </p>
                  <p className="text-[11px] mt-1 text-emerald-800">
                    Public Card ID: <span className="font-mono text-slate-900 font-bold">{issuedResult.publicCardId}</span>
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-slate-700">Raw NFC Token (Secret)</span>
                    <button
                      onClick={() => setShowSecret(!showSecret)}
                      className="text-emerald-700 hover:underline flex items-center gap-1 text-[11px] font-semibold cursor-pointer"
                    >
                      {showSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{showSecret ? 'Hide' : 'Reveal'}</span>
                    </button>
                  </div>
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl font-mono text-[11px] break-all text-slate-900">
                    {showSecret ? issuedResult.rawToken : '••••••••••••••••••••••••••••••••••••••••••••••••'}
                  </div>
                </div>

                <div>
                  <span className="font-semibold text-slate-700 block mb-1">NFC Chip Payload URL</span>
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl font-mono text-[11px] break-all text-emerald-700 font-semibold">
                    {issuedResult.nfcWriteUrl}
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => setShowIssueModal(false)}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-800 hover:bg-slate-200 font-semibold cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
