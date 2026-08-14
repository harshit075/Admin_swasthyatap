'use client';

import { useState, useEffect } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { PackageCheck, ArrowRight, Download, CheckCircle2, Clock, Truck, ShieldCheck } from 'lucide-react';

interface OrderRow {
  _id: string;
  orderId: string;
  citizenId: string;
  citizenName: string;
  phone: string;
  cardType: 'free' | 'standard' | 'wristband' | 'premium';
  price: number;
  city: string;
  status: 'ordered' | 'programmed' | 'shipped' | 'delivered';
  statusStep: number;
  createdAt: string;
}

const NEXT_STATUS: Record<string, 'programmed' | 'shipped' | 'delivered' | null> = {
  ordered: 'programmed',
  programmed: 'shipped',
  shipped: 'delivered',
  delivered: null,
};

const STATUS_BADGES: Record<string, { label: string; style: string; icon: React.ComponentType<{ className?: string }> }> = {
  ordered: { label: 'Ordered', style: 'bg-amber-100 text-amber-800 border-amber-300', icon: Clock },
  programmed: { label: 'Programmed', style: 'bg-teal-100 text-teal-800 border-teal-300', icon: ShieldCheck },
  shipped: { label: 'Shipped', style: 'bg-blue-100 text-blue-800 border-blue-300', icon: Truck },
  delivered: { label: 'Delivered', style: 'bg-emerald-100 text-emerald-800 border-emerald-300', icon: CheckCircle2 },
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [cardTypeFilter, setCardTypeFilter] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: String(page),
        limit: '10',
        search,
        status: statusFilter,
        cardType: cardTypeFilter,
      });

      const res = await fetch(`/api/orders?${queryParams.toString()}`);
      const data = await res.json();
      if (data.success) {
        setOrders(data.orders);
        setPageCount(data.pagination.totalPages);
        setTotalRecords(data.pagination.total);
      }
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [page, search, statusFilter, cardTypeFilter]);

  const handleAdvanceStatus = async (orderId: string, currentStatus: string) => {
    const next = NEXT_STATUS[currentStatus];
    if (!next) return;

    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: next }),
      });
      if (res.ok) {
        fetchOrders();
      }
    } catch (err) {
      console.error('Advance status error:', err);
    }
  };

  const handleExportCSV = () => {
    if (orders.length === 0) return;
    const headers = ['OrderId', 'CitizenName', 'Phone', 'CardType', 'Price', 'City', 'Status', 'CreatedAt'];
    const rows = orders.map((o) => [
      o.orderId,
      `"${o.citizenName}"`,
      o.phone,
      o.cardType,
      o.price,
      `"${o.city}"`,
      o.status,
      o.createdAt,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `swasthyatap_orders_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const columns: ColumnDef<OrderRow>[] = [
    {
      accessorKey: 'orderId',
      header: 'Order ID',
      cell: ({ row }) => (
        <span className="font-mono font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
          {row.original.orderId}
        </span>
      ),
    },
    {
      accessorKey: 'citizenName',
      header: 'Citizen Name',
      cell: ({ row }) => (
        <div>
          <p className="font-semibold text-slate-800">{row.original.citizenName}</p>
          <p className="text-[11px] font-mono text-slate-500">{row.original.phone}</p>
        </div>
      ),
    },
    {
      accessorKey: 'cardType',
      header: 'Card Variant',
      cell: ({ row }) => (
        <span className="capitalize font-medium text-slate-700 text-xs bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
          {row.original.cardType}
        </span>
      ),
    },
    {
      accessorKey: 'price',
      header: 'Price',
      cell: ({ row }) => (
        <span className="font-mono font-bold text-slate-900">
          ₹{row.original.price}
        </span>
      ),
    },
    {
      accessorKey: 'city',
      header: 'City',
      cell: ({ row }) => <span className="text-slate-700">{row.original.city}</span>,
    },
    {
      accessorKey: 'status',
      header: 'Pipeline Status',
      cell: ({ row }) => {
        const badge = STATUS_BADGES[row.original.status] || STATUS_BADGES.ordered;
        const Icon = badge.icon;
        return (
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-semibold border flex items-center gap-1.5 w-fit ${badge.style}`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{badge.label}</span>
          </span>
        );
      },
    },
    {
      id: 'actions',
      header: 'Pipeline Action',
      cell: ({ row }) => {
        const next = NEXT_STATUS[row.original.status];
        if (!next) {
          return (
            <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Delivered
            </span>
          );
        }

        return (
          <button
            onClick={() => handleAdvanceStatus(row.original.orderId, row.original.status)}
            className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <span>Advance to {next}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">NFC Health Card Orders</h1>
          <p className="text-sm text-slate-500 mt-1">
            Track order fulfillment pipeline and advance status steps in real-time.
          </p>
        </div>
        <button
          onClick={handleExportCSV}
          className="px-4 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer shadow-2xs"
        >
          <Download className="w-4 h-4 text-emerald-700" /> Export CSV
        </button>
      </div>

      <DataTable
        columns={columns}
        data={orders}
        pageCount={pageCount}
        currentPage={page}
        onPageChange={(p) => setPage(p)}
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search order ID, citizen name, phone..."
        isLoading={loading}
        totalRecords={totalRecords}
        actions={
          <div className="flex items-center space-x-2">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:border-emerald-500 font-medium"
            >
              <option value="">All Statuses</option>
              <option value="ordered">Ordered</option>
              <option value="programmed">Programmed</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
            </select>

            <select
              value={cardTypeFilter}
              onChange={(e) => {
                setCardTypeFilter(e.target.value);
                setPage(1);
              }}
              className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:border-cyan-500/60"
            >
              <option value="">All Variants</option>
              <option value="free">Free Card</option>
              <option value="standard">Standard Card</option>
              <option value="wristband">NFC Wristband</option>
              <option value="premium">Premium Card</option>
            </select>
          </div>
        }
      />
    </div>
  );
}
