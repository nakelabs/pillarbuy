import React, { useState, useEffect, useCallback } from 'react';
import { ChevronRight, RefreshCw, X } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import StatusBadge from '@/components/admin/StatusBadge';
import adminService from '@/services/admin.service';

const FILTERS = ['all', 'pending', 'paid', 'approved', 'completed', 'cancelled'];

const LiveOrderTicker = () => {
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);

    const fetchOrders = useCallback(async () => {
        setLoading(true);
        try {
            const params = { page_size: 50 };
            if (statusFilter !== 'all') params.status_filter = statusFilter;
            const res = await adminService.getOrders(params);
            const list = Array.isArray(res) ? res : res?.orders || res?.items || [];
            setOrders(
                list.map((o) => ({
                    id: o.id,
                    orderNumber: o.order_number || String(o.id).slice(0, 8),
                    wholesaler: o.wholesaler_name || o.contact_name || 'Wholesaler',
                    distributor: o.distributor_name || 'Distributor',
                    amount: Number(o.total_amount || o.total || 0),
                    status: o.status || 'pending',
                    itemsCount: o.items?.length ?? 0,
                    createdAt: o.created_at
                        ? new Date(o.created_at).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })
                        : '—',
                })),
            );
        } catch (err) {
            console.error('Failed to load admin orders:', err);
        } finally {
            setLoading(false);
        }
    }, [statusFilter]);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    const handleQuickOverride = async (newStatus) => {
        if (!selectedOrder) return;
        try {
            setUpdating(true);
            await adminService.overrideOrderStatus(selectedOrder.id, newStatus, `Admin updated to ${newStatus}`);
            setSelectedOrder((prev) => ({ ...prev, status: newStatus }));
            setOrders((prev) => prev.map((o) => (o.id === selectedOrder.id ? { ...o, status: newStatus } : o)));
        } catch (err) {
            console.error('Override failed:', err);
        } finally {
            setUpdating(false);
        }
    };

    const filtered = statusFilter === 'all' ? orders : orders.filter((o) => o.status === statusFilter);

    return (
        <AdminLayout>
            <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                <div className="flex items-center justify-between gap-4">
                    <div className="flex items-baseline gap-2.5">
                        <h1 className="text-2xl sm:text-[28px] font-normal tracking-[-0.015em] text-slate-950">
                            Orders
                        </h1>
                        {!loading && (
                            <span className="text-xs font-medium text-slate-400">{filtered.length} orders</span>
                        )}
                    </div>
                    <button
                        onClick={fetchOrders}
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:text-slate-950 cursor-pointer"
                    >
                        <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                        <span>Refresh</span>
                    </button>
                </div>

                {/* Filter Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                    {FILTERS.map((s) => (
                        <button
                            key={s}
                            onClick={() => setStatusFilter(s)}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-medium capitalize transition-colors cursor-pointer ${
                                statusFilter === s
                                    ? 'bg-[#F4FBF7] text-[#1D955A] border border-[#24B36B]/30'
                                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 border border-transparent'
                            }`}
                        >
                            {s}
                        </button>
                    ))}
                </div>

                {/* Orders List */}
                <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
                    {loading ? (
                        <div className="py-16 text-center text-xs text-slate-400">Loading orders…</div>
                    ) : filtered.length === 0 ? (
                        <div className="py-14 text-center text-xs text-slate-400">No orders found.</div>
                    ) : (
                        filtered.map((order) => (
                            <div
                                key={order.id}
                                onClick={() => setSelectedOrder(order)}
                                className="px-5 py-4 flex items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors cursor-pointer group"
                            >
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2.5 flex-wrap">
                                        <span className="text-sm font-semibold text-slate-950">#{order.orderNumber}</span>
                                        <StatusBadge status={order.status} />
                                    </div>
                                    <p className="text-xs text-slate-400 mt-1 truncate">
                                        {[order.wholesaler, order.distributor, order.createdAt].join(' · ')}
                                    </p>
                                </div>

                                <div className="flex items-center gap-3 shrink-0">
                                    <span className="text-sm font-semibold text-slate-950 tabular-nums">
                                        ₦{order.amount.toLocaleString('en-NG')}
                                    </span>
                                    <ChevronRight size={16} className="text-slate-300 group-hover:text-[#1D955A]" />
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </main>

            {selectedOrder && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/35 backdrop-blur-2xs"
                    onClick={() => setSelectedOrder(null)}
                >
                    <div
                        className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-xl space-y-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-950">Order #{selectedOrder.orderNumber}</h3>
                            <button
                                onClick={() => setSelectedOrder(null)}
                                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-50 flex items-center justify-center cursor-pointer"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <dl className="space-y-2.5 text-xs border-y border-slate-100 py-4">
                            <div className="flex justify-between">
                                <dt className="text-slate-500">Wholesaler</dt>
                                <dd className="font-medium text-slate-950">{selectedOrder.wholesaler}</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-slate-500">Distributor</dt>
                                <dd className="font-medium text-slate-950">{selectedOrder.distributor}</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-slate-500">Amount</dt>
                                <dd className="font-semibold text-slate-950">
                                    ₦{selectedOrder.amount.toLocaleString('en-NG')}
                                </dd>
                            </div>
                            <div className="flex justify-between items-center">
                                <dt className="text-slate-500">Status</dt>
                                <dd>
                                    <StatusBadge status={selectedOrder.status} />
                                </dd>
                            </div>
                        </dl>

                        <div>
                            <p className="text-[11px] font-medium text-slate-400 mb-2">Override status</p>
                            <div className="flex flex-wrap gap-1.5">
                                {['pending', 'paid', 'approved', 'completed', 'cancelled'].map((st) => (
                                    <button
                                        key={st}
                                        type="button"
                                        disabled={updating || selectedOrder.status === st}
                                        onClick={() => handleQuickOverride(st)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize border transition-colors cursor-pointer disabled:opacity-45 ${
                                            selectedOrder.status === st
                                                ? 'bg-[#24B36B] text-white border-[#24B36B]'
                                                : 'bg-white border-slate-200 text-slate-600 hover:border-[#24B36B]/40'
                                        }`}
                                    >
                                        {st}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
};

export default LiveOrderTicker;
