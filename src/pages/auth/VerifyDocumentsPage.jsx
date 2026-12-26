import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UploadCloud, CheckCircle2, AlertCircle, FileText, Trash2 } from 'lucide-react';
import authService from '@/services/auth.service';
import AuthTradeBackground from '@/components/auth/AuthTradeBackground';

const inputClass =
    'w-full h-12 px-4 bg-white border border-slate-200 rounded-xl text-sm text-slate-950 placeholder:text-slate-400 outline-none transition-colors focus:border-[#24B36B]';

export default function VerifyDocumentsPage() {
    const navigate = useNavigate();
    const [cacNumber, setCacNumber] = useState('');
    const [tin, setTin] = useState('');
    const [files, setFiles] = useState({
        cac_certificate: null,
        tin_certificate: null,
        utility_bill: null,
    });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const handleFile = (key, file) => {
        if (!file) return;
        setFiles((prev) => ({ ...prev, [key]: file }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!files.cac_certificate || !files.tin_certificate || !files.utility_bill) {
            setError('Please upload all three required documents.');
            return;
        }

        setSubmitting(true);
        try {
            const payload = new FormData();
            payload.append('cac_registration_number', cacNumber);
            payload.append('tin', tin);
            payload.append('cac_certificate', files.cac_certificate);
            payload.append('tin_certificate', files.tin_certificate);
            payload.append('utility_bill', files.utility_bill);

            await authService.verifyDocuments(payload);
            setSuccess(true);
            setTimeout(() => navigate('/pending-approval'), 1200);
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to submit verification documents.');
        } finally {
            setSubmitting(false);
        }
    };

    const docFields = [
        { key: 'cac_certificate', label: 'CAC Certificate' },
        { key: 'tin_certificate', label: 'TIN Certificate' },
        { key: 'utility_bill', label: 'Utility Bill' },
    ];

    return (
        <div
            className="relative min-h-screen bg-white text-slate-950 flex flex-col overflow-hidden"
            style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
        >
            <AuthTradeBackground />

            <header className="relative z-10 w-full max-w-5xl mx-auto px-6 py-6 flex items-center justify-between">
                <Link to="/" className="inline-flex items-center gap-2 hover:opacity-80 transition-opacity">
                    <span className="text-xl font-black tracking-tight text-slate-950">Pillar Trade</span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        by
                        <img src="/images/pillar-wordmark.svg" alt="Pillar" className="h-3.5 w-auto" />
                    </span>
                </Link>
                <Link to="/profile" className="text-xs font-semibold text-slate-500 hover:text-[#1D955A] transition-colors">
                    Back to Profile
                </Link>
            </header>

            <main className="relative z-10 flex-1 flex items-center justify-center px-6 pb-16">
                <div className="w-full max-w-[460px]">
                    <h1 className="text-[32px] sm:text-[34px] font-normal tracking-[-0.015em] text-slate-950 mb-6">
                        Verify your business
                    </h1>

                    <div className="rounded-2xl bg-[#F4FBF7] border border-[#24B36B]/20 p-6 sm:p-7">
                        {error && (
                            <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                                <AlertCircle size={15} />
                                <span>{error}</span>
                            </div>
                        )}

                        {success && (
                            <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                                <CheckCircle2 size={15} />
                                <span>Documents submitted! Redirecting...</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1.5">
                                        CAC Number
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="RC-123456"
                                        value={cacNumber}
                                        onChange={(e) => setCacNumber(e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-600 mb-1.5">
                                        TIN
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="12345678-0001"
                                        value={tin}
                                        onChange={(e) => setTin(e.target.value)}
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            {docFields.map(({ key, label }) => (
                                <div key={key}>
                                    {files[key] ? (
                                        <div className="flex items-center justify-between px-3.5 py-3 rounded-xl border border-slate-200 bg-white">
                                            <div className="flex items-center gap-2 text-xs font-medium text-slate-800 truncate">
                                                <FileText size={15} className="text-[#24B36B] shrink-0" />
                                                <span className="truncate">{files[key].name}</span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setFiles((prev) => ({ ...prev, [key]: null }))}
                                                className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    ) : (
                                        <label className="flex items-center justify-between px-4 py-3.5 border border-dashed border-slate-300 hover:border-[#24B36B] bg-white rounded-xl cursor-pointer transition-colors">
                                            <span className="text-xs font-medium text-slate-700">{label}</span>
                                            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                                                <UploadCloud size={15} />
                                                Upload
                                            </span>
                                            <input
                                                type="file"
                                                accept=".pdf,.png,.jpg,.jpeg"
                                                onChange={(e) => handleFile(key, e.target.files?.[0])}
                                                className="hidden"
                                            />
                                        </label>
                                    )}
                                </div>
                            ))}

                            <div className="pt-1">
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="px-6 py-2.5 rounded-xl bg-[#24B36B] hover:bg-[#1D955A] text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                                >
                                    {submitting ? 'Submitting...' : 'Submit documents'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </main>
        </div>
    );
}
