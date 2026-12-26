import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Search, ShieldCheck, RefreshCw } from 'lucide-react';
import AnimatedText from '@/components/landing/AnimatedText';

gsap.registerPlugin(ScrollTrigger);

const steps = [
    {
        num: '01',
        label: 'Order',
        icon: Search,
        title: 'Compare & Order Direct',
        copy: 'Browse verified distributors, compare carton prices instantly, and place bulk orders without middlemen.',
    },
    {
        num: '02',
        label: 'Escrow',
        icon: ShieldCheck,
        title: 'Pay With Escrow Protection',
        copy: 'Transfer payment securely into escrow. Your money stays protected until your stock arrives as ordered.',
    },
    {
        num: '03',
        label: 'Scale',
        icon: RefreshCw,
        title: 'Confirm Delivery & Reorder',
        copy: 'Verify your delivery to release funds, track your full order history, and reorder fast-moving stock in seconds.',
    },
];

const prefersReducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function HowItWorks() {
    const sectionRef = useRef(null);

    useLayoutEffect(() => {
        if (prefersReducedMotion()) return;

        const ctx = gsap.context(() => {
            // Merge-together entrance scrubbed to scroll (syncs with Features breaking apart)
            const mergeTl = gsap.timeline({
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: 'top 95%',
                    end: 'top 22%',
                    scrub: 0.7,
                },
            });

            mergeTl
                .fromTo(
                    '.hiw-header-item',
                    { y: 36, autoAlpha: 0 },
                    { y: 0, autoAlpha: 1, stagger: 0.08, ease: 'none' },
                    0,
                )
                .fromTo(
                    '.hiw-line',
                    { scaleX: 0, transformOrigin: 'left center' },
                    { scaleX: 1, ease: 'none' },
                    0.05,
                )
                .fromTo(
                    '.hiw-dot',
                    { scale: 0 },
                    { scale: 1, stagger: 0.12, ease: 'none' },
                    0.08,
                )
                .fromTo(
                    '.hiw-card-0',
                    { x: -130, y: 70, rotate: -6, scale: 0.92, autoAlpha: 0 },
                    { x: 0, y: 0, rotate: 0, scale: 1, autoAlpha: 1, ease: 'none' },
                    0.05,
                )
                .fromTo(
                    '.hiw-card-1',
                    { y: 110, scale: 0.88, autoAlpha: 0 },
                    { y: 0, scale: 1, autoAlpha: 1, ease: 'none' },
                    0.08,
                )
                .fromTo(
                    '.hiw-card-2',
                    { x: 130, y: 70, rotate: 6, scale: 0.92, autoAlpha: 0 },
                    { x: 0, y: 0, rotate: 0, scale: 1, autoAlpha: 1, ease: 'none' },
                    0.05,
                )
                .fromTo(
                    '.hiw-icon',
                    { scale: 0.65, rotate: -20, autoAlpha: 0 },
                    { scale: 1, rotate: 0, autoAlpha: 1, stagger: 0.06, ease: 'none' },
                    0.18,
                )
                .fromTo(
                    '.hiw-num',
                    { yPercent: 50, autoAlpha: 0 },
                    { yPercent: 0, autoAlpha: 1, stagger: 0.06, ease: 'none' },
                    0.15,
                );
            // Subtle scrubbed parallax on oversized background step numbers
            gsap.fromTo(
                '.hiw-num-wrap',
                { y: 22 },
                {
                    y: -22,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: 'top bottom',
                        end: 'bottom top',
                        scrub: 1,
                    },
                },
            );

            // Break-apart exit as you scroll past How It Works
            const exitTl = gsap.timeline({
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: '60% top',
                    end: 'bottom top',
                    scrub: 0.7,
                },
            });

            exitTl
                .to('.hiw-exit-0', { x: -110, y: -24, rotate: -4, autoAlpha: 0, ease: 'none' }, 0)
                .to('.hiw-exit-1', { y: -65, scale: 0.92, autoAlpha: 0, ease: 'none' }, 0)
                .to('.hiw-exit-2', { x: 110, y: -24, rotate: 4, autoAlpha: 0, ease: 'none' }, 0);
        }, sectionRef);

        return () => ctx.revert();
    }, []);

    // Hover: lift card, spin icon, and track a soft spotlight under the cursor
    const handleEnter = (e) => {
        if (prefersReducedMotion()) return;
        const card = e.currentTarget;
        gsap.to(card, { y: -6, duration: 0.35, ease: 'power2.out' });
        gsap.to(card.querySelector('.hiw-icon'), { rotate: 8, scale: 1.08, duration: 0.35, ease: 'power2.out' });
        gsap.to(card.querySelector('.hiw-glow'), { autoAlpha: 1, duration: 0.3 });
        gsap.to(card.querySelector('.hiw-arrow'), { x: 4, autoAlpha: 1, duration: 0.3, ease: 'power2.out' });
    };

    const handleLeave = (e) => {
        if (prefersReducedMotion()) return;
        const card = e.currentTarget;
        gsap.to(card, { y: 0, duration: 0.4, ease: 'power2.out' });
        gsap.to(card.querySelector('.hiw-icon'), { rotate: 0, scale: 1, duration: 0.4, ease: 'power2.out' });
        gsap.to(card.querySelector('.hiw-glow'), { autoAlpha: 0, duration: 0.4 });
        gsap.to(card.querySelector('.hiw-arrow'), { x: 0, autoAlpha: 0, duration: 0.3 });
    };

    const handleMove = (e) => {
        if (prefersReducedMotion()) return;
        const card = e.currentTarget;
        const rect = card.getBoundingClientRect();
        gsap.to(card.querySelector('.hiw-glow'), {
            x: e.clientX - rect.left - 160,
            y: e.clientY - rect.top - 160,
            duration: 0.5,
            ease: 'power3.out',
        });
    };

    return (
        <section
            id="how-it-works"
            ref={sectionRef}
            className="py-24 bg-transparent text-slate-950 relative border-t border-slate-200/80"
            style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
        >
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-14 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
                    <div>
                        <div className="hiw-header-item relative inline-flex items-center justify-center w-[168px] h-[47px] pl-3 pr-1 pt-0.5 pb-2.5 select-none">
                            {/* Crisp SVG Shopping Cart Silhouette */}
                            <svg
                                aria-hidden="true"
                                viewBox="0 0 180 50"
                                preserveAspectRatio="xMidYMid meet"
                                className="absolute inset-0 w-full h-full overflow-visible pointer-events-none"
                                fill="none"
                            >
                                {/* Cart basket + continuous handle */}
                                <path
                                    d="M 2 6 H 13 L 22 34 H 164 L 175 10 H 15"
                                    fill="#F0FDF4"
                                    stroke="#24B36B"
                                    strokeOpacity="0.48"
                                    strokeWidth="1.6"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                                {/* Subtle top rim highlight */}
                                <line
                                    x1="17"
                                    y1="13"
                                    x2="171"
                                    y2="13"
                                    stroke="#55DB9C"
                                    strokeOpacity="0.45"
                                    strokeWidth="1.2"
                                    strokeLinecap="round"
                                />
                                {/* Lower chassis rail */}
                                <path
                                    d="M 24 38.5 H 162"
                                    stroke="#24B36B"
                                    strokeOpacity="0.4"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                />
                                {/* Rear wheel */}
                                <circle cx="42" cy="44" r="3.6" fill="#FFFFFF" stroke="#1D955A" strokeWidth="1.6" />
                                <circle cx="42" cy="44" r="1.2" fill="#1D955A" />
                                {/* Front wheel */}
                                <circle cx="144" cy="44" r="3.6" fill="#FFFFFF" stroke="#1D955A" strokeWidth="1.6" />
                                <circle cx="144" cy="44" r="1.2" fill="#1D955A" />
                            </svg>

                            <span className="relative z-10 text-[11px] font-bold uppercase tracking-wider text-[#1D955A]">
                                3 Simple Steps
                            </span>
                        </div>
                        <AnimatedText
                            as="h2"
                            text="How Pillar Trade works."
                            className="mt-4 text-4xl sm:text-5xl font-black tracking-tight text-slate-950 leading-[1.05]"
                        />
                    </div>
                </div>

                {/* Progress connector (desktop) */}
                <div className="relative hidden md:block mb-8 h-3">
                    <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-px bg-[#24B36B]/20" />
                    <div className="hiw-line absolute left-0 right-0 top-1/2 -translate-y-1/2 h-px bg-[#24B36B]" />
                    <div className="absolute inset-0 grid grid-cols-3 gap-5">
                        {steps.map((step) => (
                            <div key={step.num} className="relative">
                                <span className="hiw-dot absolute left-8 top-1/2 -translate-y-1/2 block w-3 h-3 rounded-full bg-[#24B36B] ring-4 ring-[#F0FDF4]" />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {steps.map((step, i) => {
                        const Icon = step.icon;
                        return (
                            <div key={step.num} className={`hiw-exit-${i} will-change-transform`}>
                                <div
                                    onMouseEnter={handleEnter}
                                    onMouseLeave={handleLeave}
                                    onMouseMove={handleMove}
                                    className={`hiw-card hiw-card-${i} group relative h-full overflow-hidden rounded-[28px] border border-slate-200 bg-white p-8 transition-colors duration-300 hover:border-[#24B36B]/45 will-change-transform`}
                                >
                                    {/* Cursor spotlight */}
                                    <div className="hiw-glow pointer-events-none absolute top-0 left-0 w-80 h-80 rounded-full bg-[#24B36B]/[0.06] blur-2xl opacity-0 invisible" />

                                    {/* Oversized step number */}
                                    <div className="hiw-num-wrap pointer-events-none absolute -right-2 -top-4 overflow-hidden">
                                        <span className="hiw-num block text-[120px] font-black leading-none tracking-tighter text-[#24B36B]/[0.1] select-none">
                                            {step.num}
                                        </span>
                                    </div>

                                    <div className="relative flex flex-col h-full">
                                        <div className="flex items-center justify-between">
                                            <div className="hiw-icon flex items-center justify-center w-12 h-12 rounded-2xl border border-[#24B36B]/25 bg-[#F0FDF4] text-[#1D955A]">
                                                <Icon size={22} strokeWidth={1.75} />
                                            </div>
                                        </div>

                                        <span className="mt-8 inline-flex w-fit items-center gap-2 rounded-full border border-[#24B36B]/25 bg-[#F0FDF4] px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#1D955A]">
                                            Step {step.num}
                                            <span className="w-1 h-1 rounded-full bg-[#24B36B]" />
                                            {step.label}
                                        </span>

                                        <h3 className="mt-4 text-xl sm:text-2xl font-bold tracking-tight text-slate-950 leading-snug">
                                            {step.title}
                                        </h3>

                                        <p className="mt-3 text-sm sm:text-[15px] text-slate-500 leading-relaxed">
                                            {step.copy}
                                        </p>

                                        <span className="hiw-arrow mt-6 inline-block text-[#24B36B] text-lg opacity-0 invisible">
                                            →
                                        </span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
