import React, { useState } from 'react';
import { Search } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import StatusBadge from '@/components/admin/StatusBadge';
import adminService from '@/services/admin.service';

const STATUSES = ['pending', 'paid', 'approved', 'completed', 'cancelled'];

const ManualOverride = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [newStatus, setNewStatus] = useState('');
    const [reason, setReason] = useState('');
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [feedback, setFeedback] = useState({ type: '', text: '' });

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!searchQuery.trim()) return;
        setLoading(true);
        setFeedback({ type: '', text: '' });
        try {
            const res = await adminService.getOrders({ page_size: 100 });
            const list = Array.isArray(res) ? res : res?.orders || res?.items || [];
            const q = searchQuery.trim().toLowerCase();
            const match = list.find(
                (o) =>
                    String(o.id || '').toLowerCase() === q ||
                    String(o.order_number || '').toLowerCase() === q ||
                    String(o.id || '').toLowerCase().includes(q) ||
                    String(o.order_number || '').toLowerCase().includes(q),
            );
            if (match) {
                setSelectedOrder({
                    id: match.id,
                    orderNumber: match.order_number || String(match.id).slice(0, 8),
                    wholesaler: match.wholesaler_name || match.contact_name || 'Wholesaler',
                    distributor: match.distributor_name || 'Distributor',
                    amount: Number(match.total_amount || match.total || 0),
                    currentStatus: match.status || 'pending',
                });
            } else {
                setSelectedOrder(null);
                setFeedback({ type: 'error', text: 'No matching order found.' });
            }
        } catch (err) {
            setFeedback({ type: 'error', text: err.response?.data?.detail || 'Failed to search orders.' });
        } finally {
            setLoading(false);
        }
    };

    const handleOverride = async (e) => {
        e.preventDefault();
        if (!selectedOrder || !newStatus || !reason.trim()) {
            setFeedback({ type: 'error', text: 'Select a new status and enter a reason.' });
            return;
        }
        try {
            setSaving(true);
            await adminService.overrideOrderStatus(selectedOrder.id, newStatus, reason.trim());
            setSelectedOrder((prev) => ({ ...prev, currentStatus: newStatus }));
            setFeedback({ type: 'success', text: `Order updated to ${newStatus}.` });
            setNewStatus('');
            setReason('');
        } catch (err) {
            setFeedback({ type: 'error', text: err.response?.data?.detail || 'Failed to override status.' });
        } finally {
            setSaving(false);
        }
    };

    return (
        <AdminLayout>
            <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                <h1 className="text-2xl sm:text-[28px] font-normal tracking-[-0.015em] text-slate-950">
                    Manual Override
                </h1>

                <form
                    onSubmit={handleSearch}
                    className="bg-[#F4FBF7]/70 rounded-2xl border border-[#24B36B]/20 p-4 flex gap-2.5"
                >
                    <div className="relative flex-1">
                        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Enter order ID or order number…"
                            className="w-full h-10 pl-9 pr-3.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-950 placeholder:text-slate-400 focus:border-[#24B36B] outline-none"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="h-10 px-5 rounded-xl bg-[#24B36B] hover:bg-[#1D955A] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                    >
                        {loading ? 'Searching…' : 'Search'}
                    </button>
                </form>

                {feedback.text && (
                    <div
                        className={`p-3.5 rounded-xl border text-xs ${
                            feedback.type === 'success'
                                ? 'bg-[#F4FBF7] border-[#24B36B]/25 text-[#1D955A]'
                                : 'bg-red-50 border-red-200 text-red-700'
                        }`}
                    >
                        {feedback.text}
                    </div>
                )}

                {selectedOrder && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3 text-xs">
                            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                                <span className="text-sm font-semibold text-slate-950">
                                    #{selectedOrder.orderNumber}
                                </span>
                                <StatusBadge status={selectedOrder.currentStatus} />
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">Wholesaler</span>
                                <span className="font-medium text-slate-950">{selectedOrder.wholesaler}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">Distributor</span>
                                <span className="font-medium text-slate-950">{selectedOrder.distributor}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">Amount</span>
                                <span className="font-semibold text-slate-950">
                                    ₦{selectedOrder.amount.toLocaleString('en-NG')}
                                </span>
                            </div>
                        </div>

                        <form
                            onSubmit={handleOverride}
                            className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4"
                        >
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1.5">New status</label>
                                <select
                                    value={newStatus}
                                    onChange={(e) => setNewStatus(e.target.value)}
                                    className="w-full h-10 px-3 bg-slate-50/70 border border-slate-200 rounded-xl text-xs text-slate-950 focus:bg-white focus:border-[#24B36B] outline-none"
                                >
                                    <option value="">Select status</option>
                                    {STATUSES.map((s) => (
                                        <option key={s} value={s}>
                                            {s}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1.5">Reason</label>
                                <input
                                    type="text"
                                    value={reason}
                                    onChange={(e) => setReason(e.target.value)}
                                    placeholder="Audit reason for status change"
                                    className="w-full h-10 px-3.5 bg-slate-50/70 border border-slate-200 rounded-xl text-xs text-slate-950 focus:bg-white focus:border-[#24B36B] outline-none"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={saving}
                                className="w-full h-10 rounded-xl bg-[#24B36B] hover:bg-[#1D955A] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                            >
                                {saving ? 'Updating…' : 'Apply override'}
                            </button>
                        </form>
                    </div>
                )}
            </main>
        </AdminLayout>
    );
};

export default ManualOverride;
