'use client';

import { useState, useEffect } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import Link from 'next/link';
import { User, Eye, ShieldAlert, Award } from 'lucide-react';

interface CitizenRow {
  _id: string;
  profileId: string;
  fullName: string;
  phoneNumber?: string;
  bloodGroup: string;
  age?: number;
  isBloodDonor: boolean;
  isDnr: boolean;
  profileCompleteness: number;
  createdAt: string;
}

export default function CitizensPage() {
  const [citizens, setCitizens] = useState<CitizenRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [search, setSearch] = useState('');
  const [bloodGroupFilter, setBloodGroupFilter] = useState('');

  const fetchCitizens = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: String(page),
        limit: '10',
        search,
        bloodGroup: bloodGroupFilter,
      });

      const res = await fetch(`/api/citizens?${queryParams.toString()}`);
      const data = await res.json();

      if (data.success) {
        setCitizens(data.citizens);
        setPageCount(data.pagination.totalPages);
        setTotalRecords(data.pagination.total);
      }
    } catch (err) {
      console.error('Failed to fetch citizens:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCitizens();
  }, [page, search, bloodGroupFilter]);

  const columns: ColumnDef<CitizenRow>[] = [
    {
      accessorKey: 'profileId',
      header: 'Profile ID',
      cell: ({ row }) => (
        <span className="font-mono font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
          {row.original.profileId}
        </span>
      ),
    },
    {
      accessorKey: 'fullName',
      header: 'Citizen Name',
      cell: ({ row }) => (
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 font-bold text-xs">
            <User className="w-4 h-4" />
          </div>
          <div>
            <p className="font-semibold text-slate-800">{row.original.fullName}</p>
            <p className="text-[11px] text-slate-500 font-mono">{row.original.phoneNumber || 'No Phone'}</p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'bloodGroup',
      header: 'Blood Group',
      cell: ({ row }) => (
        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
          {row.original.bloodGroup || 'Unknown'}
        </span>
      ),
    },
    {
      accessorKey: 'age',
      header: 'Age',
      cell: ({ row }) => row.original.age ? `${row.original.age} yrs` : 'N/A',
    },
    {
      accessorKey: 'isBloodDonor',
      header: 'Donor / DNR',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          {row.original.isBloodDonor && (
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800 border border-emerald-300">
              Donor
            </span>
          )}
          {row.original.isDnr && (
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-100 text-amber-800 border border-amber-300 flex items-center gap-1">
              <ShieldAlert className="w-3 h-3" /> DNR
            </span>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'profileCompleteness',
      header: 'Completeness',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <div className="w-16 bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
            <div
              className="bg-emerald-600 h-full rounded-full"
              style={{ width: `${row.original.profileCompleteness || 0}%` }}
            />
          </div>
          <span className="text-xs font-mono font-semibold text-slate-700">
            {row.original.profileCompleteness || 0}%
          </span>
        </div>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <Link
          href={`/citizens/${row.original.profileId}`}
          className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold transition-all flex items-center gap-1.5 w-fit"
        >
          <Eye className="w-3.5 h-3.5" /> View Profile
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Citizen Profiles</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage citizen records, medical details, emergency contacts, and NFC linkings.
          </p>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={citizens}
        pageCount={pageCount}
        currentPage={page}
        onPageChange={(p) => setPage(p)}
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search profileId, name, phone..."
        isLoading={loading}
        totalRecords={totalRecords}
        actions={
          <select
            value={bloodGroupFilter}
            onChange={(e) => {
              setBloodGroupFilter(e.target.value);
              setPage(1);
            }}
            className="bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:border-emerald-500 font-medium"
          >
            <option value="">All Blood Groups</option>
            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
              <option key={bg} value={bg}>
                {bg}
              </option>
            ))}
          </select>
        }
      />
    </div>
  );
}
