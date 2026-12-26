import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X, Plus, ChevronRight, Trash2, Receipt } from 'lucide-react';
import WholesalerNavbar from '@/components/wholesaler/WholesalerNavbar';
import orderService from '@/services/order.service';

const STATUS_MAP = {
    pending: { label: 'Pending', pill: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
    paid: { label: 'Paid', pill: 'bg-[#F4FBF7] text-[#1D955A]', dot: 'bg-[#24B36B]' },
    approved: { label: 'Approved', pill: 'bg-slate-100 text-slate-700', dot: 'bg-slate-500' },
    ready_for_pickup: { label: 'Ready', pill: 'bg-[#F4FBF7] text-[#1D955A]', dot: 'bg-[#24B36B]' },
    completed: { label: 'Completed', pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
    cancelled: { label: 'Cancelled', pill: 'bg-red-50 text-red-600', dot: 'bg-red-500' },
};

const FILTER_TABS = [
    { id: 'all', label: 'All' },
    { id: 'pending', label: 'Pending' },
    { id: 'paid', label: 'Paid' },
    { id: 'approved', label: 'Approved' },
    { id: 'ready_for_pickup', label: 'Ready' },
    { id: 'completed', label: 'Completed' },
];

const OrdersPage = () => {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState('all');
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalOrders, setTotalOrders] = useState(0);
    const [dashboardStats, setDashboardStats] = useState(null);
    const [statsLoading, setStatsLoading] = useState(true);

    const fetchOrders = useCallback(async () => {
        setLoading(true);
        try {
            const params = { page, page_size: 10 };
            if (activeFilter !== 'all') {
                params.status_filter = activeFilter;
            }

            const response = searchQuery.trim()
                ? await orderService.searchOrders({ query: searchQuery.trim(), ...params })
                : await orderService.getMyOrders(params);

            setOrders(response.orders || response.items || (Array.isArray(response) ? response : []));
            setTotalPages(response.total_pages || 1);
            setTotalOrders(response.total || 0);
            setError(null);
        } catch (err) {
            console.error('Failed to fetch orders:', err);
            setError('Failed to load orders. Please try again.');
        } finally {
            setLoading(false);
        }
    }, [page, activeFilter, searchQuery]);

    const handleDeletePendingOrder = async (e, orderId) => {
        e.stopPropagation();
        if (!window.confirm('Delete this pending order?')) return;
        try {
            await orderService.deletePendingOrder(orderId);
            fetchOrders();
        } catch (err) {
            console.error('Failed to delete pending order:', err);
        }
    };

    useEffect(() => {
        const timer = setTimeout(
            () => {
                fetchOrders();
            },
            searchQuery.trim() ? 300 : 0,
        );
        return () => clearTimeout(timer);
    }, [fetchOrders, searchQuery]);

    useEffect(() => {
        const fetchDashboardStats = async () => {
            setStatsLoading(true);
            try {
                const data = await orderService.getDashboardStats();
                setDashboardStats(data);
            } catch (err) {
                console.error('Failed to fetch dashboard stats:', err);
            } finally {
                setStatsLoading(false);
            }
        };
        fetchDashboardStats();
    }, []);

    const filteredOrders = orders.filter(
        (order) =>
            order.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            order.order_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            order.distributor_name?.toLowerCase().includes(searchQuery.toLowerCase()),
    );

    const getStatusInfo = (status) =>
        STATUS_MAP[status] || { label: status, pill: 'bg-slate-100 text-slate-600', dot: 'bg-slate-400' };

    const formatNaira = (amount) =>
        `₦${parseFloat(amount || 0).toLocaleString('en-NG', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

    return (
        <div
            className="bg-white min-h-screen text-slate-950 flex flex-col antialiased"
            style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
        >
            <WholesalerNavbar />

            <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Simple Header */}
                <div className="flex items-center justify-between gap-4 mb-6">
                    <div className="flex items-baseline gap-2.5">
                        <h1 className="text-2xl sm:text-[28px] font-normal tracking-[-0.015em] text-slate-950">
                            My Orders
                        </h1>
                        {!loading && (
                            <span className="text-xs font-medium text-slate-400">
                                {totalOrders} {totalOrders === 1 ? 'order' : 'orders'}
                            </span>
                        )}
                    </div>

                    <Link
                        to="/dashboard"
                        className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-[#24B36B] hover:bg-[#1D955A] text-white text-xs font-semibold transition-colors"
                    >
                        <Plus size={15} />
                        <span>New order</span>
                    </Link>
                </div>

                {/* Compact Summary Strip */}
                <div className="grid grid-cols-3 divide-x divide-[#24B36B]/15 rounded-2xl bg-[#F4FBF7]/80 border border-[#24B36B]/15 px-4 py-3.5 mb-6">
                    <div className="pr-3">
                        <div className="text-[11px] font-medium text-slate-500">In progress</div>
                        {statsLoading ? (
                            <div className="h-6 w-10 bg-[#24B36B]/10 rounded mt-1 animate-pulse" />
                        ) : (
                            <div className="text-lg font-semibold text-slate-950 mt-0.5">
                                {dashboardStats?.orders_in_progress ?? 0}
                            </div>
                        )}
                    </div>

                    <div className="px-4">
                        <div className="text-[11px] font-medium text-slate-500">Pending payment</div>
                        {statsLoading ? (
                            <div className="h-6 w-10 bg-[#24B36B]/10 rounded mt-1 animate-pulse" />
                        ) : (
                            <div className="text-lg font-semibold text-slate-950 mt-0.5">
                                {dashboardStats?.action_required_unpaid ?? 0}
                            </div>
                        )}
                    </div>

                    <div className="pl-4">
                        <div className="text-[11px] font-medium text-slate-500">This month</div>
                        {statsLoading ? (
                            <div className="h-6 w-20 bg-[#24B36B]/10 rounded mt-1 animate-pulse" />
                        ) : (
                            <div className="text-lg font-semibold text-slate-950 mt-0.5 truncate">
                                {formatNaira(dashboardStats?.completed_this_month_revenue)}
                            </div>
                        )}
                    </div>
                </div>

                {/* Clean Search + Status Filter Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                    <div className="relative flex-1 max-w-sm">
                        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search order ID or distributor…"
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

                    <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
                        {FILTER_TABS.map((tab) => {
                            const isSelected = activeFilter === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => {
                                        setActiveFilter(tab.id);
                                        setPage(1);
                                    }}
                                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                                        isSelected
                                            ? 'bg-[#F4FBF7] text-[#1D955A] border border-[#24B36B]/30'
                                            : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 border border-transparent'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Error Banner */}
                {error && (
                    <div className="p-4 mb-5 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between text-red-700 text-xs">
                        <span>{error}</span>
                        <button onClick={fetchOrders} className="font-semibold underline cursor-pointer">
                            Retry
                        </button>
                    </div>
                )}

                {/* Clean Orders List */}
                <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
                    {loading ? (
                        <div className="py-20 text-center">
                            <div className="w-7 h-7 border-2 border-[#24B36B]/25 border-t-[#24B36B] rounded-full animate-spin mx-auto mb-3" />
                            <p className="text-xs text-slate-400 font-medium">Loading orders…</p>
                        </div>
                    ) : filteredOrders.length === 0 ? (
                        <div className="py-16 px-4 text-center">
                            <div className="w-11 h-11 bg-[#F4FBF7] text-[#1D955A] rounded-xl border border-[#24B36B]/20 flex items-center justify-center mx-auto mb-3">
                                <Receipt size={20} />
                            </div>
                            <h4 className="text-sm font-semibold text-slate-950 mb-1">No orders found</h4>
                            <p className="text-slate-400 text-xs mb-5 max-w-xs mx-auto">
                                {searchQuery
                                    ? 'No orders match your search.'
                                    : 'You have not placed any orders in this status yet.'}
                            </p>
                            <Link
                                to="/dashboard"
                                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#24B36B] hover:bg-[#1D955A] text-white text-xs font-semibold rounded-xl transition-colors"
                            >
                                Browse catalog
                            </Link>
                        </div>
                    ) : (
                        filteredOrders.map((order) => {
                            const status = getStatusInfo(order.status);
                            const dateStr = order.created_at
                                ? new Date(order.created_at).toLocaleDateString('en-NG', {
                                      day: 'numeric',
                                      month: 'short',
                                      year: 'numeric',
                                  })
                                : null;

                            return (
                                <div
                                    key={order.id}
                                    onClick={() => navigate(`/orders/${order.id}`)}
                                    className="px-4 sm:px-5 py-4 flex items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors cursor-pointer group"
                                >
                                    {/* Left: Order ID + Distributor & Date */}
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2.5 flex-wrap">
                                            <span className="text-sm font-semibold text-slate-950">
                                                #{order.order_number || String(order.id).slice(0, 8)}
                                            </span>
                                            <span
                                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium ${status.pill}`}
                                            >
                                                <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                                                {status.label}
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-400 mt-1 truncate">
                                            {[order.distributor_name || 'Distributor', dateStr].filter(Boolean).join(' · ')}
                                        </p>
                                    </div>

                                    {/* Right: Amount & Action */}
                                    <div className="flex items-center gap-3 shrink-0">
                                        <span className="text-sm font-semibold text-slate-950">
                                            {formatNaira(order.total_amount)}
                                        </span>

                                        {order.status === 'pending' ? (
                                            <div className="flex items-center gap-1.5">
                                                <span className="h-8 px-3 rounded-lg bg-[#24B36B] group-hover:bg-[#1D955A] text-white text-xs font-medium inline-flex items-center transition-colors">
                                                    Pay
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={(e) => handleDeletePendingOrder(e, order.id)}
                                                    className="w-8 h-8 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors cursor-pointer"
                                                    title="Delete pending order"
                                                    aria-label="Delete pending order"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        ) : (
                                            <ChevronRight
                                                size={16}
                                                className="text-slate-300 group-hover:text-[#1D955A] transition-colors"
                                            />
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    )}

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="px-5 py-3 bg-slate-50/50 flex items-center justify-between text-xs text-slate-500">
                            <span>
                                Page <span className="font-medium text-slate-900">{page}</span> of {totalPages}
                            </span>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                    disabled={page === 1}
                                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium disabled:opacity-40 hover:bg-slate-50 transition-colors cursor-pointer"
                                >
                                    Previous
                                </button>
                                <button
                                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                    disabled={page === totalPages}
                                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium disabled:opacity-40 hover:bg-slate-50 transition-colors cursor-pointer"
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

export default OrdersPage;
