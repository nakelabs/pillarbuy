import { useState, useEffect, useLayoutEffect, useCallback, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import AnimatedText from '@/components/landing/AnimatedText';
import CartTabSwitcher from '@/components/landing/CartTabSwitcher';

gsap.registerPlugin(ScrollTrigger);

const tabs = ['Wholesaler', 'Distributor'];

const slides = [
    { src: '/images/image1.jpeg', fit: 'contain', pos: 'center', bg: '#f8f8f8' },
    { src: '/images/image2.jpeg', fit: 'cover',   pos: 'top',    bg: '#fff'    },
    { src: '/images/image3.jpeg', fit: 'cover',   pos: 'top',    bg: '#fff'    },
    { src: '/images/image4.jpeg', fit: 'cover',   pos: 'top',    bg: '#fff'    },
    { src: '/images/image5.jpeg', fit: 'cover',   pos: 'top',    bg: '#fff'    },
    { src: '/images/image6.jpeg', fit: 'cover',   pos: 'center', bg: '#fff'    },
    { src: '/images/image7.jpeg', fit: 'cover',   pos: 'top',    bg: '#fff'    },
];

const SLIDE_DURATION = 3000; // ms per slide

function PhoneSlideshow() {
    const [current, setCurrent] = useState(0);
    const [prev, setPrev] = useState(null);
    const [progress, setProgress] = useState(0);

    const goTo = useCallback((index) => {
        setPrev(current);
        setCurrent(index);
        setProgress(0);
    }, [current]);

    const next = useCallback(() => {
        goTo((current + 1) % slides.length);
    }, [current, goTo]);

    const back = useCallback(() => {
        goTo((current - 1 + slides.length) % slides.length);
    }, [current, goTo]);

    // Auto-advance
    useEffect(() => {
        const interval = setInterval(() => {
            setCurrent(c => {
                setPrev(c);
                setProgress(0);
                return (c + 1) % slides.length;
            });
        }, SLIDE_DURATION);
        return () => clearInterval(interval);
    }, []);

    // Progress bar
    useEffect(() => {
        const start = performance.now();
        let raf;
        const tick = (now) => {
            const elapsed = now - start;
            setProgress(Math.min((elapsed / SLIDE_DURATION) * 100, 100));
            if (elapsed < SLIDE_DURATION) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [current]);

    return (
        <div className="relative w-full h-full select-none">
            {/* Slide images with crossfade */}
            {slides.map((slide, i) => (
                <img
                    key={slide.src}
                    src={slide.src}
                    alt={`App screen ${i + 1}`}
                    className="absolute inset-0 w-full h-full"
                    style={{
                        objectFit: slide.fit,
                        objectPosition: slide.pos,
                        background: slide.bg,
                        opacity: i === current ? 1 : 0,
                        transition: 'opacity 0.7s ease-in-out',
                        zIndex: i === current ? 2 : i === prev ? 1 : 0,
                    }}
                    draggable={false}
                />
            ))}

            {/* Progress strips */}
            <div className="absolute top-10 left-3.5 right-3.5 z-20 flex gap-1">
                {slides.map((_, i) => (
                    <div key={i} className="flex-1 h-[2px] rounded-full overflow-hidden bg-slate-900/15 backdrop-blur-sm">
                        <div
                            className="h-full bg-slate-900/80 rounded-full"
                            style={{
                                width: i < current ? '100%' : i === current ? `${progress}%` : '0%',
                                transition: i === current ? 'none' : 'width 0.3s ease',
                            }}
                        />
                    </div>
                ))}
            </div>

            {/* Prev / Next tap zones — invisible but clickable */}
            <button
                onClick={back}
                aria-label="Previous slide"
                className="absolute left-0 top-0 w-1/3 h-full z-10 rounded-full cursor-pointer focus:outline-none"
            />
            <button
                onClick={next}
                aria-label="Next slide"
                className="absolute right-0 top-0 w-1/3 h-full z-10 rounded-full cursor-pointer focus:outline-none"
            />

            {/* Dot indicators */}
            <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-[5px] z-10">
                {slides.map((_, i) => (
                    <button
                        key={i}
                        onClick={() => goTo(i)}
                        aria-label={`Go to slide ${i + 1}`}
                        className="rounded-full focus:outline-none"
                        style={{
                            width: i === current ? 18 : 6,
                            height: 6,
                            borderRadius: 9999,
                            background: i === current ? '#0f172a' : 'rgba(15,23,42,0.28)',
                            transition: 'all 0.35s ease',
                            border: 'none',
                            padding: 0,
                            cursor: 'pointer',
                        }}
                    />
                ))}
            </div>
        </div>
    );
}

const tabContent = {
    Wholesaler: {
        headline: 'Everything wholesalers need, without the usual friction.',
        description: 'Invite distributors, make secure payments, receive order updates, and stay connected with your supply chain all from one app that feels simple and familiar.',
        bullets: [
            'Browse and compare distributor prices instantly',
            'Pay with bank transfer escrow-protected',
            'Real-time order tracking and status updates',
            'Order history and quick re-order in seconds',
            'Emergency escalation when something needs attention',
        ],
    },
    Distributor: {
        headline: 'Run your distribution business like a pro.',
        description: 'Manage incoming orders, track deliveries, and get paid instantly when goods are confirmed. Built for Nigerian distributors at scale.',
        bullets: [
            'Dashboard with live order and revenue overview',
            'Automated payment reconciliation',
            'Driver dispatch and delivery confirmation',
            'Inventory sync and low-stock alerts',
            'Verified wholesaler network access',
        ],
    },
};

export default function Features() {
    const [activeTab, setActiveTab] = useState('Wholesaler');
    const [hasSwitchedTab, setHasSwitchedTab] = useState(false);
    const content = tabContent[activeTab];
    const sectionRef = useRef(null);
    const tabsExitRef = useRef(null);
    const copyExitRef = useRef(null);
    const copyRef = useRef(null);
    const phoneExitRef = useRef(null);
    const phoneParallaxRef = useRef(null);
    const phoneTiltRef = useRef(null);
    const phoneGlareRef = useRef(null);
    const isFirstRender = useRef(true);

    useLayoutEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const ctx = gsap.context(() => {
            // Merge-together entrance scrubbed to scroll (syncs with Hero splitting apart)
            const mergeTl = gsap.timeline({
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: 'top 95%',
                    end: 'top 25%',
                    scrub: 0.65,
                },
            });

            mergeTl
                .fromTo(
                    '.features-tabs',
                    { y: -32, scale: 0.9, autoAlpha: 0 },
                    { y: 0, scale: 1, autoAlpha: 1, ease: 'none' },
                    0,
                )
                .fromTo(
                    '.features-copy',
                    { x: -110, y: 40, rotate: -3, autoAlpha: 0 },
                    { x: 0, y: 0, rotate: 0, autoAlpha: 1, ease: 'none' },
                    0,
                )
                .fromTo(
                    '.features-phone',
                    { x: 120, y: 50, rotate: 8, scale: 0.9, autoAlpha: 0 },
                    { x: 0, y: 0, rotate: 0, scale: 1, autoAlpha: 1, ease: 'none' },
                    0,
                );

            // Scrubbed scroll tilt & parallax on phone mockup + subtle depth on copy
            if (phoneParallaxRef.current) {
                gsap.fromTo(
                    phoneParallaxRef.current,
                    { y: 36, rotate: -6 },
                    {
                        y: -28,
                        rotate: 1.5,
                        ease: 'none',
                        scrollTrigger: {
                            trigger: sectionRef.current,
                            start: 'top bottom',
                            end: 'bottom top',
                            scrub: 0.9,
                        },
                    },
                );
            }

            if (copyRef.current) {
                gsap.fromTo(
                    copyRef.current,
                    { y: 18 },
                    {
                        y: -14,
                        ease: 'none',
                        scrollTrigger: {
                            trigger: sectionRef.current,
                            start: 'top bottom',
                            end: 'bottom top',
                            scrub: 0.9,
                        },
                    },
                );
            }

            // Subtle resting 3D vector tilt (no vertical bounce)
            if (phoneTiltRef.current) {
                gsap.set(phoneTiltRef.current, {
                    rotateY: -7,
                    rotateX: 3,
                    transformPerspective: 1100,
                    transformStyle: 'preserve-3d',
                });
            }

            // Break-apart exit as you scroll past Features
            const breakTl = gsap.timeline({
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: 'center top',
                    end: 'bottom top',
                    scrub: 0.65,
                },
            });

            breakTl
                .to(
                    tabsExitRef.current,
                    {
                        y: -65,
                        scale: 0.9,
                        autoAlpha: 0,
                        ease: 'none',
                    },
                    0,
                )
                .to(
                    copyExitRef.current,
                    {
                        x: -140,
                        y: -35,
                        rotate: -3,
                        autoAlpha: 0,
                        ease: 'none',
                    },
                    0,
                )
                .to(
                    phoneExitRef.current,
                    {
                        x: 150,
                        y: -25,
                        rotate: 8,
                        scale: 0.92,
                        autoAlpha: 0,
                        ease: 'none',
                    },
                    0,
                );
        }, sectionRef);

        return () => ctx.revert();
    }, []);

    useLayoutEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const ctx = gsap.context(() => {
            gsap.fromTo(
                '.feature-tab-item',
                { y: 12, autoAlpha: 0 },
                { y: 0, autoAlpha: 1, duration: 0.4, stagger: 0.05, ease: 'power2.out' },
            );
        }, copyRef);

        return () => ctx.revert();
    }, [activeTab]);

    const handlePhoneMouseMove = useCallback((e) => {
        if (!phoneTiltRef.current) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;

        gsap.to(phoneTiltRef.current, {
            rotateY: px * 18 - 4,
            rotateX: -py * 14 + 2,
            duration: 0.45,
            ease: 'power3.out',
            transformPerspective: 1100,
        });

        if (phoneGlareRef.current) {
            gsap.to(phoneGlareRef.current, {
                x: px * 32,
                y: py * 32,
                opacity: 0.45,
                duration: 0.45,
                ease: 'power3.out',
            });
        }
    }, []);

    const handlePhoneMouseLeave = useCallback(() => {
        if (!phoneTiltRef.current) return;
        gsap.to(phoneTiltRef.current, {
            rotateY: -7,
            rotateX: 3,
            duration: 0.65,
            ease: 'power3.out',
            transformPerspective: 1100,
        });

        if (phoneGlareRef.current) {
            gsap.to(phoneGlareRef.current, {
                x: 0,
                y: 0,
                opacity: 0.22,
                duration: 0.65,
                ease: 'power3.out',
            });
        }
    }, []);

    return (
        <section id="features" ref={sectionRef} className="py-20 bg-transparent text-slate-950 relative overflow-hidden">
            {/* Tab Switcher (Cart pushed by person on switch) */}
            <div ref={tabsExitRef} className="will-change-transform">
                <div className="features-tabs flex justify-center mb-16">
                    <CartTabSwitcher
                        tabs={tabs}
                        activeTab={activeTab}
                        onSelect={(tab) => {
                            setHasSwitchedTab(true);
                            setActiveTab(tab);
                        }}
                    />
                </div>
            </div>

            {/* Content: Left text + Right phone mockup */}
            <div className="features-main mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-24">
                    {/* Left: Text Content */}
                    <div ref={copyExitRef} className="flex-1 order-2 lg:order-1 max-w-lg will-change-transform">
                    <div ref={copyRef} className="features-copy">
                        <AnimatedText
                            key={`headline-${activeTab}`}
                            as="h2"
                            text={content.headline}
                            triggerOnMount={hasSwitchedTab}
                            className="text-4xl sm:text-5xl lg:text-[44px] font-black tracking-tight text-slate-950 leading-[1.1] mb-6"
                            style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
                        />
                        <AnimatedText
                            key={`desc-${activeTab}`}
                            as="p"
                            text={content.description}
                            stagger={0.015}
                            duration={0.65}
                            triggerOnMount={hasSwitchedTab}
                            className="feature-tab-item text-slate-600 text-base sm:text-lg font-medium leading-relaxed mb-8"
                            style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
                        />
                        <ul className="space-y-4 mb-10">
                            {content.bullets.map((bullet, i) => (
                                <li key={`${activeTab}-${i}`} className="feature-tab-item flex items-start gap-4">
                                    <span className="mt-1 flex-shrink-0 w-6 h-6 rounded-full border-2 border-[#24B36B] bg-[#24B36B]/10 flex items-center justify-center">
                                        <svg className="w-3 h-3 text-[#1D955A]" viewBox="0 0 12 12" fill="none">
                                            <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    </span>
                                    <span
                                        className="text-slate-800 text-base font-semibold leading-snug"
                                        style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
                                    >
                                        {bullet}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    </div>

                    {/* Right: Phone Mockup */}
                    <div ref={phoneExitRef} className="order-1 lg:order-2 flex-shrink-0 flex justify-center will-change-transform">
                    <div className="features-phone">
                        <div ref={phoneParallaxRef} className="will-change-transform">
                            <div
                                onMouseMove={handlePhoneMouseMove}
                                onMouseLeave={handlePhoneMouseLeave}
                                className="relative py-2 px-4 [perspective:1100px]"
                            >
                                {/* Soft green glow */}
                                <div className="absolute inset-0 -m-8 bg-[#24B36B]/15 rounded-full blur-3xl pointer-events-none"></div>

                                <div
                                    ref={phoneTiltRef}
                                    className="relative [transform-style:preserve-3d] will-change-transform"
                                >
                                    {/* 3D Vector Depth Layer (behind phone) */}
                                    <div
                                        aria-hidden="true"
                                        className="absolute inset-0 rounded-[46px] border border-[#24B36B]/30 bg-gradient-to-br from-[#55DB9C]/12 via-white/40 to-[#24B36B]/10 pointer-events-none"
                                        style={{ transform: 'translate3d(18px, 18px, -42px)' }}
                                    />
                                    <div
                                        aria-hidden="true"
                                        className="absolute inset-0 rounded-[46px] border border-dashed border-[#24B36B]/25 pointer-events-none"
                                        style={{ transform: 'translate3d(-14px, -12px, -24px)' }}
                                    />

                                    {/* 3D Vector Accent SVG (floating wireframe geometry) */}
                                    <svg
                                        aria-hidden="true"
                                        viewBox="0 0 320 600"
                                        className="absolute -inset-6 w-[calc(100%+48px)] h-[calc(100%+48px)] pointer-events-none opacity-65"
                                        style={{ transform: 'translateZ(-18px)' }}
                                        fill="none"
                                    >
                                        <circle cx="28" cy="72" r="14" stroke="#24B36B" strokeOpacity="0.35" strokeWidth="1.2" />
                                        <circle cx="28" cy="72" r="4" fill="#55DB9C" fillOpacity="0.55" />
                                        <path d="M276 48 L304 48 L304 76" stroke="#24B36B" strokeOpacity="0.4" strokeWidth="1.4" strokeLinecap="round" />
                                        <path d="M16 530 L16 558 L44 558" stroke="#24B36B" strokeOpacity="0.4" strokeWidth="1.4" strokeLinecap="round" />
                                        <rect x="268" y="492" width="26" height="26" rx="7" stroke="#55DB9C" strokeOpacity="0.5" strokeWidth="1.3" transform="rotate(14 281 505)" />
                                    </svg>

                                    {/* Realistic Modern Smartphone Chassis */}
                                    <div
                                        className="relative w-[252px] h-[518px] sm:w-[276px] sm:h-[568px] rounded-[46px] p-[2px] bg-gradient-to-b from-slate-600/80 via-slate-800 to-slate-700/90 shadow-[0_32px_68px_-16px_rgba(15,23,42,0.3),0_0_0_1px_rgba(15,23,42,0.08)]"
                                        style={{ transform: 'translateZ(20px)' }}
                                    >
                                        {/* Hardware Side Buttons */}
                                        <div className="absolute top-[86px] -left-[3px] w-[3px] h-5 bg-slate-700 rounded-l-sm shadow-sm"></div>
                                        <div className="absolute top-[122px] -left-[3px] w-[3px] h-10 bg-slate-700 rounded-l-sm shadow-sm"></div>
                                        <div className="absolute top-[170px] -left-[3px] w-[3px] h-10 bg-slate-700 rounded-l-sm shadow-sm"></div>
                                        <div className="absolute top-[138px] -right-[3px] w-[3px] h-14 bg-slate-700 rounded-r-sm shadow-sm"></div>

                                        {/* Inner Black Display Bezel */}
                                        <div className="relative w-full h-full bg-[#090A0D] rounded-[44px] p-[9px]">
                                            {/* Inner Screen */}
                                            <div className="relative w-full h-full bg-white rounded-[36px] overflow-hidden ring-1 ring-white/10">
                                                {/* Subtle 3D Glass Sheen */}
                                                <div
                                                    ref={phoneGlareRef}
                                                    aria-hidden="true"
                                                    className="pointer-events-none absolute -inset-12 z-20 opacity-20 bg-gradient-to-br from-white/50 via-transparent to-transparent"
                                                />

                                                {/* Status Bar + Dynamic Island */}
                                                <div className="absolute top-0 inset-x-0 h-9 px-5 flex items-center justify-between z-30 pointer-events-none select-none">
                                                    <span className="text-[10px] font-semibold tracking-tight text-slate-900/90">
                                                        9:41
                                                    </span>

                                                    {/* Dynamic Island */}
                                                    <div className="w-[74px] h-[21px] bg-[#090A0D] rounded-full flex items-center justify-end px-2 shadow-inner">
                                                        <div className="w-2 h-2 rounded-full bg-[#1a1d28] ring-1 ring-white/10 flex items-center justify-center">
                                                            <div className="w-[3px] h-[3px] rounded-full bg-[#38bdf8]/40"></div>
                                                        </div>
                                                    </div>

                                                    {/* Signal + Battery */}
                                                    <div className="flex items-center gap-1.5 text-slate-900/85">
                                                        <div className="flex items-end gap-[1.5px] h-2.5">
                                                            <span className="w-[2px] h-1 bg-current rounded-[0.5px]" />
                                                            <span className="w-[2px] h-1.5 bg-current rounded-[0.5px]" />
                                                            <span className="w-[2px] h-2 bg-current rounded-[0.5px]" />
                                                            <span className="w-[2px] h-2.5 bg-current rounded-[0.5px]" />
                                                        </div>
                                                        <div className="w-[16px] h-[9px] rounded-[2.5px] border border-current/70 p-[1.5px] flex items-center">
                                                            <div className="w-full h-full bg-current rounded-[1px]" />
                                                        </div>
                                                    </div>
                                                </div>

                                                <PhoneSlideshow />

                                                {/* Bottom Home Indicator */}
                                                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-24 h-[3.5px] rounded-full bg-slate-900/25 z-30 pointer-events-none" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
