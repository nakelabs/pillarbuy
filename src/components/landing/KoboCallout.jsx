import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import AnimatedText from '@/components/landing/AnimatedText';

gsap.registerPlugin(ScrollTrigger);

export default function KoboCallout() {
    const sectionRef = useRef(null);

    useLayoutEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const ctx = gsap.context(() => {
            // Merge-together entrance as How It Works breaks apart
            const mergeTl = gsap.timeline({
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: 'top 95%',
                    end: 'top 42%',
                    scrub: 0.7,
                },
            });

            mergeTl
                .fromTo(
                    '.kobo-card',
                    { y: 40, scale: 0.94, autoAlpha: 0 },
                    { y: 0, scale: 1, autoAlpha: 1, ease: 'none' },
                    0,
                )
                .fromTo(
                    '.kobo-merge-left',
                    { x: -75, y: 20, autoAlpha: 0 },
                    { x: 0, y: 0, autoAlpha: 1, ease: 'none' },
                    0.08,
                )
                .fromTo(
                    '.kobo-merge-right',
                    { x: 75, y: 20, autoAlpha: 0 },
                    { x: 0, y: 0, autoAlpha: 1, ease: 'none' },
                    0.08,
                );

            // Break-apart exit as FAQ merges in
            const exitTl = gsap.timeline({
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: '45% top',
                    end: 'bottom top',
                    scrub: 0.65,
                },
            });

            exitTl
                .to('.kobo-exit-left', { x: -90, y: -25, autoAlpha: 0, ease: 'none' }, 0)
                .to('.kobo-exit-right', { x: 90, y: -25, autoAlpha: 0, ease: 'none' }, 0)
                .to('.kobo-exit-card', { y: -30, scale: 0.95, autoAlpha: 0, ease: 'none' }, 0);
        }, sectionRef);

        return () => ctx.revert();
    }, []);

    return (
        <section
            id="kobo"
            ref={sectionRef}
            className="pb-24 bg-transparent text-slate-950 overflow-hidden"
            style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
        >
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                <div className="kobo-exit-card will-change-transform">
                    <div className="kobo-card rounded-[28px] border border-[#24B36B]/30 bg-[#F4FBF7] p-8 md:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 will-change-transform">
                        <div className="kobo-exit-left will-change-transform">
                            <div className="kobo-merge-left will-change-transform">
                                <span className="inline-block rounded-full border border-[#24B36B]/30 bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#1D955A]">
                                    Integrated with Kobo
                                </span>
                                <AnimatedText
                                    as="h3"
                                    text="Every restock builds your credit score."
                                    className="mt-4 text-2xl md:text-3xl font-bold tracking-tight text-slate-950"
                                />
                                <p className="mt-2 max-w-xl text-slate-600 text-sm sm:text-base leading-relaxed">
                                    Completed orders on Pillar Trade feed into Kobo by{' '}
                                    <img
                                        src="/images/pillar-wordmark.svg"
                                        alt="Pillar"
                                        className="inline-block h-3.5 w-auto align-middle mx-0.5 -mt-0.5"
                                    />
                                    , turning your wholesale history into a credit score for future restock capital.
                                </p>
                            </div>
                        </div>

                        <div className="kobo-exit-right shrink-0 will-change-transform">
                            <a
                                href="https://kobo.pillar.africa"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="kobo-merge-right group inline-flex shrink-0 items-center gap-2 text-sm sm:text-base font-bold text-[#1D955A] hover:text-slate-950 transition-colors will-change-transform"
                            >
                                <span>Explore Kobo</span>
                                <ArrowUpRight
                                    size={18}
                                    strokeWidth={2.25}
                                    className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                />
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
