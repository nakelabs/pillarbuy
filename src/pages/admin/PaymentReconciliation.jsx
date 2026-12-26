import React, { useState, useEffect, useCallback } from 'react';
import { Check, RefreshCw, ShieldAlert } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import StatusBadge from '@/components/admin/StatusBadge';
import adminService from '@/services/admin.service';

const PaymentReconciliation = () => {
    const [orders, setOrders] = useState([]);
    const [selected, setSelected] = useState(null);
    const [loading, setLoading] = useState(true);
    const [busyId, setBusyId] = useState(null);
    const [notice, setNotice] = useState('');

    const fetchOrders = useCallback(async () => {
        setLoading(true);
        try {
            const res = await adminService.getOrders({ page_size: 100 });
            const list = Array.isArray(res) ? res : res?.orders || res?.items || [];
            setOrders(list);
            if (list.length > 0 && !selected) {
                setSelected(list[0]);
            }
        } catch (err) {
            console.error('Failed to load reconciliation orders:', err);
        } finally {
            setLoading(false);
        }
    }, [selected]);

    useEffect(() => {
        fetchOrders();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleMarkPaid = async (order) => {
        try {
            setBusyId(order.id);
            await adminService.overrideOrderStatus(order.id, 'paid', 'Payment verified by admin reconciliation');
            setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: 'paid' } : o)));
            setSelected((prev) => (prev?.id === order.id ? { ...prev, status: 'paid' } : prev));
            setNotice('Order marked as paid.');
            setTimeout(() => setNotice(''), 3000);
        } catch (err) {
            console.error('Failed to verify payment:', err);
        } finally {
            setBusyId(null);
        }
    };

    const handleFlagCancel = async (order) => {
        try {
            setBusyId(order.id);
            await adminService.overrideOrderStatus(order.id, 'cancelled', 'Flagged during payment reconciliation');
            setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: 'cancelled' } : o)));
            setSelected((prev) => (prev?.id === order.id ? { ...prev, status: 'cancelled' } : prev));
            setNotice('Order flagged & cancelled.');
            setTimeout(() => setNotice(''), 3000);
        } catch (err) {
            console.error('Failed to flag payment:', err);
        } finally {
            setBusyId(null);
        }
    };

    const pendingCount = orders.filter((o) => o.status === 'pending').length;
    const paidCount = orders.filter((o) => ['paid', 'approved', 'completed'].includes(o.status)).length;

    return (
        <AdminLayout>
            <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                <div className="flex items-center justify-between gap-4">
                    <h1 className="text-2xl sm:text-[28px] font-normal tracking-[-0.015em] text-slate-950">
                        Payment Reconciliation
                    </h1>
                    <button
                        onClick={fetchOrders}
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:text-slate-950 cursor-pointer"
                    >
                        <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                        <span>Refresh</span>
                    </button>
                </div>

                {notice && (
                    <div className="p-3.5 rounded-xl bg-[#F4FBF7] border border-[#24B36B]/25 text-xs text-[#1D955A]">
                        {notice}
                    </div>
                )}

                <div className="grid grid-cols-3 divide-x divide-[#24B36B]/15 rounded-2xl bg-[#F4FBF7]/80 border border-[#24B36B]/15">
                    <div className="p-4 sm:p-5">
                        <p className="text-[11px] font-medium text-slate-500">Total orders</p>
                        <p className="text-xl font-semibold text-slate-950 mt-1 tabular-nums">{orders.length}</p>
                    </div>
                    <div className="p-4 sm:p-5">
                        <p className="text-[11px] font-medium text-slate-500">Pending payment</p>
                        <p className="text-xl font-semibold text-amber-600 mt-1 tabular-nums">{pendingCount}</p>
                    </div>
                    <div className="p-4 sm:p-5">
                        <p className="text-[11px] font-medium text-slate-500">Verified / Paid</p>
                        <p className="text-xl font-semibold text-[#1D955A] mt-1 tabular-nums">{paidCount}</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden max-h-[560px] overflow-y-auto">
                        {loading ? (
                            <div className="py-16 text-center text-xs text-slate-400">Loading payments…</div>
                        ) : orders.length === 0 ? (
                            <div className="py-16 text-center text-xs text-slate-400">No orders to reconcile.</div>
                        ) : (
                            orders.map((order) => {
                                const isSel = selected?.id === order.id;
                                return (
                                    <div
                                        key={order.id}
                                        onClick={() => setSelected(order)}
                                        className={`px-5 py-4 flex items-center justify-between gap-4 cursor-pointer transition-colors ${
                                            isSel ? 'bg-[#F4FBF7]/80' : 'hover:bg-slate-50/60'
                                        }`}
                                    >
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2.5">
                                                <span className="text-sm font-semibold text-slate-950">
                                                    #{order.order_number || String(order.id).slice(0, 8)}
                                                </span>
                                                <StatusBadge status={order.status || 'pending'} />
                                            </div>
                                            <p className="text-xs text-slate-400 mt-1 truncate">
                                                {order.wholesaler_name || order.contact_name || 'Wholesaler'}
                                            </p>
                                        </div>
                                        <span className="text-sm font-semibold text-slate-950 tabular-nums shrink-0">
                                            ₦{Number(order.total_amount || order.total || 0).toLocaleString('en-NG')}
                                        </span>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6">
                        {selected ? (
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-sm font-semibold text-slate-950">
                                        #{selected.order_number || String(selected.id).slice(0, 8)}
                                    </h2>
                                    <StatusBadge status={selected.status || 'pending'} />
                                </div>

                                <dl className="space-y-2.5 text-xs border-y border-slate-100 py-4">
                                    <div className="flex justify-between">
                                        <dt className="text-slate-500">Wholesaler</dt>
                                        <dd className="font-medium text-slate-950">
                                            {selected.wholesaler_name || selected.contact_name || '—'}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between">
                                        <dt className="text-slate-500">Amount</dt>
                                        <dd className="font-semibold text-slate-950">
                                            ₦{Number(selected.total_amount || selected.total || 0).toLocaleString('en-NG')}
                                        </dd>
                                    </div>
                                    <div className="flex justify-between">
                                        <dt className="text-slate-500">Created</dt>
                                        <dd className="text-slate-700">
                                            {selected.created_at
                                                ? new Date(selected.created_at).toLocaleString('en-NG', { dateStyle: 'medium' })
                                                : '—'}
                                        </dd>
                                    </div>
                                </dl>

                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        disabled={busyId === selected.id || selected.status === 'cancelled'}
                                        onClick={() => handleFlagCancel(selected)}
                                        className="flex-1 h-9 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                                    >
                                        <ShieldAlert size={13} />
                                        <span>Flag</span>
                                    </button>
                                    <button
                                        type="button"
                                        disabled={busyId === selected.id || selected.status === 'paid'}
                                        onClick={() => handleMarkPaid(selected)}
                                        className="flex-1 h-9 rounded-xl bg-[#24B36B] hover:bg-[#1D955A] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                                    >
                                        <Check size={13} />
                                        <span>Mark paid</span>
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <p className="text-xs text-slate-400 text-center py-10">Select an order to inspect.</p>
                        )}
                    </div>
                </div>
            </main>
        </AdminLayout>
    );
};

export default PaymentReconciliation;
