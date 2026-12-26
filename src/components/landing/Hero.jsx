import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const headlineLines = [['Restock.'], ['Manage.', 'Scale.']];
const subtitle =
    'Pillar Trade automates restocking, payments, distributor workflows, communication, and inventory tracking in one platform built for Nigerian wholesalers, retailers, and modern commerce.';

const fontStyle = { fontFamily: '"Geist", "Inter", system-ui, sans-serif' };

export default function Hero() {
    const heroRef = useRef(null);

    useLayoutEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const ctx = gsap.context(() => {
            // Load entrance animation
            const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

            tl.from('.hero-word', {
                yPercent: 115,
                rotate: 5,
                duration: 1.05,
                stagger: 0.13,
            })
                .from(
                    '.hero-underline',
                    {
                        scaleX: 0,
                        transformOrigin: 'left center',
                        duration: 0.75,
                        ease: 'power3.inOut',
                    },
                    '-=0.5',
                )
                .from(
                    '.hero-sub-word',
                    {
                        y: 14,
                        autoAlpha: 0,
                        filter: 'blur(8px)',
                        duration: 0.65,
                        stagger: 0.016,
                        ease: 'power3.out',
                    },
                    '-=0.65',
                );

            // Scroll split-apart animation: headline lines part left/right while subtitle drops away
            const splitTl = gsap.timeline({
                scrollTrigger: {
                    trigger: heroRef.current,
                    start: 'top top',
                    end: 'bottom top',
                    scrub: 0.6,
                },
            });

            splitTl
                .to(
                    '.hero-line-0',
                    {
                        x: -140,
                        y: -36,
                        rotate: -3,
                        autoAlpha: 0,
                        ease: 'none',
                    },
                    0,
                )
                .to(
                    '.hero-line-1',
                    {
                        x: 140,
                        y: -24,
                        rotate: 3,
                        autoAlpha: 0,
                        ease: 'none',
                    },
                    0,
                )
                .to(
                    '.hero-subtitle',
                    {
                        y: 72,
                        scale: 0.96,
                        autoAlpha: 0,
                        ease: 'none',
                    },
                    0,
                );
        }, heroRef);

        return () => ctx.revert();
    }, []);

    return (
        <section
            id="home"
            ref={heroRef}
            className="relative min-h-screen flex items-center justify-center overflow-hidden bg-transparent text-slate-950"
        >
            {/* Centered Hero Content */}
            <div className="relative z-10 max-w-4xl mx-auto px-6 sm:px-10 w-full pt-28 pb-20 text-center">
                <h1
                    aria-label="Restock. Manage. Scale."
                    className="text-[3.5rem] sm:text-[5rem] lg:text-[6rem] font-bold text-slate-950 tracking-[-0.035em] leading-[0.98] mb-0"
                    style={fontStyle}
                >
                    {headlineLines.map((line, li) => (
                        <span
                            key={li}
                            className={`hero-line-${li} block will-change-transform`}
                            aria-hidden="true"
                        >
                            {line.map((word, wi) => (
                                <span key={word}>
                                    {wi > 0 && ' '}
                                    <span className="relative inline-block overflow-hidden align-bottom pb-[0.08em]">
                                        <span className="hero-word inline-block will-change-transform">{word}</span>
                                        {word === 'Scale.' && (
                                            <span className="hero-underline absolute left-0 right-[0.3em] bottom-[0.02em] h-[4px] rounded-full bg-[#24B36B]" />
                                        )}
                                    </span>
                                </span>
                            ))}
                        </span>
                    ))}
                </h1>

                <p
                    aria-label={subtitle}
                    className="hero-subtitle mt-7 mx-auto max-w-[36rem] text-[1.05rem] font-medium leading-[1.65] text-slate-600 md:text-[1.2rem] will-change-transform"
                    style={fontStyle}
                >
                    {subtitle.split(' ').map((word, i) => (
                        <span key={i} aria-hidden="true">
                            {i > 0 && ' '}
                            <span className="hero-sub-word inline-block">{word}</span>
                        </span>
                    ))}
                </p>
            </div>
        </section>
    );
}
