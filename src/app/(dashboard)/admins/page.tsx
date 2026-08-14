'use client';

import { useState, useEffect } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { ShieldCheck, Plus, Trash2, Edit2 } from 'lucide-react';

interface AdminRow {
  _id: string;
  adminId: string;
  name: string;
  phone: string;
  email?: string;
  role: 'superadmin' | 'operator' | 'viewer';
  isActive: boolean;
  lastLoginAt?: string;
}

export default function AdminsPage() {
  const [admins, setAdmins] = useState<AdminRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<AdminRow | null>(null);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    role: 'operator' as 'superadmin' | 'operator' | 'viewer',
    isActive: true,
  });

  const fetchAdmins = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admins?page=${page}&limit=10&search=${search}`);
      const data = await res.json();
      if (data.success) {
        setAdmins(data.admins);
        setPageCount(data.pagination.totalPages);
        setTotalRecords(data.pagination.total);
      }
    } catch (err) {
      console.error('Failed to fetch admins:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, [page, search]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingAdmin ? `/api/admins/${editingAdmin.adminId}` : '/api/admins';
      const method = editingAdmin ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        setShowModal(false);
        setEditingAdmin(null);
        fetchAdmins();
      }
    } catch (err) {
      console.error('Save admin error:', err);
    }
  };

  const handleDelete = async (adminId: string) => {
    if (!confirm(`Are you sure you want to remove admin user ${adminId}?`)) return;
    try {
      const res = await fetch(`/api/admins/${adminId}`, { method: 'DELETE' });
      if (res.ok) fetchAdmins();
    } catch (err) {
      console.error('Delete admin error:', err);
    }
  };

  const columns: ColumnDef<AdminRow>[] = [
    {
      accessorKey: 'adminId',
      header: 'Admin ID',
      cell: ({ row }) => (
        <span className="font-mono font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
          {row.original.adminId}
        </span>
      ),
    },
    {
      accessorKey: 'name',
      header: 'Name',
      cell: ({ row }) => (
        <div>
          <p className="font-semibold text-slate-800">{row.original.name}</p>
          <p className="text-[11px] text-slate-500 font-mono">{row.original.email || 'No Email'}</p>
        </div>
      ),
    },
    {
      accessorKey: 'phone',
      header: 'Registered Phone',
      cell: ({ row }) => <span className="font-mono text-slate-700 font-medium">{row.original.phone}</span>,
    },
    {
      accessorKey: 'role',
      header: 'Role',
      cell: ({ row }) => (
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize border ${
            row.original.role === 'superadmin'
              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
              : row.original.role === 'operator'
              ? 'bg-teal-100 text-teal-800 border-teal-300'
              : 'bg-slate-100 text-slate-700 border-slate-200'
          }`}
        >
          {row.original.role}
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
              setEditingAdmin(row.original);
              setForm({
                name: row.original.name,
                phone: row.original.phone,
                email: row.original.email || '',
                role: row.original.role,
                isActive: row.original.isActive,
              });
              setShowModal(true);
            }}
            className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 transition-all cursor-pointer"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete(row.original.adminId)}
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
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Admin User Management</h1>
          <p className="text-sm text-slate-500 mt-1">
            Superadmin panel for managing operator accounts and RBAC access roles.
          </p>
        </div>
        <button
          onClick={() => {
            setEditingAdmin(null);
            setForm({
              name: '',
              phone: '',
              email: '',
              role: 'operator',
              isActive: true,
            });
            setShowModal(true);
          }}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-semibold shadow-md transition-all flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Create New Admin
        </button>
      </div>

      <DataTable
        columns={columns}
        data={admins}
        pageCount={pageCount}
        currentPage={page}
        onPageChange={(p) => setPage(p)}
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search admin name, phone, ID..."
        isLoading={loading}
        totalRecords={totalRecords}
      />

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-emerald-100 rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              {editingAdmin ? 'Edit Admin User' : 'Create New Admin User'}
            </h2>
            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Full Name</label>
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
                  <label className="block text-slate-700 font-semibold mb-1">Registered Phone</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    required
                    placeholder="9900112233"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Access Role</label>
                  <select
                    value={form.role}
                    onChange={(e) =>
                      setForm({ ...form, role: e.target.value as 'superadmin' | 'operator' | 'viewer' })
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900"
                  >
                    <option value="viewer">Viewer (Read-Only)</option>
                    <option value="operator">Operator (Full Operations)</option>
                    <option value="superadmin">Superadmin (All Permissions)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Email Address</label>
                <input
                  type="email"
                  value={form.email || ''}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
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
                  Save Admin Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
