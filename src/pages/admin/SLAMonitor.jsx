import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Clock, RefreshCw } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import StatusBadge from '@/components/admin/StatusBadge';
import adminService from '@/services/admin.service';

const SLAMonitor = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchOrders = useCallback(async () => {
        setLoading(true);
        try {
            const res = await adminService.getOrders({ page_size: 100 });
            const list = Array.isArray(res) ? res : res?.orders || res?.items || [];
            setOrders(list);
        } catch (err) {
            console.error('Failed to load SLA monitor:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    const openOrders = orders.filter((o) => ['pending', 'paid', 'approved'].includes((o.status || '').toLowerCase()));
    const completedCount = orders.filter((o) => o.status === 'completed').length;
    const complianceRate = orders.length > 0 ? Math.round((completedCount / orders.length) * 100) : 100;

    return (
        <AdminLayout>
            <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                <div className="flex items-center justify-between gap-4">
                    <h1 className="text-2xl sm:text-[28px] font-normal tracking-[-0.015em] text-slate-950">
                        SLA Monitor
                    </h1>
                    <button
                        onClick={fetchOrders}
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:text-slate-950 cursor-pointer"
                    >
                        <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                        <span>Refresh</span>
                    </button>
                </div>

                <div className="grid grid-cols-3 divide-x divide-[#24B36B]/15 rounded-2xl bg-[#F4FBF7]/80 border border-[#24B36B]/15">
                    <div className="p-4 sm:p-5">
                        <p className="text-[11px] font-medium text-slate-500">Completion rate</p>
                        <p className="text-xl font-semibold text-[#1D955A] mt-1 tabular-nums">{complianceRate}%</p>
                    </div>
                    <div className="p-4 sm:p-5">
                        <p className="text-[11px] font-medium text-slate-500">Open fulfillment</p>
                        <p className="text-xl font-semibold text-amber-600 mt-1 tabular-nums">{openOrders.length}</p>
                    </div>
                    <div className="p-4 sm:p-5">
                        <p className="text-[11px] font-medium text-slate-500">Completed</p>
                        <p className="text-xl font-semibold text-slate-950 mt-1 tabular-nums">{completedCount}</p>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
                    {loading ? (
                        <div className="py-16 text-center text-xs text-slate-400">Loading active orders…</div>
                    ) : openOrders.length === 0 ? (
                        <div className="py-16 text-center text-xs text-slate-400">
                            All orders are fulfilled. No open SLA items.
                        </div>
                    ) : (
                        openOrders.map((order) => (
                            <div
                                key={order.id}
                                className="px-5 py-4 flex items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
                            >
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2.5 flex-wrap">
                                        <span className="text-sm font-semibold text-slate-950">
                                            #{order.order_number || String(order.id).slice(0, 8)}
                                        </span>
                                        <StatusBadge status={order.status} />
                                    </div>
                                    <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
                                        <Clock size={12} />
                                        <span>
                                            {[
                                                order.wholesaler_name || order.contact_name || 'Wholesaler',
                                                order.created_at
                                                    ? new Date(order.created_at).toLocaleString('en-NG', { dateStyle: 'medium' })
                                                    : null,
                                            ]
                                                .filter(Boolean)
                                                .join(' · ')}
                                        </span>
                                    </p>
                                </div>

                                <div className="flex items-center gap-3 shrink-0">
                                    <span className="text-sm font-semibold text-slate-950 tabular-nums">
                                        ₦{Number(order.total_amount || order.total || 0).toLocaleString('en-NG')}
                                    </span>
                                    <Link
                                        to="/admin/override"
                                        className="h-8 px-3 rounded-lg bg-[#F4FBF7] hover:bg-[#24B36B] text-[#1D955A] hover:text-white border border-[#24B36B]/25 text-xs font-medium inline-flex items-center transition-colors"
                                    >
                                        Manage
                                    </Link>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </main>
        </AdminLayout>
    );
};

export default SLAMonitor;
