'use client';

import { useState, useEffect } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { Stethoscope, Plus, Edit2, Trash2 } from 'lucide-react';

interface PhcRow {
  _id: string;
  phcId: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  inchargeDoctor: string;
  bedCount: number;
}

export default function PhcsPage() {
  const [phcs, setPhcs] = useState<PhcRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingPhc, setEditingPhc] = useState<PhcRow | null>(null);

  const [form, setForm] = useState({
    phcId: '',
    name: '',
    address: '',
    city: 'Bangalore',
    phone: '',
    inchargeDoctor: 'Medical Officer Incharge',
    bedCount: 10,
    lat: 12.9716,
    lng: 77.5946,
  });

  const fetchPhcs = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/phcs?page=${page}&limit=10&search=${search}`);
      const data = await res.json();
      if (data.success) {
        setPhcs(data.phcs);
        setPageCount(data.pagination.totalPages);
        setTotalRecords(data.pagination.total);
      }
    } catch (err) {
      console.error('Failed to fetch PHCs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPhcs();
  }, [page, search]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingPhc ? `/api/phcs/${editingPhc.phcId}` : '/api/phcs';
      const method = editingPhc ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        setShowModal(false);
        setEditingPhc(null);
        fetchPhcs();
      }
    } catch (err) {
      console.error('Save PHC error:', err);
    }
  };

  const handleDelete = async (phcId: string) => {
    if (!confirm(`Are you sure you want to delete PHC ${phcId}?`)) return;
    try {
      const res = await fetch(`/api/phcs/${phcId}`, { method: 'DELETE' });
      if (res.ok) fetchPhcs();
    } catch (err) {
      console.error('Delete PHC error:', err);
    }
  };

  const columns: ColumnDef<PhcRow>[] = [
    {
      accessorKey: 'phcId',
      header: 'PHC ID',
      cell: ({ row }) => (
        <span className="font-mono font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
          {row.original.phcId}
        </span>
      ),
    },
    {
      accessorKey: 'name',
      header: 'PHC Name',
      cell: ({ row }) => (
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 font-bold">
            <Stethoscope className="w-4 h-4" />
          </div>
          <div>
            <p className="font-semibold text-slate-800">{row.original.name}</p>
            <p className="text-[11px] text-slate-500">{row.original.city}</p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'inchargeDoctor',
      header: 'Incharge Doctor',
      cell: ({ row }) => <span className="text-slate-800 font-medium">{row.original.inchargeDoctor}</span>,
    },
    {
      accessorKey: 'phone',
      header: 'Contact Phone',
      cell: ({ row }) => <span className="font-mono text-slate-600">{row.original.phone}</span>,
    },
    {
      accessorKey: 'bedCount',
      header: 'Beds',
      cell: ({ row }) => <span className="font-semibold text-slate-700">{row.original.bedCount}</span>,
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => {
              setEditingPhc(row.original);
              setForm({ ...row.original, lat: 12.9716, lng: 77.5946 });
              setShowModal(true);
            }}
            className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 transition-all cursor-pointer"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete(row.original.phcId)}
            className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Primary Health Centres (PHCs)</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage government primary healthcare centers and rural clinic nodes.
          </p>
        </div>
        <button
          onClick={() => {
            setEditingPhc(null);
            setForm({
              phcId: `phc_${Math.random().toString(36).substring(2, 7)}`,
              name: '',
              address: '',
              city: 'Bangalore',
              phone: '',
              inchargeDoctor: 'Medical Officer Incharge',
              bedCount: 10,
              lat: 12.9716,
              lng: 77.5946,
            });
            setShowModal(true);
          }}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-semibold shadow-md transition-all flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add New PHC Node
        </button>
      </div>

      <DataTable
        columns={columns}
        data={phcs}
        pageCount={pageCount}
        currentPage={page}
        onPageChange={(p) => setPage(p)}
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search PHC name, doctor, phone..."
        isLoading={loading}
        totalRecords={totalRecords}
      />

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-emerald-100 rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-4">
            <h2 className="text-lg font-bold text-slate-900">
              {editingPhc ? 'Edit PHC Details' : 'Register New PHC Node'}
            </h2>
            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">PHC Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Contact Phone</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Incharge Doctor</label>
                  <input
                    type="text"
                    value={form.inchargeDoctor}
                    onChange={(e) => setForm({ ...form, inchargeDoctor: e.target.value })}
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Address</label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold cursor-pointer"
                >
                  Save PHC
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
