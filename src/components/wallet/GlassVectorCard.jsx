import React, { useRef, useState } from 'react';

/**
 * Light-mode 3D vector + liquid-glass card wrapper for wallet action panels.
 * Uses gentle tilt so inputs and buttons stay comfortable to interact with.
 */
export default function GlassVectorCard({ children, className = '' }) {
    const cardRef = useRef(null);
    const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });

    const handleMouseMove = (e) => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const el = cardRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        setTilt({
            rx: (0.5 - py) * 5,
            ry: (px - 0.5) * 6,
            gx: px * 100,
            gy: py * 100,
            hovering: true,
        });
    };

    const handleMouseLeave = () => {
        setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovering: false });
    };

    return (
        <div style={{ perspective: '1000px' }} className="h-full">
            <div
                ref={cardRef}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                style={{
                    transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                    transformStyle: 'preserve-3d',
                    transition: tilt.hovering ? 'transform 140ms ease-out' : 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className={`relative h-full rounded-[24px] overflow-hidden border border-[#24B36B]/20 bg-gradient-to-br from-white via-[#F9FEFB] to-[#EEFBF4] shadow-[0_14px_34px_-14px_rgba(20,83,45,0.14),inset_0_1px_0_rgba(255,255,255,0.95)] ${className}`}
            >
                {/* Soft liquid mint aura */}
                <div className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full bg-[#55DB9C]/25 blur-2xl" />
                <div className="pointer-events-none absolute -bottom-12 -left-10 w-40 h-40 rounded-full bg-[#24B36B]/12 blur-2xl" />

                {/* 3D Vector Geometry Overlay */}
                <svg
                    className="pointer-events-none absolute inset-0 w-full h-full"
                    viewBox="0 0 360 280"
                    preserveAspectRatio="xMidYMid slice"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <defs>
                        <linearGradient id="lightGlassWave" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#24B36B" stopOpacity="0.1" />
                            <stop offset="100%" stopColor="#55DB9C" stopOpacity="0.02" />
                        </linearGradient>
                    </defs>
                    <path
                        d="M -20 220 C 70 165, 190 250, 380 140 L 380 300 L -20 300 Z"
                        fill="url(#lightGlassWave)"
                    />
                    <circle cx="310" cy="48" r="42" stroke="#24B36B" strokeOpacity="0.12" strokeWidth="1" />
                    <circle cx="310" cy="48" r="26" stroke="#1D955A" strokeOpacity="0.14" strokeWidth="1" strokeDasharray="3 5" />
                    <path d="M 288 48 L 310 26 L 332 48 L 310 70 Z" stroke="#24B36B" strokeOpacity="0.12" strokeWidth="1" />
                </svg>

                {/* Dynamic pointer specular highlight */}
                <div
                    className="pointer-events-none absolute inset-0 rounded-[24px] transition-opacity duration-300"
                    style={{
                        opacity: tilt.hovering ? 1 : 0,
                        background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.65) 0%, rgba(85,219,156,0.08) 38%, transparent 70%)`,
                    }}
                />

                {/* Glassmorphic content layer */}
                <div className="relative z-10 h-full p-5 sm:p-6 backdrop-blur-[2px]">
                    {children}
                </div>
            </div>
        </div>
    );
}
