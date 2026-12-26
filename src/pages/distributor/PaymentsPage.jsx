import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Copy, CheckCheck, Download, RefreshCw, Search, X } from 'lucide-react';
import DistributorNavbar from '@/components/distributor/DistributorNavbar';
import distributorService from '@/services/distributor.service';

const STATUS_MAP = {
    completed: { label: 'Settled', pill: 'bg-[#F4FBF7] text-[#1D955A]', dot: 'bg-[#24B36B]' },
    paid: { label: 'Settled', pill: 'bg-[#F4FBF7] text-[#1D955A]', dot: 'bg-[#24B36B]' },
    pending: { label: 'Pending', pill: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
    failed: { label: 'Failed', pill: 'bg-red-50 text-red-600', dot: 'bg-red-500' },
};

const TABS = [
    { id: 'all', label: 'All' },
    { id: 'completed', label: 'Settled' },
    { id: 'pending', label: 'Pending' },
    { id: 'failed', label: 'Failed' },
];

const PaymentsPage = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState('date-desc');
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);

    const [selectedPayment, setSelectedPayment] = useState(null);
    const [copiedRef, setCopiedRef] = useState(null);

    const fetchPayments = useCallback(
        async (isManual = false) => {
            if (isManual) setRefreshing(true);
            else setLoading(true);
            setError(null);

            try {
                const data = await distributorService.getPayments({ page, page_size: 15 });
                const list = data.payments || (Array.isArray(data) ? data : []);
                setPayments(list);
                setTotal(data.total || list.length);
                setTotalPages(data.total_pages || 1);
            } catch (err) {
                console.error('Failed to fetch payments:', err);
                setError(err.response?.data?.detail || 'Failed to load payment records.');
            } finally {
                setLoading(false);
                setRefreshing(false);
            }
        },
        [page],
    );

    useEffect(() => {
        fetchPayments();
    }, [fetchPayments]);

    const handleCopy = (text) => {
        if (!text) return;
        navigator.clipboard.writeText(text);
        setCopiedRef(text);
        setTimeout(() => setCopiedRef(null), 2000);
    };

    const stats = useMemo(() => {
        let settledAmount = 0;
        let pendingAmount = 0;
        let completedCount = 0;

        payments.forEach((p) => {
            const amt = Number(p.amount || 0);
            const status = (p.status || '').toLowerCase();
            if (status === 'completed' || status === 'paid') {
                settledAmount += amt;
                completedCount++;
            } else if (status === 'pending') {
                pendingAmount += amt;
            }
        });

        return { settledAmount, pendingAmount, completedCount };
    }, [payments]);

    const filteredPayments = useMemo(() => {
        return payments
            .filter((p) => {
                const status = (p.status || '').toLowerCase();
                let matchesTab = true;
                if (activeTab === 'completed') matchesTab = status === 'completed' || status === 'paid';
                else if (activeTab === 'pending') matchesTab = status === 'pending';
                else if (activeTab === 'failed') matchesTab = status === 'failed';

                const q = searchQuery.trim().toLowerCase();
                const matchesSearch =
                    !q ||
                    (p.order_number || '').toLowerCase().includes(q) ||
                    (p.wholesaler_name || '').toLowerCase().includes(q) ||
                    (p.reference_number || '').toLowerCase().includes(q);

                return matchesTab && matchesSearch;
            })
            .sort((a, b) => {
                const dateA = new Date(`${a.date || ''} ${a.time || ''}`).getTime() || 0;
                const dateB = new Date(`${b.date || ''} ${b.time || ''}`).getTime() || 0;
                const amtA = Number(a.amount || 0);
                const amtB = Number(b.amount || 0);
                if (sortBy === 'date-desc') return dateB - dateA;
                if (sortBy === 'date-asc') return dateA - dateB;
                if (sortBy === 'amount-desc') return amtB - amtA;
                if (sortBy === 'amount-asc') return amtA - amtB;
                return 0;
            });
    }, [payments, activeTab, searchQuery, sortBy]);

    const handleExportCSV = () => {
        if (!filteredPayments.length) return;
        const headers = ['Order Number', 'Wholesaler', 'Amount (NGN)', 'Date', 'Time', 'Reference', 'Status'];
        const rows = [headers.join(',')];
        filteredPayments.forEach((p) => {
            rows.push(
                [
                    p.order_number || '',
                    `"${(p.wholesaler_name || 'N/A').replace(/"/g, '""')}"`,
                    p.amount || 0,
                    p.date || '',
                    p.time || '',
                    p.reference_number || '',
                    p.status || 'pending',
                ].join(','),
            );
        });
        const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `payments_statement_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const formatPrice = (amount) =>
        `₦${Number(amount || 0).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const formatDate = (dateStr) => {
        if (!dateStr) return '—';
        try {
            return new Date(`${dateStr}T00:00:00`).toLocaleDateString('en-NG', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
            });
        } catch {
            return dateStr;
        }
    };

    const getStatusInfo = (status) => STATUS_MAP[(status || '').toLowerCase()] || STATUS_MAP.pending;

    return (
        <div
            className="bg-white min-h-screen text-slate-950 flex flex-col antialiased"
            style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
        >
            <DistributorNavbar />

            <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-baseline gap-2.5">
                        <h1 className="text-2xl sm:text-[28px] font-normal tracking-[-0.015em] text-slate-950">
                            Payments
                        </h1>
                        {!loading && (
                            <span className="text-xs font-medium text-slate-400">
                                {total} {total === 1 ? 'record' : 'records'}
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => fetchPayments(true)}
                            disabled={refreshing}
                            className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-white border border-slate-200 text-slate-600 hover:text-slate-950 rounded-xl text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
                        >
                            <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
                            <span>Refresh</span>
                        </button>
                        <button
                            onClick={handleExportCSV}
                            className="inline-flex items-center gap-1.5 h-9 px-4 bg-[#24B36B] hover:bg-[#1D955A] text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                        >
                            <Download size={13} />
                            <span>Export CSV</span>
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl flex items-center justify-between text-xs">
                        <span>{error}</span>
                        <button onClick={() => fetchPayments()} className="font-semibold underline cursor-pointer">
                            Retry
                        </button>
                    </div>
                )}

                {/* Compact Summary Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#24B36B]/15 rounded-2xl bg-[#F4FBF7]/80 border border-[#24B36B]/15">
                    <div className="p-4 sm:p-5">
                        <p className="text-[11px] font-medium text-slate-500">Settled volume</p>
                        <p className="text-xl font-semibold text-slate-950 mt-1 tabular-nums">
                            {loading ? '…' : formatPrice(stats.settledAmount)}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setActiveTab('pending')}
                        className="p-4 sm:p-5 text-left hover:bg-[#F4FBF7] transition-colors cursor-pointer"
                    >
                        <p className="text-[11px] font-medium text-slate-500">Pending settlement</p>
                        <p className="text-xl font-semibold text-amber-600 mt-1 tabular-nums">
                            {loading ? '…' : formatPrice(stats.pendingAmount)}
                        </p>
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('completed')}
                        className="p-4 sm:p-5 text-left hover:bg-[#F4FBF7] transition-colors cursor-pointer"
                    >
                        <p className="text-[11px] font-medium text-slate-500">Completed payouts</p>
                        <p className="text-xl font-semibold text-slate-950 mt-1 tabular-nums">
                            {loading ? '…' : stats.completedCount}
                        </p>
                    </button>
                </div>

                {/* Search & Tabs */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="relative flex-1 max-w-sm">
                        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search order, wholesaler, or ref…"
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

                    <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                        {TABS.map((tab) => {
                            const active = activeTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => {
                                        setActiveTab(tab.id);
                                        setPage(1);
                                    }}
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

                {/* Clean Payments List */}
                <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
                    {loading ? (
                        <div className="py-16 text-center">
                            <div className="w-7 h-7 border-2 border-[#24B36B]/25 border-t-[#24B36B] rounded-full animate-spin mx-auto mb-3" />
                            <p className="text-xs text-slate-400">Loading payments…</p>
                        </div>
                    ) : filteredPayments.length === 0 ? (
                        <div className="py-14 text-center text-xs text-slate-400">
                            <p className="font-medium text-slate-700 mb-1">No payment records found</p>
                            {(activeTab !== 'all' || searchQuery) && (
                                <button
                                    onClick={() => {
                                        setActiveTab('all');
                                        setSearchQuery('');
                                    }}
                                    className="mt-2 px-3.5 py-1.5 bg-[#F4FBF7] text-[#1D955A] border border-[#24B36B]/25 rounded-lg font-medium cursor-pointer"
                                >
                                    Reset filters
                                </button>
                            )}
                        </div>
                    ) : (
                        filteredPayments.map((payment, idx) => {
                            const status = getStatusInfo(payment.status);
                            const refNumber = payment.reference_number;
                            const shortRef =
                                refNumber && refNumber.length > 16
                                    ? `${refNumber.slice(0, 8)}…${refNumber.slice(-6)}`
                                    : refNumber;

                            return (
                                <div
                                    key={refNumber || idx}
                                    onClick={() => setSelectedPayment(payment)}
                                    className="px-5 py-4 flex items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors cursor-pointer group"
                                >
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2.5 flex-wrap">
                                            <span className="text-sm font-semibold text-slate-950">
                                                {payment.order_number ? `#${payment.order_number}` : 'Payment'}
                                            </span>
                                            <span
                                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium ${status.pill}`}
                                            >
                                                <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                                                {status.label}
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-400 mt-1 truncate">
                                            {[payment.wholesaler_name || 'Wholesaler', formatDate(payment.date), shortRef]
                                                .filter(Boolean)
                                                .join(' · ')}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-3 shrink-0">
                                        <span className="text-sm font-semibold text-slate-950 tabular-nums">
                                            {formatPrice(payment.amount)}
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
            </main>

            {/* Clean Payment Detail Modal */}
            {selectedPayment && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/35 backdrop-blur-2xs"
                    onClick={() => setSelectedPayment(null)}
                >
                    <div
                        className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-xl space-y-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-950">Payment details</h3>
                            <button
                                onClick={() => setSelectedPayment(null)}
                                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-50 flex items-center justify-center cursor-pointer"
                                aria-label="Close"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <dl className="space-y-3 text-xs border-y border-slate-100 py-4">
                            <div className="flex justify-between gap-4">
                                <dt className="text-slate-500">Order</dt>
                                <dd className="font-medium text-slate-950">{selectedPayment.order_number || '—'}</dd>
                            </div>
                            <div className="flex justify-between gap-4">
                                <dt className="text-slate-500">Wholesaler</dt>
                                <dd className="font-medium text-slate-950">{selectedPayment.wholesaler_name || '—'}</dd>
                            </div>
                            <div className="flex justify-between gap-4">
                                <dt className="text-slate-500">Amount</dt>
                                <dd className="font-semibold text-slate-950">{formatPrice(selectedPayment.amount)}</dd>
                            </div>
                            <div className="flex justify-between gap-4">
                                <dt className="text-slate-500">Date</dt>
                                <dd className="font-medium text-slate-950">
                                    {formatDate(selectedPayment.date)} {selectedPayment.time || ''}
                                </dd>
                            </div>
                            {selectedPayment.reference_number && (
                                <div className="flex justify-between items-center gap-4">
                                    <dt className="text-slate-500">Reference</dt>
                                    <dd className="flex items-center gap-1.5 font-mono text-slate-950">
                                        <span className="truncate max-w-[180px]">{selectedPayment.reference_number}</span>
                                        <button
                                            onClick={() => handleCopy(selectedPayment.reference_number)}
                                            className="text-slate-400 hover:text-[#1D955A] cursor-pointer"
                                            aria-label="Copy reference"
                                        >
                                            {copiedRef === selectedPayment.reference_number ? (
                                                <CheckCheck size={13} className="text-[#1D955A]" />
                                            ) : (
                                                <Copy size={13} />
                                            )}
                                        </button>
                                    </dd>
                                </div>
                            )}
                        </dl>

                        <div className="flex items-center justify-end gap-2">
                            {selectedPayment.order_id && (
                                <button
                                    onClick={() => {
                                        const oid = selectedPayment.order_id;
                                        setSelectedPayment(null);
                                        navigate(`/distributor-orders/${oid}`);
                                    }}
                                    className="h-9 px-4 rounded-xl bg-[#24B36B] hover:bg-[#1D955A] text-white text-xs font-semibold cursor-pointer"
                                >
                                    View order
                                </button>
                            )}
                            <button
                                onClick={() => setSelectedPayment(null)}
                                className="h-9 px-4 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PaymentsPage;
