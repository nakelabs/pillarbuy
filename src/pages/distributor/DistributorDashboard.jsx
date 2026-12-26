import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    ResponsiveContainer,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
} from 'recharts';
import { ChevronRight, Download, Plus, RefreshCw, Search, X } from 'lucide-react';
import DistributorNavbar from '@/components/distributor/DistributorNavbar';
import distributorService from '@/services/distributor.service';
import authService from '@/services/auth.service';

const STATUS_MAP = {
    paid: { label: 'Paid', pill: 'bg-[#F4FBF7] text-[#1D955A]', dot: 'bg-[#24B36B]' },
    completed: { label: 'Completed', pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
    delivered: { label: 'Delivered', pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
    pending: { label: 'Pending', pill: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
    new: { label: 'New', pill: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
    processing: { label: 'Processing', pill: 'bg-slate-100 text-slate-700', dot: 'bg-slate-500' },
    approved: { label: 'Approved', pill: 'bg-slate-100 text-slate-700', dot: 'bg-slate-500' },
    ready: { label: 'Ready', pill: 'bg-[#F4FBF7] text-[#1D955A]', dot: 'bg-[#24B36B]' },
    shipped: { label: 'Shipped', pill: 'bg-[#F4FBF7] text-[#1D955A]', dot: 'bg-[#24B36B]' },
    cancelled: { label: 'Cancelled', pill: 'bg-red-50 text-red-600', dot: 'bg-red-500' },
};

const FILTER_TABS = [
    { id: 'all', label: 'All' },
    { id: 'pending', label: 'Pending' },
    { id: 'paid', label: 'Paid' },
    { id: 'processing', label: 'Processing' },
    { id: 'completed', label: 'Completed' },
];

const DistributorDashboard = () => {
    const navigate = useNavigate();
    const user = authService.getCurrentUser();
    const distributorId = user?.id;

    const [orders, setOrders] = useState([]);
    const [products, setProducts] = useState([]);
    const [dashboardStats, setDashboardStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [statsLoading, setStatsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalOrders, setTotalOrders] = useState(0);

    const [activeFilter, setActiveFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState('date-desc');

    const [chartTimeframe, setChartTimeframe] = useState('all');
    const [chartMode, setChartMode] = useState('line');

    const fetchAllData = useCallback(
        async (isManualRefresh = false) => {
            if (isManualRefresh) setRefreshing(true);
            else setLoading(true);
            setError(null);

            try {
                const [ordersRes, statsRes, productsRes] = await Promise.allSettled([
                    distributorService.getNewOrders({ page, page_size: 15 }),
                    distributorService.getDashboardStats(),
                    distributorId ? distributorService.getDistributorProducts(distributorId) : Promise.resolve([]),
                ]);

                if (ordersRes.status === 'fulfilled') {
                    const orderData = ordersRes.value;
                    const orderList = Array.isArray(orderData)
                        ? orderData
                        : orderData.orders || orderData.data || orderData.items || [];
                    setOrders(orderList);
                    setTotalPages(orderData.total_pages || orderData.pages || 1);
                    setTotalOrders(orderData.total || orderData.total_items || orderList.length);
                }

                if (statsRes.status === 'fulfilled') {
                    setDashboardStats(statsRes.value);
                }

                if (productsRes.status === 'fulfilled') {
                    const productData = productsRes.value;
                    const productList = Array.isArray(productData)
                        ? productData
                        : productData.products || productData.data || [];
                    setProducts(productList);
                }
            } catch (err) {
                console.error('Data load error:', err);
                setError(err.response?.data?.detail || 'Failed to load dashboard data.');
            } finally {
                setLoading(false);
                setStatsLoading(false);
                setRefreshing(false);
            }
        },
        [distributorId, page],
    );

    useEffect(() => {
        fetchAllData();
    }, [fetchAllData]);

    const apiRevenue = Number(dashboardStats?.total_revenue ?? 0);
    const apiTotalProducts = dashboardStats?.total_products ?? products.length;
    const apiOrdersByStatus = dashboardStats?.orders_by_status ?? {};
    const apiMonthlyTrend = dashboardStats?.monthly_revenue_trend ?? [];

    const statusCounts = useMemo(() => {
        const counts = {
            all: totalOrders || orders.length,
            paid: apiOrdersByStatus.paid ?? 0,
            pending: apiOrdersByStatus.pending ?? apiOrdersByStatus.new ?? 0,
            processing: apiOrdersByStatus.processing ?? 0,
            completed: (apiOrdersByStatus.completed ?? 0) + (apiOrdersByStatus.delivered ?? 0),
        };

        if (counts.paid === 0 && counts.pending === 0 && orders.length > 0) {
            orders.forEach((o) => {
                const s = (o.status || '').toLowerCase();
                if (s === 'paid') counts.paid++;
                else if (['pending', 'new'].includes(s)) counts.pending++;
                else if (s === 'processing') counts.processing++;
                else if (['completed', 'delivered'].includes(s)) counts.completed++;
            });
        }
        return counts;
    }, [apiOrdersByStatus, orders, totalOrders]);

    const chartData = useMemo(() => {
        const map = new Map();

        if (Array.isArray(apiMonthlyTrend) && apiMonthlyTrend.length > 0) {
            apiMonthlyTrend.forEach((item) => {
                const m = item.month || 'Unknown';
                map.set(m, { month: m, revenue: Number(item.revenue || 0) });
            });
        }

        orders.forEach((order) => {
            const dateStr = order.created_at || order.date || order.order_date;
            if (!dateStr) return;
            const d = new Date(dateStr);
            if (isNaN(d.getTime())) return;
            const monthKey = d.toLocaleString('en-US', { month: 'short' });
            const amount = Number(order.total_amount || order.amount || 0);
            if (map.has(monthKey)) {
                const cur = map.get(monthKey);
                cur.revenue = Math.max(cur.revenue, amount);
            } else {
                map.set(monthKey, { month: monthKey, revenue: amount });
            }
        });

        if (map.size === 0) {
            ['Jan', 'Feb', 'Mar'].forEach((m) => map.set(m, { month: m, revenue: 0 }));
        }

        const list = Array.from(map.values());
        if (chartTimeframe === '3m') return list.slice(-3);
        if (chartTimeframe === '6m') return list.slice(-6);
        return list;
    }, [apiMonthlyTrend, orders, chartTimeframe]);

    const filteredOrders = useMemo(() => {
        return orders
            .filter((order) => {
                const status = (order.status || '').toLowerCase();
                const paymentStatus = (order.payment_status || '').toLowerCase();

                let matchesStatus = true;
                if (activeFilter === 'paid') matchesStatus = status === 'paid' || paymentStatus === 'paid';
                else if (activeFilter === 'pending') matchesStatus = status === 'pending' || status === 'new';
                else if (activeFilter === 'processing') matchesStatus = status === 'processing';
                else if (activeFilter === 'completed') matchesStatus = status === 'completed' || status === 'delivered';

                const idStr = String(order.id || order.order_id || '');
                const nameStr = String(order.wholesaler_name || order.wholesaler || order.customer_name || '');
                const q = searchQuery.trim().toLowerCase();
                const matchesSearch = !q || idStr.toLowerCase().includes(q) || nameStr.toLowerCase().includes(q);

                return matchesStatus && matchesSearch;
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

    const handleExport = () => {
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
        link.setAttribute('download', `orders_${new Date().toISOString().slice(0, 10)}.csv`);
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
                    <h1 className="text-2xl sm:text-[28px] font-normal tracking-[-0.015em] text-slate-950">
                        Overview
                    </h1>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => fetchAllData(true)}
                            disabled={refreshing}
                            className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-white border border-slate-200 text-slate-600 hover:text-slate-950 rounded-xl text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
                        >
                            <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
                            <span>Refresh</span>
                        </button>
                        <button
                            onClick={handleExport}
                            className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-white border border-slate-200 text-slate-600 hover:text-slate-950 rounded-xl text-xs font-medium transition-colors cursor-pointer"
                        >
                            <Download size={13} />
                            <span>Export</span>
                        </button>
                        <Link
                            to="/inventory"
                            className="inline-flex items-center gap-1.5 h-9 px-4 bg-[#24B36B] hover:bg-[#1D955A] text-white rounded-xl text-xs font-semibold transition-colors"
                        >
                            <Plus size={14} />
                            <span>Inventory</span>
                        </Link>
                    </div>
                </div>

                {error && (
                    <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl flex items-center justify-between text-xs">
                        <span>{error}</span>
                        <button onClick={() => fetchAllData()} className="font-semibold underline cursor-pointer">
                            Retry
                        </button>
                    </div>
                )}

                {/* Compact 4-Column Summary Strip */}
                <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#24B36B]/15 rounded-2xl bg-[#F4FBF7]/80 border border-[#24B36B]/15">
                    <div className="p-4 sm:p-5">
                        <p className="text-[11px] font-medium text-slate-500">Total revenue</p>
                        <p className="text-xl font-semibold text-slate-950 mt-1 tabular-nums">
                            {statsLoading ? '…' : `₦${apiRevenue.toLocaleString('en-NG')}`}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setActiveFilter('pending')}
                        className="p-4 sm:p-5 text-left hover:bg-[#F4FBF7] transition-colors cursor-pointer"
                    >
                        <p className="text-[11px] font-medium text-slate-500">Pending orders</p>
                        <p className="text-xl font-semibold text-slate-950 mt-1 tabular-nums">
                            {statsLoading ? '…' : statusCounts.pending}
                        </p>
                    </button>
                    <Link to="/inventory" className="p-4 sm:p-5 hover:bg-[#F4FBF7] transition-colors block">
                        <p className="text-[11px] font-medium text-slate-500">Products</p>
                        <p className="text-xl font-semibold text-slate-950 mt-1 tabular-nums">
                            {statsLoading ? '…' : apiTotalProducts}
                        </p>
                    </Link>
                    <button
                        type="button"
                        onClick={() => setActiveFilter('completed')}
                        className="p-4 sm:p-5 text-left hover:bg-[#F4FBF7] transition-colors cursor-pointer"
                    >
                        <p className="text-[11px] font-medium text-slate-500">Completed</p>
                        <p className="text-xl font-semibold text-slate-950 mt-1 tabular-nums">
                            {statsLoading ? '…' : statusCounts.completed}
                        </p>
                    </button>
                </div>

                {/* Clean Revenue Trend Chart */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                        <h2 className="text-sm font-semibold text-slate-950">Revenue trend</h2>
                        <div className="flex items-center gap-2 text-xs">
                            <div className="flex bg-slate-50 border border-slate-200 rounded-xl p-0.5">
                                {['line', 'bar'].map((m) => (
                                    <button
                                        key={m}
                                        onClick={() => setChartMode(m)}
                                        className={`px-2.5 py-1 rounded-lg capitalize font-medium cursor-pointer ${
                                            chartMode === m ? 'bg-white text-slate-950 shadow-2xs' : 'text-slate-500'
                                        }`}
                                    >
                                        {m}
                                    </button>
                                ))}
                            </div>
                            <div className="flex bg-slate-50 border border-slate-200 rounded-xl p-0.5 uppercase">
                                {['3m', '6m', 'all'].map((t) => (
                                    <button
                                        key={t}
                                        onClick={() => setChartTimeframe(t)}
                                        className={`px-2.5 py-1 rounded-lg font-medium cursor-pointer ${
                                            chartTimeframe === t ? 'bg-white text-slate-950 shadow-2xs' : 'text-slate-500'
                                        }`}
                                    >
                                        {t}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="h-56 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            {chartMode === 'line' ? (
                                <LineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                                    <CartesianGrid stroke="#f1f5f9" vertical={false} />
                                    <XAxis
                                        dataKey="month"
                                        tick={{ fontSize: 11, fill: '#94a3b8' }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <YAxis
                                        tickFormatter={(v) => `₦${Number(v).toLocaleString('en-NG', { notation: 'compact' })}`}
                                        tick={{ fontSize: 11, fill: '#94a3b8' }}
                                        axisLine={false}
                                        tickLine={false}
                                        width={56}
                                    />
                                    <Tooltip
                                        content={({ active, payload }) => {
                                            if (!active || !payload?.length) return null;
                                            const d = payload[0].payload;
                                            return (
                                                <div className="bg-slate-950 text-white px-3 py-2 rounded-xl text-xs">
                                                    <p className="font-medium text-white/70">{d.month}</p>
                                                    <p className="font-semibold mt-0.5">₦{Number(d.revenue).toLocaleString('en-NG')}</p>
                                                </div>
                                            );
                                        }}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="revenue"
                                        stroke="#24B36B"
                                        strokeWidth={2.5}
                                        dot={{ r: 3.5, fill: '#24B36B' }}
                                        activeDot={{ r: 5.5, fill: '#1D955A' }}
                                    />
                                </LineChart>
                            ) : (
                                <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                                    <CartesianGrid stroke="#f1f5f9" vertical={false} />
                                    <XAxis
                                        dataKey="month"
                                        tick={{ fontSize: 11, fill: '#94a3b8' }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <YAxis
                                        tickFormatter={(v) => `₦${Number(v).toLocaleString('en-NG', { notation: 'compact' })}`}
                                        tick={{ fontSize: 11, fill: '#94a3b8' }}
                                        axisLine={false}
                                        tickLine={false}
                                        width={56}
                                    />
                                    <Tooltip
                                        content={({ active, payload }) => {
                                            if (!active || !payload?.length) return null;
                                            const d = payload[0].payload;
                                            return (
                                                <div className="bg-slate-950 text-white px-3 py-2 rounded-xl text-xs">
                                                    <p className="font-medium text-white/70">{d.month}</p>
                                                    <p className="font-semibold mt-0.5">₦{Number(d.revenue).toLocaleString('en-NG')}</p>
                                                </div>
                                            );
                                        }}
                                    />
                                    <Bar dataKey="revenue" fill="#24B36B" maxBarSize={40} radius={[6, 6, 0, 0]} />
                                </BarChart>
                            )}
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Recent Orders */}
                <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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

                        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
                            {FILTER_TABS.map((tab) => {
                                const active = activeFilter === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveFilter(tab.id)}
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

                    <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
                        {loading ? (
                            <div className="py-16 text-center">
                                <div className="w-7 h-7 border-2 border-[#24B36B]/25 border-t-[#24B36B] rounded-full animate-spin mx-auto mb-3" />
                                <p className="text-xs text-slate-400">Loading orders…</p>
                            </div>
                        ) : filteredOrders.length === 0 ? (
                            <div className="py-14 text-center text-xs text-slate-400">No orders found.</div>
                        ) : (
                            filteredOrders.map((order) => {
                                const rawId = order.id || order.order_id;
                                const status = getStatusInfo(order.status);
                                const wholesaler =
                                    order.wholesaler_name || order.wholesaler || order.customer_name || 'Wholesaler';
                                const dateStr = order.created_at || order.date;
                                const formattedDate = dateStr
                                    ? new Date(dateStr).toLocaleDateString('en-NG', {
                                          day: 'numeric',
                                          month: 'short',
                                          year: 'numeric',
                                      })
                                    : null;

                                return (
                                    <div
                                        key={rawId}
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
                </div>
            </main>
        </div>
    );
};

export default DistributorDashboard;
