import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Download, RefreshCw, Search, X } from 'lucide-react';
import DistributorNavbar from '@/components/distributor/DistributorNavbar';
import distributorService from '@/services/distributor.service';

const STATUS_MAP = {
    paid: { label: 'Paid', pill: 'bg-[#F4FBF7] text-[#1D955A]', dot: 'bg-[#24B36B]' },
    pending: { label: 'Pending', pill: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
    new: { label: 'New', pill: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
    processing: { label: 'Processing', pill: 'bg-slate-100 text-slate-700', dot: 'bg-slate-500' },
    approved: { label: 'Approved', pill: 'bg-slate-100 text-slate-700', dot: 'bg-slate-500' },
    ready: { label: 'Ready', pill: 'bg-[#F4FBF7] text-[#1D955A]', dot: 'bg-[#24B36B]' },
    completed: { label: 'Completed', pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
    delivered: { label: 'Delivered', pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
    cancelled: { label: 'Cancelled', pill: 'bg-red-50 text-red-600', dot: 'bg-red-500' },
};

const FILTER_TABS = [
    { id: 'all', label: 'All' },
    { id: 'pending', label: 'Pending' },
    { id: 'paid', label: 'Paid' },
    { id: 'processing', label: 'Processing' },
    { id: 'ready', label: 'Ready' },
    { id: 'completed', label: 'Completed' },
    { id: 'cancelled', label: 'Cancelled' },
];

const DistributorOrdersPage = () => {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalOrders, setTotalOrders] = useState(0);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState('all');
    const [sortBy, setSortBy] = useState('date-desc');

    const fetchOrders = useCallback(
        async (isManual = false) => {
            if (isManual) setRefreshing(true);
            else setLoading(true);
            setError(null);

            try {
                const data = await distributorService.getNewOrders({ page, page_size: 15 });
                const orderList = Array.isArray(data) ? data : data.orders || data.data || data.items || [];
                setOrders(orderList);
                setTotalPages(data.total_pages || data.pages || 1);
                setTotalOrders(data.total || data.total_items || orderList.length);
            } catch (err) {
                console.error('Failed to fetch orders:', err);
                setError(err.response?.data?.detail || 'Failed to load orders.');
            } finally {
                setLoading(false);
                setRefreshing(false);
            }
        },
        [page],
    );

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    const stats = useMemo(() => {
        let pending = 0;
        let paid = 0;
        let completed = 0;
        let totalRevenue = 0;

        orders.forEach((o) => {
            const s = (o.status || '').toLowerCase();
            const p = (o.payment_status || '').toLowerCase();
            totalRevenue += Number(o.total_amount || o.amount || 0);
            if (s === 'paid' || p === 'paid') paid++;
            if (['pending', 'new'].includes(s) || p === 'pending') pending++;
            if (['completed', 'delivered'].includes(s)) completed++;
        });

        return { pending, paid, completed, totalRevenue };
    }, [orders]);

    const filteredOrders = useMemo(() => {
        return orders
            .filter((order) => {
                const status = (order.status || '').toLowerCase();
                const paymentStatus = (order.payment_status || '').toLowerCase();

                let matchesFilter = true;
                if (activeFilter === 'pending') {
                    matchesFilter = status === 'pending' || status === 'new' || paymentStatus === 'pending';
                } else if (activeFilter === 'paid') {
                    matchesFilter = status === 'paid' || paymentStatus === 'paid';
                } else if (activeFilter === 'completed') {
                    matchesFilter = status === 'completed' || status === 'delivered';
                } else if (activeFilter !== 'all') {
                    matchesFilter = status === activeFilter;
                }

                const orderId = String(order.id || order.order_id || '');
                const wholesaler = String(order.wholesaler_name || order.wholesaler || order.customer_name || '');
                const q = searchQuery.trim().toLowerCase();
                const matchesSearch = !q || orderId.toLowerCase().includes(q) || wholesaler.toLowerCase().includes(q);

                return matchesFilter && matchesSearch;
            })
            .sort((a, b) => {
                const dateA = new Date(a.created_at || a.date || 0).getTime();
                const dateB = new Date(b.created_at || b.date || 0).getTime();
                const amtA = Number(a.total_amount || a.amount || 0);
                const amtB = Number(b.total_amount || b.amount || 0);
                if (sortBy === 'date-desc') return dateB - dateA;
                if (sortBy === 'date-asc') return dateA - dateB;
                if (sortBy === 'amount-desc') return amtB - amtA;
                if (sortBy === 'amount-asc') return amtA - amtB;
                return 0;
            });
    }, [orders, activeFilter, searchQuery, sortBy]);

    const handleExportCSV = () => {
        if (!filteredOrders.length) return;
        const headers = ['Order ID', 'Wholesaler', 'Date', 'Amount (NGN)', 'Status'];
        const rows = [headers.join(',')];
        filteredOrders.forEach((o) => {
            const id = o.id || o.order_id || '';
            const wholesaler = `"${(o.wholesaler_name || o.wholesaler || o.customer_name || 'N/A').replace(/"/g, '""')}"`;
            const date = o.created_at || o.date || '';
            const amount = o.total_amount || o.amount || 0;
            const status = o.status || 'new';
            rows.push([id, wholesaler, date, amount, status].join(','));
        });
        const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `orders_export_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const getStatusInfo = (status) =>
        STATUS_MAP[(status || '').toLowerCase()] || { label: status || 'New', pill: 'bg-slate-100 text-slate-600', dot: 'bg-slate-400' };

    return (
        <div
            className="bg-white min-h-screen text-slate-950 flex flex-col antialiased"
            style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
        >
            <DistributorNavbar />

            <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-baseline gap-2.5">
                        <h1 className="text-2xl sm:text-[28px] font-normal tracking-[-0.015em] text-slate-950">
                            Orders
                        </h1>
                        {!loading && (
                            <span className="text-xs font-medium text-slate-400">
                                {totalOrders} {totalOrders === 1 ? 'order' : 'orders'}
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => fetchOrders(true)}
                            disabled={refreshing}
                            className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-white border border-slate-200 text-slate-600 hover:text-slate-950 rounded-xl text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
                        >
                            <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
                            <span>Refresh</span>
                        </button>
                        <button
                            onClick={handleExportCSV}
                            className="inline-flex items-center gap-1.5 h-9 px-4 bg-[#24B36B] hover:bg-[#1D955A] text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                        >
                            <Download size={13} />
                            <span>Export CSV</span>
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl flex items-center justify-between text-xs">
                        <span>{error}</span>
                        <button onClick={() => fetchOrders()} className="font-semibold underline cursor-pointer">
                            Retry
                        </button>
                    </div>
                )}

                {/* Compact Summary Strip */}
                <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#24B36B]/15 rounded-2xl bg-[#F4FBF7]/80 border border-[#24B36B]/15">
                    <div className="p-4 sm:p-5">
                        <p className="text-[11px] font-medium text-slate-500">Order volume</p>
                        <p className="text-xl font-semibold text-slate-950 mt-1 tabular-nums">
                            {loading ? '…' : `₦${stats.totalRevenue.toLocaleString('en-NG')}`}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setActiveFilter('pending')}
                        className="p-4 sm:p-5 text-left hover:bg-[#F4FBF7] transition-colors cursor-pointer"
                    >
                        <p className="text-[11px] font-medium text-slate-500">Pending</p>
                        <p className="text-xl font-semibold text-slate-950 mt-1 tabular-nums">
                            {loading ? '…' : stats.pending}
                        </p>
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveFilter('paid')}
                        className="p-4 sm:p-5 text-left hover:bg-[#F4FBF7] transition-colors cursor-pointer"
                    >
                        <p className="text-[11px] font-medium text-slate-500">Paid</p>
                        <p className="text-xl font-semibold text-slate-950 mt-1 tabular-nums">
                            {loading ? '…' : stats.paid}
                        </p>
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveFilter('completed')}
                        className="p-4 sm:p-5 text-left hover:bg-[#F4FBF7] transition-colors cursor-pointer"
                    >
                        <p className="text-[11px] font-medium text-slate-500">Completed</p>
                        <p className="text-xl font-semibold text-slate-950 mt-1 tabular-nums">
                            {loading ? '…' : stats.completed}
                        </p>
                    </button>
                </div>

                {/* Search & Filters */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="relative flex-1 max-w-sm">
                        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search order ID or wholesaler…"
                            className="w-full h-10 pl-9 pr-8 bg-slate-50/70 border border-slate-200 rounded-xl text-xs text-slate-950 placeholder:text-slate-400 focus:bg-white focus:border-[#24B36B] outline-none transition-colors"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                                aria-label="Clear search"
                            >
                                <X size={14} />
                            </button>
                        )}
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                        {FILTER_TABS.map((tab) => {
                            const active = activeFilter === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => {
                                        setActiveFilter(tab.id);
                                        setPage(1);
                                    }}
                                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                                        active
                                            ? 'bg-[#F4FBF7] text-[#1D955A] border border-[#24B36B]/30'
                                            : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 border border-transparent'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            );
                        })}

                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="h-9 px-3 bg-slate-50/70 border border-slate-200 rounded-xl text-xs font-medium text-slate-600 outline-none focus:border-[#24B36B] cursor-pointer"
                        >
                            <option value="date-desc">Newest</option>
                            <option value="date-asc">Oldest</option>
                            <option value="amount-desc">Highest</option>
                            <option value="amount-asc">Lowest</option>
                        </select>
                    </div>
                </div>

                {/* Clean Orders List */}
                <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
                    {loading ? (
                        <div className="py-16 text-center">
                            <div className="w-7 h-7 border-2 border-[#24B36B]/25 border-t-[#24B36B] rounded-full animate-spin mx-auto mb-3" />
                            <p className="text-xs text-slate-400">Loading orders…</p>
                        </div>
                    ) : filteredOrders.length === 0 ? (
                        <div className="py-14 text-center text-xs text-slate-400">
                            <p className="font-medium text-slate-700 mb-1">No orders found</p>
                            {(activeFilter !== 'all' || searchQuery) && (
                                <button
                                    onClick={() => {
                                        setActiveFilter('all');
                                        setSearchQuery('');
                                    }}
                                    className="mt-2 px-3.5 py-1.5 bg-[#F4FBF7] text-[#1D955A] border border-[#24B36B]/25 rounded-lg font-medium cursor-pointer"
                                >
                                    Reset filters
                                </button>
                            )}
                        </div>
                    ) : (
                        filteredOrders.map((order, idx) => {
                            const rawId = order.id || order.order_id || `ORD-${idx}`;
                            const status = getStatusInfo(order.status);
                            const wholesaler =
                                order.wholesaler_name || order.wholesaler || order.customer_name || 'Wholesaler';
                            const dateStr = order.created_at || order.date || order.order_date;
                            const formattedDate = dateStr
                                ? new Date(dateStr).toLocaleDateString('en-NG', {
                                      day: 'numeric',
                                      month: 'short',
                                      year: 'numeric',
                                  })
                                : null;

                            return (
                                <div
                                    key={`${rawId}-${idx}`}
                                    onClick={() => navigate(`/distributor-orders/${rawId}`)}
                                    className="px-5 py-4 flex items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors cursor-pointer group"
                                >
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2.5 flex-wrap">
                                            <span className="text-sm font-semibold text-slate-950">
                                                #{order.order_number || String(rawId).slice(0, 8)}
                                            </span>
                                            <span
                                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium ${status.pill}`}
                                            >
                                                <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                                                {status.label}
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-400 mt-1 truncate">
                                            {[wholesaler, formattedDate].filter(Boolean).join(' · ')}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-3 shrink-0">
                                        <span className="text-sm font-semibold text-slate-950 tabular-nums">
                                            ₦{Number(order.total_amount || order.amount || 0).toLocaleString('en-NG')}
                                        </span>
                                        <ChevronRight
                                            size={16}
                                            className="text-slate-300 group-hover:text-[#1D955A] transition-colors"
                                        />
                                    </div>
                                </div>
                            );
                        })
                    )}

                    {totalPages > 1 && (
                        <div className="px-5 py-3 bg-slate-50/50 flex items-center justify-between text-xs text-slate-500">
                            <span>
                                Page <span className="font-medium text-slate-900">{page}</span> of {totalPages}
                            </span>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                    disabled={page === 1}
                                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
                                >
                                    Previous
                                </button>
                                <button
                                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                    disabled={page === totalPages}
                                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default DistributorOrdersPage;
