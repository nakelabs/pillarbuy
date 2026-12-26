import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Check } from 'lucide-react';
import DistributorNavbar from '@/components/distributor/DistributorNavbar';
import distributorService from '@/services/distributor.service';

const STATUS_MAP = {
    pending: { label: 'Pending', pill: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
    paid: { label: 'Paid', pill: 'bg-[#F4FBF7] text-[#1D955A]', dot: 'bg-[#24B36B]' },
    approved: { label: 'Approved', pill: 'bg-slate-100 text-slate-700', dot: 'bg-slate-500' },
    ready: { label: 'Ready', pill: 'bg-[#F4FBF7] text-[#1D955A]', dot: 'bg-[#24B36B]' },
    completed: { label: 'Completed', pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
    cancelled: { label: 'Cancelled', pill: 'bg-red-50 text-red-600', dot: 'bg-red-500' },
};

const STEPS = [
    { key: 'pending', label: 'Pending' },
    { key: 'paid', label: 'Paid' },
    { key: 'approved', label: 'Approved' },
    { key: 'ready', label: 'Ready' },
    { key: 'completed', label: 'Completed' },
];

const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleString('en-NG', {
        dateStyle: 'medium',
        timeStyle: 'short',
    });
};

const formatCurrency = (value) => {
    const num = Number(value);
    if (isNaN(num)) return '₦0';
    return `₦${num.toLocaleString('en-NG', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
};

const DistributorOrderDetailPage = () => {
    const { orderId } = useParams();
    const navigate = useNavigate();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [statusUpdating, setStatusUpdating] = useState(false);
    const [statusSuccess, setStatusSuccess] = useState(false);

    const fetchOrder = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await distributorService.getOrderDetails(orderId);
            setOrder(data);
        } catch (err) {
            console.error('Failed to fetch order:', err);
            setError(err.response?.data?.detail || 'Failed to load order details.');
        } finally {
            setLoading(false);
        }
    }, [orderId]);

    useEffect(() => {
        fetchOrder();
    }, [fetchOrder]);

    const handleStatusUpdate = async (newStatus) => {
        try {
            setStatusUpdating(true);
            setStatusSuccess(false);
            await distributorService.updateOrderStatus(orderId, { status: newStatus });
            setOrder((prev) => ({ ...prev, status: newStatus }));
            setStatusSuccess(true);
            setTimeout(() => setStatusSuccess(false), 3000);
        } catch (err) {
            console.error('Failed to update status:', err);
            setError(err.response?.data?.detail || 'Failed to update order status.');
        } finally {
            setStatusUpdating(false);
        }
    };

    const currentStepIndex = order ? STEPS.findIndex((s) => s.key === order.status) : -1;
    const statusCfg = order ? STATUS_MAP[order.status] || STATUS_MAP.pending : STATUS_MAP.pending;

    const timelineEvents = order
        ? [
              { label: 'Created', value: order.created_at },
              { label: 'Paid', value: order.paid_at },
              { label: 'Approved', value: order.approved_at },
              { label: 'Ready', value: order.ready_at },
              { label: 'Completed', value: order.completed_at },
              ...(order.cancelled_at ? [{ label: 'Cancelled', value: order.cancelled_at }] : []),
          ]
        : [];

    return (
        <div
            className="bg-white min-h-screen text-slate-950 flex flex-col antialiased"
            style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
        >
            <DistributorNavbar />

            <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <button
                    onClick={() => navigate('/distributor-orders')}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#1D955A] mb-6 transition-colors cursor-pointer"
                >
                    <ArrowLeft size={14} />
                    <span>Back to orders</span>
                </button>

                {loading && (
                    <div className="flex flex-col items-center justify-center py-24">
                        <div className="w-7 h-7 border-2 border-[#24B36B]/25 border-t-[#24B36B] rounded-full animate-spin mb-3" />
                        <p className="text-slate-400 text-xs font-medium">Loading order…</p>
                    </div>
                )}

                {error && !loading && (
                    <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3 text-xs text-red-700">
                        <AlertCircle size={16} className="shrink-0" />
                        <p className="flex-1">{error}</p>
                        <button onClick={fetchOrder} className="font-semibold underline cursor-pointer">
                            Retry
                        </button>
                    </div>
                )}

                {order && !loading && (
                    <div className="space-y-5">
                        {/* Header */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <div className="flex items-center gap-2.5 flex-wrap">
                                    <h1 className="text-2xl sm:text-[28px] font-normal tracking-[-0.015em] text-slate-950">
                                        #{order.order_number || orderId.slice(0, 8)}
                                    </h1>
                                    <span
                                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium ${statusCfg.pill}`}
                                    >
                                        <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dot}`} />
                                        {statusCfg.label}
                                    </span>
                                </div>
                                <p className="text-xs text-slate-400 mt-1">
                                    {[order.wholesaler_name || 'Wholesaler', formatDate(order.created_at)].join(' · ')}
                                </p>
                            </div>
                        </div>

                        {/* Progress Tracker */}
                        {order.status !== 'cancelled' && (
                            <div className="bg-[#F4FBF7]/70 rounded-2xl border border-[#24B36B]/15 px-5 py-5 overflow-x-auto">
                                <div className="flex items-center justify-between min-w-[440px]">
                                    {STEPS.map((step, idx) => {
                                        const done = idx <= currentStepIndex;
                                        return (
                                            <React.Fragment key={step.key}>
                                                <div className="flex flex-col items-center gap-1.5 shrink-0">
                                                    <div
                                                        className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold transition-colors ${
                                                            done
                                                                ? 'bg-[#24B36B] text-white'
                                                                : 'bg-white text-slate-400 border border-slate-200'
                                                        }`}
                                                    >
                                                        {done ? <Check size={13} /> : idx + 1}
                                                    </div>
                                                    <span
                                                        className={`text-[11px] font-medium ${
                                                            done ? 'text-slate-900' : 'text-slate-400'
                                                        }`}
                                                    >
                                                        {step.label}
                                                    </span>
                                                </div>
                                                {idx < STEPS.length - 1 && (
                                                    <div className="flex-1 h-[2px] mx-2 bg-slate-200/80 rounded-full overflow-hidden -mt-5">
                                                        <div
                                                            className={`h-full transition-all duration-300 ${
                                                                idx < currentStepIndex ? 'bg-[#24B36B] w-full' : 'w-0'
                                                            }`}
                                                        />
                                                    </div>
                                                )}
                                            </React.Fragment>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Update Status Actions */}
                        {order.status !== 'completed' && order.status !== 'cancelled' && (
                            <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
                                <div className="flex items-center justify-between gap-4 mb-3.5">
                                    <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                        Update status
                                    </h2>
                                    {statusSuccess && (
                                        <span className="text-xs font-medium text-[#1D955A]">Status updated</span>
                                    )}
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {STEPS.filter((s) => STEPS.indexOf(s) > currentStepIndex).map((next) => (
                                        <button
                                            key={next.key}
                                            disabled={statusUpdating}
                                            onClick={() => handleStatusUpdate(next.key)}
                                            className="h-9 px-3.5 rounded-xl bg-[#F4FBF7] hover:bg-[#24B36B] text-[#1D955A] hover:text-white border border-[#24B36B]/25 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
                                        >
                                            Mark {next.label.toLowerCase()}
                                        </button>
                                    ))}
                                    <button
                                        disabled={statusUpdating}
                                        onClick={() => {
                                            if (window.confirm('Cancel this order?')) {
                                                handleStatusUpdate('cancelled');
                                            }
                                        }}
                                        className="h-9 px-3.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
                                    >
                                        Cancel order
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Summary & Timeline */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
                                <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">
                                    Summary
                                </h2>
                                <dl className="space-y-3 text-xs">
                                    <div className="flex items-center justify-between gap-4">
                                        <dt className="text-slate-500">Wholesaler</dt>
                                        <dd className="font-medium text-slate-950">{order.wholesaler_name || '—'}</dd>
                                    </div>
                                    <div className="flex items-center justify-between gap-4">
                                        <dt className="text-slate-500">Order total</dt>
                                        <dd className="font-semibold text-slate-950">{formatCurrency(order.total_amount)}</dd>
                                    </div>
                                    {order.notes && (
                                        <div className="pt-2 border-t border-slate-100">
                                            <dt className="text-slate-500 mb-1">Notes</dt>
                                            <dd className="text-slate-700 leading-relaxed">{order.notes}</dd>
                                        </div>
                                    )}
                                </dl>
                            </div>

                            <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
                                <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">
                                    Timeline
                                </h2>
                                <dl className="space-y-3 text-xs">
                                    {timelineEvents.map(({ label, value }) => (
                                        <div key={label} className="flex items-center justify-between gap-4">
                                            <dt className="flex items-center gap-2 text-slate-500">
                                                <span
                                                    className={`w-1.5 h-1.5 rounded-full ${
                                                        value ? 'bg-[#24B36B]' : 'bg-slate-200'
                                                    }`}
                                                />
                                                <span className={value ? 'text-slate-700 font-medium' : 'text-slate-400'}>
                                                    {label}
                                                </span>
                                            </dt>
                                            <dd className={value ? 'text-slate-900 font-medium' : 'text-slate-300'}>
                                                {formatDate(value)}
                                            </dd>
                                        </div>
                                    ))}
                                </dl>
                            </div>
                        </div>

                        {/* Items List */}
                        <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
                            <div className="px-5 py-4 border-b border-slate-100">
                                <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                    Items ({order.items?.length || 0})
                                </h2>
                            </div>

                            {order.items && order.items.length > 0 ? (
                                <>
                                    <div className="divide-y divide-slate-100">
                                        {order.items.map((item, idx) => (
                                            <div
                                                key={item.id || idx}
                                                className="px-5 py-3.5 flex items-center justify-between gap-4"
                                            >
                                                <div className="min-w-0">
                                                    <p className="text-sm font-medium text-slate-950 truncate">
                                                        {item.product_name || '—'}
                                                    </p>
                                                    <p className="text-xs text-slate-400 mt-0.5">
                                                        {[
                                                            item.product_sku ? `SKU ${item.product_sku}` : null,
                                                            `${item.quantity} × ${formatCurrency(item.unit_price)}`,
                                                        ]
                                                            .filter(Boolean)
                                                            .join(' · ')}
                                                    </p>
                                                </div>
                                                <span className="text-sm font-semibold text-slate-950 shrink-0">
                                                    {formatCurrency(item.subtotal)}
                                                </span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="px-5 py-4 bg-slate-50/60 border-t border-slate-100 flex items-center justify-between">
                                        <span className="text-xs font-medium text-slate-500">Total</span>
                                        <span className="text-base font-semibold text-slate-950">
                                            {formatCurrency(order.total_amount)}
                                        </span>
                                    </div>
                                </>
                            ) : (
                                <div className="px-5 py-10 text-center text-xs text-slate-400">
                                    No items in this order.
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default DistributorOrderDetailPage;
