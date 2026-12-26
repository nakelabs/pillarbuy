import React from 'react';

const STATUS_STYLES = {
    pending: { pill: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500', label: 'Pending' },
    unverified: { pill: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500', label: 'Unverified' },
    paid: { pill: 'bg-[#F4FBF7] text-[#1D955A]', dot: 'bg-[#24B36B]', label: 'Paid' },
    approved: { pill: 'bg-slate-100 text-slate-700', dot: 'bg-slate-500', label: 'Approved' },
    ready: { pill: 'bg-[#F4FBF7] text-[#1D955A]', dot: 'bg-[#24B36B]', label: 'Ready' },
    completed: { pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500', label: 'Completed' },
    active: { pill: 'bg-[#F4FBF7] text-[#1D955A]', dot: 'bg-[#24B36B]', label: 'Active' },
    verified: { pill: 'bg-[#F4FBF7] text-[#1D955A]', dot: 'bg-[#24B36B]', label: 'Verified' },
    cancelled: { pill: 'bg-red-50 text-red-600', dot: 'bg-red-500', label: 'Cancelled' },
    rejected: { pill: 'bg-red-50 text-red-600', dot: 'bg-red-500', label: 'Rejected' },
    suspended: { pill: 'bg-red-50 text-red-600', dot: 'bg-red-500', label: 'Suspended' },
};

const StatusBadge = ({ status }) => {
    const key = status?.toLowerCase();
    const cfg = STATUS_STYLES[key] || {
        pill: 'bg-slate-100 text-slate-600',
        dot: 'bg-slate-400',
        label: status || 'Unknown',
    };

    return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium ${cfg.pill}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
            {cfg.label}
        </span>
    );
};

export default StatusBadge;
