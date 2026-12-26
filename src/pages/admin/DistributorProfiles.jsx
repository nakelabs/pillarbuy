import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Search, X } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import StatusBadge from '@/components/admin/StatusBadge';
import adminService from '@/services/admin.service';

const DistributorProfiles = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [distributors, setDistributors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busyId, setBusyId] = useState(null);

    const fetchDistributors = useCallback(async () => {
        setLoading(true);
        try {
            const res = await adminService.getUsers({ role_filter: 'distributor', page_size: 100 });
            const list = Array.isArray(res) ? res : res?.users || res?.items || [];
            setDistributors(
                list.map((u) => ({
                    id: u.id,
                    name: u.full_name || u.email || 'Distributor',
                    businessName: u.distributor_profile?.business_name || u.business_name || '—',
                    email: u.email || '',
                    phone: u.phone || u.distributor_profile?.business_phone || '—',
                    address: u.distributor_profile?.business_address || '',
                    status: u.is_active === false ? 'suspended' : 'active',
                    verified: Boolean(u.is_verified ?? u.distributor_profile?.is_verified),
                })),
            );
        } catch (err) {
            console.error('Failed to load distributors:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDistributors();
    }, [fetchDistributors]);

    const handleToggleBlock = async (d) => {
        try {
            setBusyId(d.id);
            if (d.status === 'suspended') await adminService.unblockUser(d.id);
            else await adminService.blockUser(d.id);
            fetchDistributors();
        } catch (err) {
            console.error('Failed to update block status:', err);
        } finally {
            setBusyId(null);
        }
    };

    const handleToggleVerify = async (d) => {
        try {
            setBusyId(d.id);
            if (d.verified) await adminService.unverifyUser(d.id);
            else await adminService.verifyUser(d.id);
            fetchDistributors();
        } catch (err) {
            console.error('Failed to update verification status:', err);
        } finally {
            setBusyId(null);
        }
    };

    const filtered = distributors.filter((d) => {
        const q = searchQuery.trim().toLowerCase();
        const matchesSearch =
            !q ||
            d.name.toLowerCase().includes(q) ||
            d.businessName.toLowerCase().includes(q) ||
            d.email.toLowerCase().includes(q);
        const matchesStatus = statusFilter === 'all' || d.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const activeCount = distributors.filter((d) => d.status === 'active').length;
    const verifiedCount = distributors.filter((d) => d.verified).length;

    return (
        <AdminLayout>
            <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                <div className="flex items-center justify-between gap-4">
                    <h1 className="text-2xl sm:text-[28px] font-normal tracking-[-0.015em] text-slate-950">
                        Distributors
                    </h1>
                    <button
                        onClick={fetchDistributors}
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:text-slate-950 cursor-pointer"
                    >
                        <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
                        <span>Refresh</span>
                    </button>
                </div>

                {/* Summary Strip */}
                <div className="grid grid-cols-3 divide-x divide-[#24B36B]/15 rounded-2xl bg-[#F4FBF7]/80 border border-[#24B36B]/15">
                    <div className="p-4 sm:p-5">
                        <p className="text-[11px] font-medium text-slate-500">Total</p>
                        <p className="text-xl font-semibold text-slate-950 mt-1 tabular-nums">{distributors.length}</p>
                    </div>
                    <div className="p-4 sm:p-5">
                        <p className="text-[11px] font-medium text-slate-500">Active</p>
                        <p className="text-xl font-semibold text-[#1D955A] mt-1 tabular-nums">{activeCount}</p>
                    </div>
                    <div className="p-4 sm:p-5">
                        <p className="text-[11px] font-medium text-slate-500">Verified</p>
                        <p className="text-xl font-semibold text-slate-950 mt-1 tabular-nums">{verifiedCount}</p>
                    </div>
                </div>

                {/* Search & Filter */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="relative flex-1 max-w-sm">
                        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search distributor or email…"
                            className="w-full h-10 pl-9 pr-8 bg-slate-50/70 border border-slate-200 rounded-xl text-xs text-slate-950 placeholder:text-slate-400 focus:bg-white focus:border-[#24B36B] outline-none"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                            >
                                <X size={14} />
                            </button>
                        )}
                    </div>

                    <div className="flex items-center gap-1.5">
                        {['all', 'active', 'suspended'].map((st) => (
                            <button
                                key={st}
                                onClick={() => setStatusFilter(st)}
                                className={`px-3.5 py-1.5 rounded-full text-xs font-medium capitalize transition-colors cursor-pointer ${
                                    statusFilter === st
                                        ? 'bg-[#F4FBF7] text-[#1D955A] border border-[#24B36B]/30'
                                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 border border-transparent'
                                }`}
                            >
                                {st}
                            </button>
                        ))}
                    </div>
                </div>

                {/* List */}
                <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
                    {loading ? (
                        <div className="py-16 text-center text-xs text-slate-400">Loading distributors…</div>
                    ) : filtered.length === 0 ? (
                        <div className="py-14 text-center text-xs text-slate-400">No distributors found.</div>
                    ) : (
                        filtered.map((d) => (
                            <div
                                key={d.id}
                                className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors"
                            >
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2.5 flex-wrap">
                                        <span className="text-sm font-semibold text-slate-950">{d.businessName}</span>
                                        <StatusBadge status={d.status} />
                                        <StatusBadge status={d.verified ? 'verified' : 'unverified'} />
                                    </div>
                                    <p className="text-xs text-slate-400 mt-1 truncate">
                                        {[d.name, d.email, d.phone, d.address].filter(Boolean).join(' · ')}
                                    </p>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                    <button
                                        type="button"
                                        disabled={busyId === d.id}
                                        onClick={() => handleToggleVerify(d)}
                                        className="h-8 px-3 rounded-lg bg-[#F4FBF7] hover:bg-[#24B36B] text-[#1D955A] hover:text-white border border-[#24B36B]/25 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
                                    >
                                        {d.verified ? 'Unverify' : 'Verify'}
                                    </button>
                                    <button
                                        type="button"
                                        disabled={busyId === d.id}
                                        onClick={() => handleToggleBlock(d)}
                                        className={`h-8 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer disabled:opacity-50 ${
                                            d.status === 'suspended'
                                                ? 'border-[#24B36B]/30 text-[#1D955A] hover:bg-[#F4FBF7]'
                                                : 'border-red-200 text-red-600 hover:bg-red-50'
                                        }`}
                                    >
                                        {d.status === 'suspended' ? 'Unblock' : 'Block'}
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </main>
        </AdminLayout>
    );
};

export default DistributorProfiles;
