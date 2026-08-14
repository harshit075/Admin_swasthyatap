'use client';

import { useState, useEffect } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { Droplet, Plus, Edit2, Trash2 } from 'lucide-react';

interface BloodBankRow {
  _id: string;
  bloodBankId: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  availableGroups: string[];
  hasPlateletApheresis: boolean;
  isGovernment: boolean;
}

export default function BloodBanksPage() {
  const [bloodBanks, setBloodBanks] = useState<BloodBankRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingBb, setEditingBb] = useState<BloodBankRow | null>(null);

  const [form, setForm] = useState({
    bloodBankId: '',
    name: '',
    address: '',
    city: 'Bangalore',
    phone: '',
    availableGroups: ['A+', 'B+', 'O+', 'AB+'],
    hasPlateletApheresis: true,
    isGovernment: false,
    lat: 12.9716,
    lng: 77.5946,
  });

  const fetchBloodBanks = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/blood-banks?page=${page}&limit=10&search=${search}`);
      const data = await res.json();
      if (data.success) {
        setBloodBanks(data.bloodBanks);
        setPageCount(data.pagination.totalPages);
        setTotalRecords(data.pagination.total);
      }
    } catch (err) {
      console.error('Failed to fetch blood banks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBloodBanks();
  }, [page, search]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingBb
        ? `/api/blood-banks/${editingBb.bloodBankId}`
        : '/api/blood-banks';
      const method = editingBb ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        setShowModal(false);
        setEditingBb(null);
        fetchBloodBanks();
      }
    } catch (err) {
      console.error('Save blood bank error:', err);
    }
  };

  const handleDelete = async (bloodBankId: string) => {
    if (!confirm(`Are you sure you want to delete blood bank ${bloodBankId}?`)) return;
    try {
      const res = await fetch(`/api/blood-banks/${bloodBankId}`, { method: 'DELETE' });
      if (res.ok) fetchBloodBanks();
    } catch (err) {
      console.error('Delete blood bank error:', err);
    }
  };

  const columns: ColumnDef<BloodBankRow>[] = [
    {
      accessorKey: 'bloodBankId',
      header: 'Bank ID',
      cell: ({ row }) => (
        <span className="font-mono font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
          {row.original.bloodBankId}
        </span>
      ),
    },
    {
      accessorKey: 'name',
      header: 'Blood Bank Name',
      cell: ({ row }) => (
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 font-bold">
            <Droplet className="w-4 h-4 text-emerald-700" />
          </div>
          <div>
            <p className="font-semibold text-slate-800">{row.original.name}</p>
            <p className="text-[11px] text-slate-500">{row.original.city}</p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'availableGroups',
      header: 'Available Groups',
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1 max-w-xs">
          {(row.original.availableGroups || []).map((bg) => (
            <span
              key={bg}
              className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300"
            >
              {bg}
            </span>
          ))}
        </div>
      ),
    },
    {
      accessorKey: 'phone',
      header: 'Phone',
      cell: ({ row }) => <span className="font-mono text-slate-700 font-medium">{row.original.phone}</span>,
    },
    {
      accessorKey: 'isGovernment',
      header: 'Type',
      cell: ({ row }) => (
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
            row.original.isGovernment
              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
              : 'bg-teal-100 text-teal-800 border-teal-300'
          }`}
        >
          {row.original.isGovernment ? 'Government' : 'Private'}
        </span>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => {
              setEditingBb(row.original);
              setForm({ ...row.original, lat: 12.9716, lng: 77.5946 });
              setShowModal(true);
            }}
            className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 transition-all cursor-pointer"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete(row.original.bloodBankId)}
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
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Blood Banks Registry</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage regional blood bank centers, available blood groups, and apheresis capabilities.
          </p>
        </div>
        <button
          onClick={() => {
            setEditingBb(null);
            setForm({
              bloodBankId: `bb_${Math.random().toString(36).substring(2, 7)}`,
              name: '',
              address: '',
              city: 'Bangalore',
              phone: '',
              availableGroups: ['A+', 'B+', 'O+', 'AB+'],
              hasPlateletApheresis: true,
              isGovernment: false,
              lat: 12.9716,
              lng: 77.5946,
            });
            setShowModal(true);
          }}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-semibold shadow-md transition-all flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Register Blood Bank
        </button>
      </div>

      <DataTable
        columns={columns}
        data={bloodBanks}
        pageCount={pageCount}
        currentPage={page}
        onPageChange={(p) => setPage(p)}
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search blood bank name, ID, phone..."
        isLoading={loading}
        totalRecords={totalRecords}
      />

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-emerald-100 rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-4">
            <h2 className="text-lg font-bold text-slate-900">
              {editingBb ? 'Edit Blood Bank Details' : 'Register New Blood Bank'}
            </h2>
            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Blood Bank Name</label>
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
                  <label className="block text-slate-700 font-semibold mb-1">Ownership</label>
                  <select
                    value={form.isGovernment ? 'true' : 'false'}
                    onChange={(e) =>
                      setForm({ ...form, isGovernment: e.target.value === 'true' })
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900"
                  >
                    <option value="false">Private / Charitable</option>
                    <option value="true">Government</option>
                  </select>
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
                  Save Blood Bank
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
