import React, { useState } from 'react';
import { Search } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import StatusBadge from '@/components/admin/StatusBadge';
import adminService from '@/services/admin.service';

const CodeReset = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!searchQuery.trim()) return;
        setLoading(true);
        setError('');
        try {
            const res = await adminService.getOrders({ page_size: 100 });
            const list = Array.isArray(res) ? res : res?.orders || res?.items || [];
            const q = searchQuery.trim().toLowerCase();
            const match = list.find(
                (o) =>
                    String(o.id || '').toLowerCase().includes(q) ||
                    String(o.order_number || '').toLowerCase().includes(q) ||
                    String(o.contact_phone_no || o.phone || '').toLowerCase().includes(q),
            );
            if (match) {
                setSelectedOrder(match);
            } else {
                setSelectedOrder(null);
                setError('No matching order found.');
            }
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to look up order.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AdminLayout>
            <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                <h1 className="text-2xl sm:text-[28px] font-normal tracking-[-0.015em] text-slate-950">
                    Order &amp; Code Lookup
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
                            placeholder="Search order ID, order number, or phone…"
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

                {error && (
                    <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">{error}</div>
                )}

                {selectedOrder && (
                    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-3 text-xs">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <span className="text-sm font-semibold text-slate-950">
                                #{selectedOrder.order_number || String(selectedOrder.id).slice(0, 8)}
                            </span>
                            <StatusBadge status={selectedOrder.status || 'pending'} />
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-500">Recipient</span>
                            <span className="font-medium text-slate-950">
                                {selectedOrder.contact_name || selectedOrder.wholesaler_name || '—'}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-500">Phone</span>
                            <span className="font-medium text-slate-950">
                                {selectedOrder.contact_phone_no || selectedOrder.phone || '—'}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-500">Pickup / Verification code</span>
                            <span className="font-mono font-semibold text-[#1D955A]">
                                {selectedOrder.pickup_code || selectedOrder.verification_code || '—'}
                            </span>
                        </div>
                    </div>
                )}
            </main>
        </AdminLayout>
    );
};

export default CodeReset;
