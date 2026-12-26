import React, { useRef, useState } from 'react';
import { Wallet, Wifi } from 'lucide-react';

/**
 * Interactive 3D vector balance card with liquid glassmorphism surface,
 * specular pointer glare, and floating typography layer.
 */
export default function WalletBalanceCard({ balance, currency = 'NGN (₦)', transactionCount = 0, loading = false }) {
    const cardRef = useRef(null);
    const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });

    const formatMoney = (val) =>
        `₦${Number(val || 0).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const handleMouseMove = (e) => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const el = cardRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const ry = (px - 0.5) * 14;
        const rx = (0.5 - py) * 12;
        setTilt({
            rx,
            ry,
            gx: px * 100,
            gy: py * 100,
            hovering: true,
        });
    };

    const handleMouseLeave = () => {
        setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });
    };

    return (
        <div style={{ perspective: '1100px' }} className="w-full h-full">
            <div
                ref={cardRef}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                style={{
                    transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                    transformStyle: 'preserve-3d',
                    transition: tilt.hovering ? 'transform 120ms ease-out' : 'transform 500ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="relative h-full min-h-[248px] rounded-[28px] overflow-hidden select-none shadow-[0_24px_48px_-14px_rgba(20,83,45,0.34)]"
            >
                {/* Base iridescent Pillar Green gradient + liquid orbs */}
                <div
                    className="absolute inset-0"
                    style={{
                        background: 'linear-gradient(135deg, #072013 0%, #114B2C 45%, #1D955A 82%, #24B36B 100%)',
                    }}
                />
                <div className="pointer-events-none absolute -top-12 -right-10 w-56 h-56 rounded-full bg-[#55DB9C]/45 blur-2xl" />
                <div className="pointer-events-none absolute -bottom-16 -left-10 w-64 h-64 rounded-full bg-[#24B36B]/55 blur-3xl" />
                <div className="pointer-events-none absolute top-1/2 left-1/3 w-36 h-36 rounded-full bg-emerald-200/20 blur-2xl" />

                {/* 3D Vector Geometry Overlay (SVG) */}
                <svg
                    className="pointer-events-none absolute inset-0 w-full h-full"
                    viewBox="0 0 460 270"
                    preserveAspectRatio="xMidYMid slice"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <defs>
                        <linearGradient id="glassWave1" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
                            <stop offset="100%" stopColor="#55DB9C" stopOpacity="0.03" />
                        </linearGradient>
                        <linearGradient id="glassWave2" x1="1" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#A7F3D0" stopOpacity="0.2" />
                            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.02" />
                        </linearGradient>
                    </defs>

                    {/* Flowing 3D vector ribbons */}
                    <path
                        d="M -20 195 C 90 120, 210 245, 330 140 C 395 82, 435 90, 480 60 L 480 290 L -20 290 Z"
                        fill="url(#glassWave1)"
                    />
                    <path
                        d="M -20 230 C 110 175, 250 265, 480 125 L 480 290 L -20 290 Z"
                        fill="url(#glassWave2)"
                    />

                    {/* Isometric vector prism rings */}
                    <circle cx="382" cy="72" r="56" stroke="#FFFFFF" strokeOpacity="0.14" strokeWidth="1" />
                    <circle cx="382" cy="72" r="38" stroke="#A7F3D0" strokeOpacity="0.2" strokeWidth="1" strokeDasharray="4 6" />
                    <path d="M 352 72 L 382 42 L 412 72 L 382 102 Z" stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="1" />
                </svg>

                {/* Liquid Glassmorphism Surface Layer */}
                <div
                    className="relative h-full p-7 flex flex-col justify-between bg-white/[0.08] backdrop-blur-xl border border-white/25 rounded-[28px]"
                    style={{
                        boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.45), inset 0 -1px 1px rgba(255,255,255,0.12)',
                    }}
                >
                    {/* Dynamic specular shine */}
                    <div
                        className="pointer-events-none absolute inset-0 rounded-[28px] transition-opacity duration-300"
                        style={{
                            opacity: tilt.hovering ? 1 : 0.35,
                            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0.04) 38%, transparent 70%)`,
                        }}
                    />

                    {/* Card Top Row: Badge + 3D Vector Chip & Contactless */}
                    <div
                        className="relative flex items-center justify-between"
                        style={{ transform: 'translateZ(20px)' }}
                    >
                        <span className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-md border border-white/25 px-3 py-1 text-[11px] font-medium text-white">
                            <Wallet size={13} className="text-[#A7F3D0]" />
                            Available balance
                        </span>

                        <div className="flex items-center gap-2.5">
                            {/* Vector EMV Chip */}
                            <svg width="34" height="24" viewBox="0 0 34 24" fill="none" aria-hidden="true">
                                <rect
                                    x="0.75"
                                    y="0.75"
                                    width="32.5"
                                    height="22.5"
                                    rx="4.5"
                                    fill="#FFFFFF"
                                    fillOpacity="0.22"
                                    stroke="#FFFFFF"
                                    strokeOpacity="0.45"
                                    strokeWidth="1.2"
                                />
                                <line x1="11" y1="1" x2="11" y2="23" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1" />
                                <line x1="23" y1="1" x2="23" y2="23" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1" />
                                <line x1="1" y1="12" x2="11" y2="12" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1" />
                                <line x1="23" y1="12" x2="33" y2="12" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1" />
                            </svg>
                            <Wifi size={16} className="text-white/70 rotate-90" />
                        </div>
                    </div>

                    {/* Floating Balance Display */}
                    <div className="relative my-5" style={{ transform: 'translateZ(28px)' }}>
                        <p className="text-3xl sm:text-[38px] font-semibold tracking-tight tabular-nums text-white drop-shadow-xs">
                            {loading ? '—' : formatMoney(balance)}
                        </p>
                    </div>

                    {/* Card Footer Metadata */}
                    <div
                        className="relative pt-4 border-t border-white/20 flex items-center justify-between text-xs text-white/85"
                        style={{ transform: 'translateZ(16px)' }}
                    >
                        <div>
                            <p className="text-[10px] uppercase tracking-wider text-white/60">Currency</p>
                            <p className="font-medium mt-0.5">{currency}</p>
                        </div>
                        <div className="text-center">
                            <p className="text-[10px] uppercase tracking-wider text-white/60">Transactions</p>
                            <p className="font-medium mt-0.5">{transactionCount}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] uppercase tracking-wider text-white/60">Network</p>
                            <p className="font-semibold tracking-tight mt-0.5">Pillar Trade</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
