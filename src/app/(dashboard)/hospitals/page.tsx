'use client';

import { useState, useEffect } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { Building2, Plus, Edit2, Trash2, CheckCircle, XCircle } from 'lucide-react';

interface HospitalRow {
  _id: string;
  hospitalId: string;
  name: string;
  address: string;
  city: string;
  registeredPhone: string;
  phone: string;
  isVerified: boolean;
  bedCount: number;
}

export default function HospitalsPage() {
  const [hospitals, setHospitals] = useState<HospitalRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingHospital, setEditingHospital] = useState<HospitalRow | null>(null);

  const [form, setForm] = useState({
    hospitalId: '',
    name: '',
    address: '',
    city: 'Bangalore',
    registeredPhone: '',
    phone: '',
    bedCount: 50,
    isVerified: true,
    lat: 12.9716,
    lng: 77.5946,
  });

  const fetchHospitals = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/hospitals?page=${page}&limit=10&search=${search}`);
      const data = await res.json();
      if (data.success) {
        setHospitals(data.hospitals);
        setPageCount(data.pagination.totalPages);
        setTotalRecords(data.pagination.total);
      }
    } catch (err) {
      console.error('Failed to fetch hospitals:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHospitals();
  }, [page, search]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingHospital
        ? `/api/hospitals/${editingHospital.hospitalId}`
        : '/api/hospitals';
      const method = editingHospital ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        setShowModal(false);
        setEditingHospital(null);
        fetchHospitals();
      }
    } catch (err) {
      console.error('Save hospital error:', err);
    }
  };

  const handleDelete = async (hospitalId: string) => {
    if (!confirm(`Are you sure you want to delete hospital ${hospitalId}?`)) return;
    try {
      const res = await fetch(`/api/hospitals/${hospitalId}`, { method: 'DELETE' });
      if (res.ok) fetchHospitals();
    } catch (err) {
      console.error('Delete hospital error:', err);
    }
  };

  const columns: ColumnDef<HospitalRow>[] = [
    {
      accessorKey: 'hospitalId',
      header: 'Hospital ID',
      cell: ({ row }) => (
        <span className="font-mono font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
          {row.original.hospitalId}
        </span>
      ),
    },
    {
      accessorKey: 'name',
      header: 'Hospital Name',
      cell: ({ row }) => (
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 font-bold">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <p className="font-semibold text-slate-800">{row.original.name}</p>
            <p className="text-[11px] text-slate-500">{row.original.city}</p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'registeredPhone',
      header: 'Registered Phone (OTP)',
      cell: ({ row }) => (
        <span className="font-mono text-slate-700 font-medium">{row.original.registeredPhone}</span>
      ),
    },
    {
      accessorKey: 'bedCount',
      header: 'Beds',
      cell: ({ row }) => <span className="font-semibold text-slate-700">{row.original.bedCount}</span>,
    },
    {
      accessorKey: 'isVerified',
      header: 'Verification',
      cell: ({ row }) =>
        row.original.isVerified ? (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1 w-fit">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-700" /> Verified
          </span>
        ) : (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300 flex items-center gap-1 w-fit">
            <XCircle className="w-3.5 h-3.5 text-amber-600" /> Unverified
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
              setEditingHospital(row.original);
              setForm({ ...row.original, lat: 12.9716, lng: 77.5946 });
              setShowModal(true);
            }}
            className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 transition-all cursor-pointer"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete(row.original.hospitalId)}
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
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Hospital Network</h1>
          <p className="text-sm text-slate-500 mt-1">
            Register and manage authorized partner hospitals and medical staff OTP phone numbers.
          </p>
        </div>
        <button
          onClick={() => {
            setEditingHospital(null);
            setForm({
              hospitalId: `hosp_${Math.random().toString(36).substring(2, 7)}`,
              name: '',
              address: '',
              city: 'Bangalore',
              registeredPhone: '',
              phone: '',
              bedCount: 50,
              isVerified: true,
              lat: 12.9716,
              lng: 77.5946,
            });
            setShowModal(true);
          }}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-semibold shadow-md transition-all flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Register New Hospital
        </button>
      </div>

      <DataTable
        columns={columns}
        data={hospitals}
        pageCount={pageCount}
        currentPage={page}
        onPageChange={(p) => setPage(p)}
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search hospital name, ID, phone..."
        isLoading={loading}
        totalRecords={totalRecords}
      />

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-emerald-100 rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-4">
            <h2 className="text-lg font-bold text-slate-900">
              {editingHospital ? 'Edit Hospital Details' : 'Register New Partner Hospital'}
            </h2>
            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Hospital Name</label>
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
                  <label className="block text-slate-700 font-semibold mb-1">
                    Registered Phone (OTP)
                  </label>
                  <input
                    type="text"
                    value={form.registeredPhone}
                    onChange={(e) => setForm({ ...form, registeredPhone: e.target.value })}
                    required
                    placeholder="+919876543210"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Total Bed Count</label>
                  <input
                    type="number"
                    value={form.bedCount}
                    onChange={(e) => setForm({ ...form, bedCount: parseInt(e.target.value, 10) })}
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
                  Save Hospital
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
