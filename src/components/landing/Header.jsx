import { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { Plus, ArrowRight } from 'lucide-react';

const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'features', label: 'Features' },
    { id: 'how-it-works', label: 'How It Works' },
    { id: 'kobo', label: 'Kobo' },
    { id: 'faq', label: 'FAQ' },
];

export default function Header() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [scrolledMenuOpen, setScrolledMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);

    const barRef = useRef(null);
    const floatingRef = useRef(null);
    const plusIconRef = useRef(null);
    const popoverRef = useRef(null);

    useLayoutEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const ctx = gsap.context(() => {
            gsap.from('.header-reveal', {
                y: -14,
                autoAlpha: 0,
                duration: 0.65,
                stagger: 0.08,
                ease: 'power3.out',
            });
        }, barRef);

        return () => ctx.revert();
    }, []);

    useEffect(() => {
        const handleScroll = () => {
            const scrolled = window.scrollY > 80;
            setIsScrolled((prev) => {
                if (prev !== scrolled && !scrolled) {
                    setScrolledMenuOpen(false);
                }
                return scrolled;
            });
            if (scrolled) {
                setMobileMenuOpen(false);
            }
        };

        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Animate floating [+][SIGN UP] pill entrance/exit
    useLayoutEffect(() => {
        if (!floatingRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        if (isScrolled) {
            gsap.fromTo(
                floatingRef.current,
                { y: -16, scale: 0.92, autoAlpha: 0 },
                { y: 0, scale: 1, autoAlpha: 1, duration: 0.4, ease: 'back.out(1.6)' },
            );
        } else {
            gsap.to(floatingRef.current, {
                y: -12,
                scale: 0.94,
                autoAlpha: 0,
                duration: 0.25,
                ease: 'power2.in',
            });
        }
    }, [isScrolled]);

    // Rotate + icon to × and animate popover
    useLayoutEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        if (plusIconRef.current) {
            gsap.to(plusIconRef.current, {
                rotate: scrolledMenuOpen ? 45 : 0,
                duration: 0.3,
                ease: 'power2.out',
            });
        }

        if (scrolledMenuOpen && popoverRef.current) {
            gsap.fromTo(
                popoverRef.current,
                { y: -8, scale: 0.96, autoAlpha: 0 },
                { y: 0, scale: 1, autoAlpha: 1, duration: 0.28, ease: 'power3.out' },
            );
        }
    }, [scrolledMenuOpen]);

    // Close floating menu when clicking outside
    useEffect(() => {
        if (!scrolledMenuOpen) return;
        const handleOutside = (e) => {
            if (floatingRef.current && !floatingRef.current.contains(e.target)) {
                setScrolledMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleOutside);
        return () => document.removeEventListener('mousedown', handleOutside);
    }, [scrolledMenuOpen]);

    const scrollTo = (id) => {
        const el = document.getElementById(id);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
        } else {
            window.location.href = `/#${id}`;
        }
        setMobileMenuOpen(false);
        setScrolledMenuOpen(false);
    };

    return (
        <>
            {/* Top-of-page Full Header */}
            <header
                ref={barRef}
                className={`fixed top-0 z-40 w-full py-5 bg-transparent transition-all duration-300 ${
                    isScrolled
                        ? '-translate-y-full opacity-0 pointer-events-none'
                        : 'translate-y-0 opacity-100'
                }`}
            >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center justify-between">
                    {/* Logo */}
                    <div className="header-reveal flex items-center z-10">
                        <Link to="/" className="flex items-center gap-2 hover:opacity-85 transition-opacity">
                            <span className="text-xl sm:text-2xl font-black tracking-tight text-slate-950">
                                Pillar Trade
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                by
                                <img src="/images/pillar-wordmark.svg" alt="Pillar" className="h-4 w-auto" />
                            </span>
                        </Link>
                    </div>

                    {/* Pill Navigation (Home, Features, FAQ) */}
                    <nav
                        className="header-reveal hidden md:flex items-center gap-1 bg-[#F0FDF4] border border-[#24B36B]/20 rounded-full px-3 py-1.5"
                        style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
                    >
                        <button
                            onClick={() => scrollTo('home')}
                            className="px-5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider text-slate-700 hover:text-[#1D955A] hover:bg-white transition-all cursor-pointer"
                        >
                            Home
                        </button>
                        <button
                            onClick={() => scrollTo('features')}
                            className="px-5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider text-slate-700 hover:text-[#1D955A] hover:bg-white transition-all cursor-pointer"
                        >
                            Features
                        </button>
                        <button
                            onClick={() => scrollTo('faq')}
                            className="px-5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider text-slate-700 hover:text-[#1D955A] hover:bg-white transition-all cursor-pointer"
                        >
                            FAQ
                        </button>
                    </nav>

                    {/* CTA Action Links */}
                    <div
                        className="header-reveal hidden md:flex items-center gap-5 z-10"
                        style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
                    >
                        <Link
                            to="/login"
                            className="text-xs font-bold uppercase tracking-wider text-slate-600 hover:text-slate-950 transition-colors"
                        >
                            Log In
                        </Link>
                        <Link
                            to="/signup"
                            className="group inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1D955A] hover:text-slate-950 transition-colors"
                        >
                            <span>Get Started</span>
                            <ArrowRight
                                size={14}
                                strokeWidth={2.25}
                                className="transition-transform duration-300 group-hover:translate-x-0.5"
                            />
                        </Link>
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="header-reveal md:hidden flex items-center justify-center w-10 h-10 rounded-full bg-slate-100 border border-slate-200 text-slate-900"
                        aria-label="Toggle Menu"
                    >
                        <span className="material-symbols-outlined text-xl">
                            {mobileMenuOpen ? 'close' : 'menu'}
                        </span>
                    </button>
                </div>

                {/* Mobile Menu Modal */}
                {mobileMenuOpen && (
                    <div
                        className="md:hidden absolute top-20 left-4 right-4 bg-white/95 backdrop-blur-2xl border border-slate-200 rounded-[28px] p-5 shadow-xl animate-[fadeIn_0.2s_ease-in]"
                        style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
                    >
                        <nav className="flex flex-col gap-2">
                            <button
                                onClick={() => scrollTo('home')}
                                className="px-4 py-3 text-left text-slate-900 font-semibold hover:bg-slate-100 rounded-full transition-all"
                            >
                                Home
                            </button>
                            <button
                                onClick={() => scrollTo('features')}
                                className="px-4 py-3 text-left text-slate-900 font-semibold hover:bg-slate-100 rounded-full transition-all"
                            >
                                Features
                            </button>
                            <button
                                onClick={() => scrollTo('faq')}
                                className="px-4 py-3 text-left text-slate-900 font-semibold hover:bg-slate-100 rounded-full transition-all"
                            >
                                FAQ
                            </button>
                            <div className="border-t border-slate-200 pt-4 mt-2 flex flex-col gap-3">
                                <Link
                                    to="/login"
                                    className="px-4 py-3 text-center text-slate-900 font-bold text-xs uppercase tracking-wider bg-white border border-slate-200 rounded-full hover:bg-slate-50 transition-all"
                                >
                                    Log In
                                </Link>
                                <Link
                                    to="/signup"
                                    className="px-4 py-3 text-center text-white font-bold text-xs uppercase tracking-wider bg-slate-950 rounded-full hover:bg-slate-800 transition-all"
                                >
                                    Get Started
                                </Link>
                            </div>
                        </nav>
                    </div>
                )}
            </header>

            {/* Scrolled Floating Navbar: [+] [SIGN UP] */}
            <div
                ref={floatingRef}
                className={`fixed top-5 right-4 sm:right-8 z-50 flex items-center gap-2 ${
                    isScrolled ? 'pointer-events-auto' : 'pointer-events-none opacity-0 invisible'
                }`}
                style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
            >
                <button
                    type="button"
                    onClick={() => setScrolledMenuOpen((prev) => !prev)}
                    aria-label={scrolledMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                    aria-expanded={scrolledMenuOpen}
                    className="w-11 h-11 rounded-full bg-[#55DB9C] border border-[#1D955A] text-slate-950 flex items-center justify-center shadow-sm hover:brightness-95 active:scale-95 transition-all cursor-pointer"
                >
                    <span ref={plusIconRef} className="inline-flex">
                        <Plus size={18} strokeWidth={2.25} />
                    </span>
                </button>

                <Link
                    to="/signup"
                    className="h-11 px-6 rounded-full bg-[#24B36B] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center shadow-sm hover:bg-[#1D955A] active:scale-95 transition-all"
                >
                    Sign Up
                </Link>

                {/* Quick Navigation Popover */}
                {scrolledMenuOpen && (
                    <div
                        ref={popoverRef}
                        className="absolute top-14 right-0 w-64 rounded-[24px] border border-slate-200 bg-white/95 backdrop-blur-xl p-4 shadow-xl"
                    >
                        <div className="flex items-center gap-2 px-2 pb-3 mb-2 border-b border-slate-100">
                            <span className="text-base font-black tracking-tight text-slate-950">Pillar Trade</span>
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                by
                                <img src="/images/pillar-wordmark.svg" alt="Pillar" className="h-3.5 w-auto" />
                            </span>
                        </div>

                        <nav className="flex flex-col gap-1">
                            {navLinks.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => scrollTo(item.id)}
                                    className="w-full text-left px-3 py-2 rounded-full text-sm font-semibold text-slate-700 hover:text-slate-950 hover:bg-slate-100 transition-colors cursor-pointer"
                                >
                                    {item.label}
                                </button>
                            ))}
                        </nav>

                        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2">
                            <Link
                                to="/login"
                                onClick={() => setScrolledMenuOpen(false)}
                                className="flex-1 text-center py-2.5 rounded-full border border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-800 hover:bg-slate-50 transition-colors"
                            >
                                Log In
                            </Link>
                            <Link
                                to="/signup"
                                onClick={() => setScrolledMenuOpen(false)}
                                className="flex-1 text-center py-2.5 rounded-full bg-slate-950 text-xs font-bold uppercase tracking-wider text-white hover:bg-slate-800 transition-colors"
                            >
                                Sign Up
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
