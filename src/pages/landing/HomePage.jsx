import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Header from '@/components/landing/Header';
import Hero from '@/components/landing/Hero';
import Features from '@/components/landing/Features';
import HowItWorks from '@/components/landing/HowItWorks';
import KoboCallout from '@/components/landing/KoboCallout';
import FAQ from '@/components/landing/FAQ';
import Footer from '@/components/landing/Footer';
import TradeBackground from '@/components/landing/TradeBackground';

gsap.registerPlugin(ScrollTrigger);

const CART_CURSOR_SVG = encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28" fill="none">' +
        '<path d="M2 4H6L9.2 17.2H22.2L25 8.5H7.2" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M7.2 8.5H25L22.2 17.2H9.2L7.2 8.5Z" fill="#55DB9C" fill-opacity="0.35"/>' +
        '<path d="M2 4H6L9.2 17.2H22.2L25 8.5H7.2" stroke="#1D955A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="11" cy="22" r="2.2" fill="#1D955A" stroke="#FFFFFF" stroke-width="1"/>' +
        '<circle cx="20.5" cy="22" r="2.2" fill="#1D955A" stroke="#FFFFFF" stroke-width="1"/>' +
    '</svg>',
);

export default function HomePage() {
    const pageRef = useRef(null);
    const progressRef = useRef(null);

    useLayoutEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const ctx = gsap.context(() => {
            if (progressRef.current) {
                gsap.to(progressRef.current, {
                    scaleX: 1,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: pageRef.current,
                        start: 'top top',
                        end: 'bottom bottom',
                        scrub: 0.25,
                    },
                });
            }
        }, pageRef);

        return () => ctx.revert();
    }, []);

    return (
        <div
            ref={pageRef}
            className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-white text-slate-950"
            style={{
                fontFamily: "'Geist', 'Inter', system-ui, sans-serif",
                cursor: `url("data:image/svg+xml,${CART_CURSOR_SVG}") 3 4, auto`,
            }}
        >
            {/* Animated Trade & Logistics Background */}
            <TradeBackground />

            {/* Scroll progress bar */}
            <div className="fixed top-0 left-0 right-0 z-[60] h-[2.5px] pointer-events-none">
                <div
                    ref={progressRef}
                    className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-[#24B36B] via-[#55DB9C] to-[#1D955A]"
                />
            </div>

            <Header />
            <main className="relative z-10 flex-grow bg-transparent">
                <Hero />
                <Features />
                <HowItWorks />
                <KoboCallout />
                <FAQ />
            </main>
            <div className="relative z-10">
                <Footer />
            </div>
        </div>
    );
}
