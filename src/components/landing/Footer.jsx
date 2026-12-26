import { useLayoutEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import AnimatedText from '@/components/landing/AnimatedText';

gsap.registerPlugin(ScrollTrigger);

export default function Footer() {
    const footerRef = useRef(null);
    const cardTiltRef = useRef(null);
    const glareRef = useRef(null);

    const handleMouseMove = useCallback((e) => {
        if (!cardTiltRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;

        gsap.to(cardTiltRef.current, {
            rotateY: px * 4.5,
            rotateX: -py * 3.5,
            duration: 0.55,
            ease: 'power3.out',
            transformPerspective: 1400,
        });

        if (glareRef.current) {
            gsap.to(glareRef.current, {
                x: px * 90,
                y: py * 55,
                opacity: 0.55,
                duration: 0.55,
                ease: 'power3.out',
            });
        }
    }, []);

    const handleMouseLeave = useCallback(() => {
        if (!cardTiltRef.current) return;
        gsap.to(cardTiltRef.current, {
            rotateY: 0,
            rotateX: 0,
            duration: 0.7,
            ease: 'power3.out',
            transformPerspective: 1400,
        });

        if (glareRef.current) {
            gsap.to(glareRef.current, {
                x: 0,
                y: 0,
                opacity: 0.25,
                duration: 0.7,
                ease: 'power3.out',
            });
        }
    }, []);

    useLayoutEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const ctx = gsap.context(() => {
            // Merge-together entrance as FAQ breaks apart
            const mergeTl = gsap.timeline({
                scrollTrigger: {
                    trigger: footerRef.current,
                    start: 'top 95%',
                    end: 'top 38%',
                    scrub: 0.75,
                },
            });

            mergeTl
                .fromTo(
                    '.footer-card',
                    { y: 50, scale: 0.94, autoAlpha: 0 },
                    { y: 0, scale: 1, autoAlpha: 1, ease: 'none' },
                    0,
                )
                .fromTo(
                    '.footer-merge-left',
                    { x: -80, autoAlpha: 0 },
                    { x: 0, autoAlpha: 1, ease: 'none' },
                    0.08,
                )
                .fromTo(
                    '.footer-merge-right',
                    { x: 80, autoAlpha: 0 },
                    { x: 0, autoAlpha: 1, ease: 'none' },
                    0.08,
                )
                .fromTo(
                    '.footer-divider',
                    { scaleX: 0, transformOrigin: 'left center' },
                    { scaleX: 1, ease: 'none' },
                    0.18,
                )
                .fromTo(
                    '.footer-col',
                    { y: 32, autoAlpha: 0 },
                    { y: 0, autoAlpha: 1, stagger: 0.08, ease: 'none' },
                    0.22,
                );
        }, footerRef);

        return () => ctx.revert();
    }, []);

    return (
        <section ref={footerRef} className="px-4 sm:px-6 lg:px-8 pb-10 bg-transparent border-t border-slate-200/80 pt-10 overflow-hidden">
            <div
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                className="max-w-7xl mx-auto relative [perspective:1400px]"
            >
                <div
                    ref={cardTiltRef}
                    className="relative [transform-style:preserve-3d] will-change-transform"
                >
                    {/* 3D Vector Depth Plate behind the glass footer */}
                    <div
                        aria-hidden="true"
                        className="absolute inset-0 rounded-[28px] border border-[#24B36B]/25 bg-gradient-to-br from-[#55DB9C]/12 via-transparent to-[#24B36B]/10 pointer-events-none"
                        style={{ transform: 'translate3d(10px, 12px, -28px)' }}
                    />
                    <div
                        aria-hidden="true"
                        className="absolute inset-0 rounded-[28px] border border-dashed border-[#24B36B]/20 pointer-events-none"
                        style={{ transform: 'translate3d(-8px, -8px, -16px)' }}
                    />

                    <div
                        className="footer-card relative overflow-hidden bg-white/65 backdrop-blur-2xl border border-[#24B36B]/25 ring-1 ring-white/80 rounded-[28px] px-8 py-12 sm:p-14 lg:p-20 flex flex-col shadow-[0_24px_60px_-20px_rgba(36,179,107,0.16)] will-change-transform"
                        style={{ transform: 'translateZ(12px)' }}
                    >
                        {/* Ambient glassmint orbs + dynamic specular sheen */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-28 -right-24 w-80 h-80 rounded-full bg-[#55DB9C]/20 blur-3xl"
                        />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -bottom-28 -left-24 w-80 h-80 rounded-full bg-[#24B36B]/15 blur-3xl"
                        />
                        <div
                            ref={glareRef}
                            aria-hidden="true"
                            className="pointer-events-none absolute -inset-24 opacity-25 bg-gradient-to-br from-white/70 via-transparent to-[#55DB9C]/10"
                        />

                        {/* Subtle 3D Vector Geometry Overlay */}
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 1200 420"
                            className="pointer-events-none absolute inset-0 w-full h-full opacity-45"
                            preserveAspectRatio="xMidYMid slice"
                            fill="none"
                        >
                            <path d="M 36 62 V 32 H 66" stroke="#24B36B" strokeOpacity="0.35" strokeWidth="1.4" strokeLinecap="round" />
                            <path d="M 1164 358 V 388 H 1134" stroke="#24B36B" strokeOpacity="0.35" strokeWidth="1.4" strokeLinecap="round" />
                            <circle cx="1115" cy="76" r="26" stroke="#55DB9C" strokeOpacity="0.35" strokeWidth="1.2" />
                            <circle cx="1115" cy="76" r="5" fill="#24B36B" fillOpacity="0.3" />
                            <rect x="74" y="328" width="22" height="22" rx="6" stroke="#24B36B" strokeOpacity="0.28" strokeWidth="1.2" transform="rotate(14 85 339)" />
                        </svg>

                        {/* Top Section: CTA */}
                        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-10">
                    <div className="footer-merge-left will-change-transform">
                        <AnimatedText
                            as="h2"
                            text="Run your supply chain better."
                            className="text-5xl sm:text-6xl font-bold text-slate-950 max-w-md tracking-tight leading-[1.05]"
                            style={{ fontFamily: "'Geist', 'Inter', system-ui, sans-serif" }}
                        />
                    </div>

                    <div className="footer-merge-right flex flex-col sm:flex-row items-start sm:items-center gap-6 sm:gap-8 w-full lg:w-auto will-change-transform">
                        <Link
                            to="/signup"
                            className="group inline-flex items-center gap-2.5 text-[#1D955A] hover:text-slate-950 font-bold text-base tracking-tight transition-colors"
                        >
                            <span>Register Your Business Free</span>
                            <ArrowRight
                                size={18}
                                strokeWidth={2.25}
                                className="transition-transform duration-300 group-hover:translate-x-1"
                            />
                        </Link>
                        <a
                            href="mailto:hello@pillartrade.com"
                            className="group inline-flex items-center gap-2 text-slate-700 hover:text-[#1D955A] font-semibold text-base tracking-tight transition-colors"
                        >
                            <span>Talk to the team</span>
                            <ArrowUpRight
                                size={17}
                                strokeWidth={2}
                                className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            />
                        </a>
                    </div>
                </div>

                {/* Divider */}
                <div className="footer-divider relative z-10 h-px w-full bg-[#24B36B]/15 my-16 lg:my-20"></div>

                {/* Middle Section: Links Grid */}
                <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-12 lg:gap-8">
                    {/* Contact */}
                    <div className="footer-col will-change-transform">
                        <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#1D955A] mb-6">Contact</h4>
                        <div className="space-y-4">
                            <a href="mailto:hello@pillartrade.com" className="block text-slate-900 font-bold text-sm hover:text-[#1D955A] transition-colors">
                                hello@pillartrade.com
                            </a>
                            <p className="text-slate-600 font-semibold text-sm leading-relaxed">
                                Lagos, Nigeria
                                <br />
                                Victoria Island, 101241
                            </p>
                        </div>
                    </div>

                    {/* Explore */}
                    <div className="footer-col will-change-transform">
                        <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#1D955A] mb-6">Explore</h4>
                        <div className="space-y-4">
                            <Link to="/" className="block text-slate-700 text-sm font-medium hover:text-slate-950 transition-colors">Home</Link>
                            <a href="#features" className="block text-slate-700 text-sm font-medium hover:text-slate-950 transition-colors">Features</a>
                            <a href="#faq" className="block text-slate-700 text-sm font-medium hover:text-slate-950 transition-colors">FAQ</a>
                            <a
                                href="https://pillar.africa"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center text-slate-700 text-sm font-medium hover:opacity-80 transition-opacity"
                                aria-label="Pillar"
                            >
                                <img src="/images/pillar-wordmark.svg" alt="Pillar" className="h-3.5 w-auto" />
                            </a>
                            <a
                                href="https://kobo.pillar.africa"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-slate-700 text-sm font-medium hover:text-emerald-600 transition-colors"
                            >
                                <span>Kobo by</span>
                                <img src="/images/pillar-wordmark.svg" alt="Pillar" className="h-3.5 w-auto" />
                            </a>
                        </div>
                    </div>

                    {/* Socials */}
                    <div className="footer-col will-change-transform">
                        <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#1D955A] mb-6">Socials</h4>
                        <div className="flex gap-4">
                            <a href="#" className="w-10 h-10 rounded-full border border-[#24B36B]/30 bg-white flex items-center justify-center hover:bg-[#F0FDF4] hover:border-[#24B36B] transition-all text-[#1D955A]">
                                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                                </svg>
                            </a>
                            <a href="#" className="w-10 h-10 rounded-full border border-[#24B36B]/30 bg-white flex items-center justify-center hover:bg-[#F0FDF4] hover:border-[#24B36B] transition-all text-[#1D955A]">
                                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                                </svg>
                            </a>
                        </div>
                    </div>
                </div>

                {/* Bottom Section */}
                <div className="relative z-10 mt-20 pt-8 border-t border-slate-200/80 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <p className="text-slate-500 text-xs font-medium">
                        © 2026 Pillar Trade Ltd. All rights reserved.
                    </p>
                    <div className="flex items-center gap-6">
                        <a href="#" className="text-slate-500 hover:text-slate-900 text-xs font-medium transition-colors">Privacy Policy</a>
                        <a href="#" className="text-slate-500 hover:text-slate-900 text-xs font-medium transition-colors">Terms of Service</a>
                    </div>
                </div>

                    </div>
                </div>
            </div>
        </section>
    );
}
