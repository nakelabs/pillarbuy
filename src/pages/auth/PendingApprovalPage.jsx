import React, { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { CheckCircle2 } from 'lucide-react';
import AuthTradeBackground from '@/components/auth/AuthTradeBackground';

const PendingApprovalPage = () => {
    const containerRef = useRef(null);

    useLayoutEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const ctx = gsap.context(() => {
            gsap.from('.pending-item', {
                y: 12,
                autoAlpha: 0,
                duration: 0.45,
                stagger: 0.05,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
            });
        }, containerRef);
        return () => ctx.revert();
    }, []);

    return (
        <div
            ref={containerRef}
            className="relative min-h-screen w-full flex flex-col bg-white text-slate-950 antialiased overflow-hidden"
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
                <a
                    href="mailto:support@pillartrade.com"
                    className="text-xs font-semibold text-slate-500 hover:text-[#1D955A] transition-colors"
                >
                    Contact support
                </a>
            </header>

            <main className="relative z-10 flex-1 flex items-center justify-center px-6 pb-16">
                <div className="w-full max-w-[440px]">
                    <h1 className="pending-item text-[32px] sm:text-[34px] font-normal tracking-[-0.015em] text-slate-950 mb-6">
                        Application submitted
                    </h1>

                    <div className="pending-item rounded-2xl bg-[#F4FBF7] border border-[#24B36B]/20 p-6 sm:p-7">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-xl bg-[#24B36B]/15 text-[#1D955A] flex items-center justify-center shrink-0">
                                <CheckCircle2 size={20} />
                            </div>
                            <p className="text-sm text-slate-700 leading-relaxed">
                                Our compliance team is reviewing your CAC &amp; TIN documents (12–24 hours).
                            </p>
                        </div>

                        <div className="rounded-xl bg-white border border-slate-200 p-4 mb-6 space-y-2 text-xs text-slate-600">
                            <p>• You&apos;ll receive an email once your account is activated.</p>
                            <p>• Catalog pricing and escrow checkout unlock automatically.</p>
                        </div>

                        <div className="flex flex-wrap gap-3">
                            <Link
                                to="/"
                                className="px-6 py-2.5 rounded-xl bg-[#24B36B] hover:bg-[#1D955A] text-white text-sm font-semibold transition-colors"
                            >
                                Return home
                            </Link>
                            <Link
                                to="/login"
                                className="px-5 py-2.5 rounded-xl bg-white hover:bg-[#F0FDF4] border border-slate-200 text-slate-700 hover:text-[#1D955A] text-sm font-medium transition-colors"
                            >
                                Sign in
                            </Link>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default PendingApprovalPage;
