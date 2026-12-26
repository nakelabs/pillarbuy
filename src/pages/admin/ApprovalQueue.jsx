import React, { useState, useEffect, useCallback } from 'react';
import { Check, RefreshCw, ShieldAlert } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import adminService from '@/services/admin.service';

const TABS = [
    { id: 'all', label: 'All' },
    { id: 'wholesaler', label: 'Wholesalers' },
    { id: 'distributor', label: 'Distributors' },
];

const ApprovalQueue = () => {
    const [tab, setTab] = useState('all');
    const [pendingApprovals, setPendingApprovals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busyId, setBusyId] = useState(null);
    const [error, setError] = useState('');

    const fetchQueue = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const res = await adminService.getUsers({ page_size: 100 });
            const list = Array.isArray(res) ? res : res?.users || res?.items || [];
            const unverified = list.filter((u) => {
                const verified = u.is_verified ?? u.wholesaler_profile?.is_verified ?? u.distributor_profile?.is_verified;
                return !verified && u.is_active !== false;
            });
            setPendingApprovals(
                unverified.map((u) => {
                    const prof = u.wholesaler_profile || u.distributor_profile || {};
                    return {
                        id: u.id,
                        name: prof.business_name || u.full_name || u.email,
                        owner: prof.owner_full_name || u.full_name || '—',
                        type: u.role === 'distributor' || u.distributor_profile ? 'distributor' : 'wholesaler',
                        submittedDate: u.created_at
                            ? new Date(u.created_at).toLocaleDateString('en-NG', { dateStyle: 'medium' })
                            : '—',
                        email: u.email || '—',
                        phone: u.phone || prof.business_phone || '—',
                        cac: prof.cac_registration_number || '—',
                        tin: prof.tin || '—',
                        bankName: prof.bank_name || '—',
                        accountNumber: prof.account_number || '—',
                    };
                }),
            );
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to load approval queue.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchQueue();
    }, [fetchQueue]);

    const filtered = tab === 'all' ? pendingApprovals : pendingApprovals.filter((a) => a.type === tab);

    const handleApprove = async (id) => {
        try {
            setBusyId(id);
            await adminService.verifyUser(id);
            setPendingApprovals((prev) => prev.filter((a) => a.id !== id));
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to verify user.');
        } finally {
            setBusyId(null);
        }
    };

    const handleReject = async (id) => {
        try {
            setBusyId(id);
            await adminService.blockUser(id);
            setPendingApprovals((prev) => prev.filter((a) => a.id !== id));
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to block user.');
        } finally {
            setBusyId(null);
        }
    };

    return (
        <AdminLayout>
            <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                <div className="flex items-center justify-between gap-4">
                    <div className="flex items-baseline gap-2.5">
                        <h1 className="text-2xl sm:text-[28px] font-normal tracking-[-0.015em] text-slate-950">
                            Approval Queue
                        </h1>
                        {!loading && (
                            <span className="text-xs font-medium text-slate-400">
                                {pendingApprovals.length} pending
                            </span>
                        )}
                    </div>
                    <button
                        onClick={fetchQueue}
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:text-slate-950 cursor-pointer"
                    >
                        <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                        <span>Refresh</span>
                    </button>
                </div>

                {error && (
                    <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">{error}</div>
                )}

                <div className="flex items-center gap-1.5">
                    {TABS.map((t) => {
                        const active = tab === t.id;
                        return (
                            <button
                                key={t.id}
                                onClick={() => setTab(t.id)}
                                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                                    active
                                        ? 'bg-[#F4FBF7] text-[#1D955A] border border-[#24B36B]/30'
                                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 border border-transparent'
                                }`}
                            >
                                {t.label}
                            </button>
                        );
                    })}
                </div>

                {loading ? (
                    <div className="py-16 text-center">
                        <div className="w-7 h-7 border-2 border-[#24B36B]/25 border-t-[#24B36B] rounded-full animate-spin mx-auto mb-3" />
                        <p className="text-xs text-slate-400">Loading queue…</p>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="py-16 text-center rounded-2xl border border-slate-200/80 text-xs text-slate-400">
                        No pending registrations in this queue.
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filtered.map((item) => (
                            <div key={item.id} className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                                    <div>
                                        <div className="flex items-center gap-2.5">
                                            <h3 className="text-base font-semibold text-slate-950">{item.name}</h3>
                                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#F4FBF7] text-[#1D955A] capitalize">
                                                {item.type}
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-400 mt-0.5">Submitted {item.submittedDate}</p>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            disabled={busyId === item.id}
                                            onClick={() => handleReject(item.id)}
                                            className="h-9 px-3.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                                        >
                                            <ShieldAlert size={13} />
                                            <span>Block</span>
                                        </button>
                                        <button
                                            type="button"
                                            disabled={busyId === item.id}
                                            onClick={() => handleApprove(item.id)}
                                            className="h-9 px-4 rounded-xl bg-[#24B36B] hover:bg-[#1D955A] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                                        >
                                            <Check size={13} />
                                            <span>Approve</span>
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100 text-xs">
                                    <div>
                                        <p className="text-[11px] text-slate-400 mb-1">Contact</p>
                                        <p className="font-medium text-slate-900">{item.owner}</p>
                                        <p className="text-slate-500">{item.email}</p>
                                        <p className="text-slate-500">{item.phone}</p>
                                    </div>
                                    <div>
                                        <p className="text-[11px] text-slate-400 mb-1">Registration</p>
                                        <p className="text-slate-600">
                                            CAC: <span className="font-mono text-slate-900">{item.cac}</span>
                                        </p>
                                        <p className="text-slate-600">
                                            TIN: <span className="font-mono text-slate-900">{item.tin}</span>
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-[11px] text-slate-400 mb-1">Bank</p>
                                        <p className="text-slate-900 font-medium">{item.bankName}</p>
                                        <p className="text-slate-500 font-mono">{item.accountNumber}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </AdminLayout>
    );
};

export default ApprovalQueue;
