import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import StatusBadge from '@/components/admin/StatusBadge';
import adminService from '@/services/admin.service';
import healthService from '@/services/health.service';

const AdminDashboard = () => {
    const [users, setUsers] = useState([]);
    const [orders, setOrders] = useState([]);
    const [healthStatus, setHealthStatus] = useState(null);
    const [approvingId, setApprovingId] = useState(null);
    const [error, setError] = useState('');

    const loadData = useCallback(() => {
        setError('');
        adminService
            .getUsers({ page_size: 50 })
            .then((res) => {
                const list = Array.isArray(res) ? res : res?.users || res?.items || [];
                setUsers(list);
            })
            .catch((err) => {
                const detail = err?.response?.data?.detail;
                setError(
                    typeof detail === 'string'
                        ? detail
                        : 'Unable to load admin data. Make sure you are signed in with an admin account.'
                );
            });

        adminService
            .getOrders({ page_size: 10 })
            .then((res) => {
                const list = Array.isArray(res) ? res : res?.orders || res?.items || [];
                setOrders(list);
            })
            .catch((err) => {
                const detail = err?.response?.data?.detail;
                setError((prev) =>
                    prev ||
                    (typeof detail === 'string'
                        ? detail
                        : 'Unable to load admin orders. Make sure you are signed in with an admin account.')
                );
            });

        healthService
            .check()
            .then((res) => setHealthStatus(res))
            .catch(() => {});
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const pendingApprovals = users
        .filter((u) => !(u.is_verified || u.wholesaler_profile?.is_verified || u.distributor_profile?.is_verified))
        .slice(0, 5)
        .map((u) => ({
            id: u.id,
            name:
                u.wholesaler_profile?.business_name ||
                u.distributor_profile?.business_name ||
                u.full_name ||
                u.email,
            type: u.role || 'wholesaler',
            date: u.created_at ? new Date(u.created_at).toLocaleDateString('en-NG', { dateStyle: 'medium' }) : '—',
        }));

    const handleQuickApprove = async (userId) => {
        try {
            setApprovingId(userId);
            await adminService.verifyUser(userId);
            loadData();
        } catch {
            // handled silently; full queue is on /admin/approvals
        } finally {
            setApprovingId(null);
        }
    };

    return (
        <AdminLayout>
            <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                <h1 className="text-2xl sm:text-[28px] font-normal tracking-[-0.015em] text-slate-950">
                    Overview
                </h1>

                {error && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 flex items-center justify-between gap-3">
                        <span>{error}</span>
                        <Link to="/admin/login" className="font-semibold underline shrink-0">
                            Admin sign in
                        </Link>
                    </div>
                )}

                {/* Compact Summary Strip */}
                <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#24B36B]/15 rounded-2xl bg-[#F4FBF7]/80 border border-[#24B36B]/15">
                    <div className="p-4 sm:p-5">
                        <p className="text-[11px] font-medium text-slate-500">Total users</p>
                        <p className="text-xl font-semibold text-slate-950 mt-1 tabular-nums">{users.length}</p>
                    </div>
                    <div className="p-4 sm:p-5">
                        <p className="text-[11px] font-medium text-slate-500">Recent orders</p>
                        <p className="text-xl font-semibold text-slate-950 mt-1 tabular-nums">{orders.length}</p>
                    </div>
                    <Link to="/admin/approvals" className="p-4 sm:p-5 hover:bg-[#F4FBF7] transition-colors block">
                        <p className="text-[11px] font-medium text-slate-500">Pending approvals</p>
                        <p className="text-xl font-semibold text-amber-600 mt-1 tabular-nums">{pendingApprovals.length}</p>
                    </Link>
                    <div className="p-4 sm:p-5">
                        <p className="text-[11px] font-medium text-slate-500">API health</p>
                        <p className="text-xl font-semibold text-[#1D955A] mt-1">
                            {healthStatus ? healthStatus.status || 'OK' : '—'}
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Recent Orders */}
                    <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
                        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                            <h2 className="text-sm font-semibold text-slate-950">Recent orders</h2>
                            <Link
                                to="/admin/orders"
                                className="inline-flex items-center gap-1 text-xs font-medium text-[#1D955A] hover:underline"
                            >
                                <span>View all</span>
                                <ChevronRight size={13} />
                            </Link>
                        </div>

                        {orders.length === 0 ? (
                            <div className="p-10 text-center text-xs text-slate-400">No recent orders.</div>
                        ) : (
                            <div className="divide-y divide-slate-100">
                                {orders.map((o, idx) => (
                                    <div
                                        key={o.id || idx}
                                        className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
                                    >
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2.5 flex-wrap">
                                                <span className="text-sm font-semibold text-slate-950">
                                                    #{o.order_number || String(o.id).slice(0, 8)}
                                                </span>
                                                <StatusBadge status={o.status || 'pending'} />
                                            </div>
                                            <p className="text-xs text-slate-400 mt-0.5 truncate">
                                                {[
                                                    o.wholesaler_name || o.contact_name || 'Wholesaler',
                                                    o.created_at
                                                        ? new Date(o.created_at).toLocaleDateString('en-NG', { dateStyle: 'medium' })
                                                        : null,
                                                ]
                                                    .filter(Boolean)
                                                    .join(' · ')}
                                            </p>
                                        </div>
                                        <span className="text-sm font-semibold text-slate-950 tabular-nums shrink-0">
                                            ₦{Number(o.total_amount || o.total || 0).toLocaleString('en-NG')}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Pending Approvals */}
                    <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
                        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                            <h2 className="text-sm font-semibold text-slate-950">Pending approvals</h2>
                            <Link
                                to="/admin/approvals"
                                className="inline-flex items-center gap-1 text-xs font-medium text-[#1D955A] hover:underline"
                            >
                                <span>Queue</span>
                                <ChevronRight size={13} />
                            </Link>
                        </div>

                        {pendingApprovals.length === 0 ? (
                            <div className="p-10 text-center text-xs text-slate-400">No pending approvals.</div>
                        ) : (
                            <div className="divide-y divide-slate-100">
                                {pendingApprovals.map((approval) => (
                                    <div key={approval.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium text-slate-950 truncate">{approval.name}</p>
                                            <p className="text-xs text-slate-400 capitalize mt-0.5">
                                                {approval.type} · {approval.date}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            disabled={approvingId === approval.id}
                                            onClick={() => handleQuickApprove(approval.id)}
                                            className="h-8 px-3 rounded-lg bg-[#24B36B] hover:bg-[#1D955A] text-white text-xs font-medium transition-colors cursor-pointer shrink-0 disabled:opacity-60"
                                        >
                                            {approvingId === approval.id ? '…' : 'Approve'}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </AdminLayout>
    );
};

export default AdminDashboard;
