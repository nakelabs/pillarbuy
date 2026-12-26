import React, { useState, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import AnimatedText from '@/components/landing/AnimatedText';
import CartTabSwitcher from '@/components/landing/CartTabSwitcher';

gsap.registerPlugin(ScrollTrigger);

const tabs = ['Wholesaler', 'Distributor'];

const faqsByTab = {
    Wholesaler: [
        {
            question: "What can wholesalers do in the app?",
            answer: "Wholesalers can browse distributors, place orders, make secure payments via escrow, track deliveries in real-time, manage order history, and receive instant notifications when something needs attention."
        },
        {
            question: "How does escrow payment protection work?",
            answer: "When you place an order, funds are held in a secure escrow account. They are only released to the distributor once you confirm receipt of your goods — protecting you from fraud or non-delivery."
        },
        {
            question: "Can wholesalers compare prices from different distributors?",
            answer: "Yes! You can browse multiple distributors, compare pricing, check ratings, and choose the best deal before placing your order."
        },
        {
            question: "How fast is delivery?",
            answer: "All distributors on Pillar Trade are bound by a strict 2-Hour SLA for local orders. You can track your driver in real-time and receive SMS updates."
        },
    ],
    Distributor: [
        {
            question: "How do distributors get paid?",
            answer: "Immediately upon delivery confirmation. When the wholesaler confirms receipt of intact goods, funds are instantly released from escrow to your wallet — no delays."
        },
        {
            question: "How are distributors vetted?",
            answer: "Every distributor undergoes a rigorous verification process including background checks, business registration verification, and facility inspections to guarantee authenticity."
        },
        {
            question: "Can distributors manage their inventory?",
            answer: "Yes — the platform provides full inventory management with low-stock alerts, product listing management, and order fulfillment tracking."
        },
        {
            question: "What happens if there's a dispute?",
            answer: "Our 24/7 support team steps in to mediate. Because funds are in escrow, disputes can be cleanly resolved before any money changes hands."
        },
    ],
};

export default function FAQ() {
    const [activeTab, setActiveTab] = useState('Wholesaler');
    const [openIndex, setOpenIndex] = useState(0);
    const faqs = faqsByTab[activeTab];
    const sectionRef = useRef(null);
    const listRef = useRef(null);
    const isFirstRender = useRef(true);

    const handleTabChange = (tab) => {
        setActiveTab(tab);
        setOpenIndex(0);
    };

    useLayoutEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const ctx = gsap.context(() => {
            // Merge-together entrance as KoboCallout breaks apart
            const mergeTl = gsap.timeline({
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: 'top 95%',
                    end: 'top 25%',
                    scrub: 0.7,
                },
            });

            mergeTl
                .fromTo(
                    '.faq-merge-left',
                    { x: -100, y: 40, rotate: -2, autoAlpha: 0 },
                    { x: 0, y: 0, rotate: 0, autoAlpha: 1, ease: 'none' },
                    0,
                )
                .fromTo(
                    '.faq-merge-right',
                    { x: 100, y: 40, rotate: 2, autoAlpha: 0 },
                    { x: 0, y: 0, rotate: 0, autoAlpha: 1, ease: 'none' },
                    0,
                );

            // Break-apart exit as Footer merges in
            const exitTl = gsap.timeline({
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: '55% top',
                    end: 'bottom top',
                    scrub: 0.65,
                },
            });

            exitTl
                .to('.faq-exit-left', { x: -110, y: -25, rotate: -3, autoAlpha: 0, ease: 'none' }, 0)
                .to('.faq-exit-right', { x: 110, y: -25, rotate: 3, autoAlpha: 0, ease: 'none' }, 0);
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
                '.faq-row',
                { y: 10, autoAlpha: 0 },
                { y: 0, autoAlpha: 1, duration: 0.35, stagger: 0.05, ease: 'power2.out' },
            );
        }, listRef);

        return () => ctx.revert();
    }, [activeTab]);

    return (
        <section id="faq" ref={sectionRef} className="py-20 bg-transparent text-slate-950 relative border-t border-slate-200/80 overflow-hidden">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col lg:flex-row gap-16 lg:gap-24">
                    {/* Left: Heading + Tab Switcher */}
                    <div className="faq-exit-left lg:w-80 flex-shrink-0 will-change-transform">
                    <div className="faq-merge-left will-change-transform">
                        {/* Tab Switcher */}
                        <CartTabSwitcher
                            tabs={tabs}
                            activeTab={activeTab}
                            onSelect={handleTabChange}
                            className="w-full max-w-[300px] mb-8"
                        />

                        <AnimatedText
                            as="h2"
                            text={"Frequently\nAsked\nQuestions"}
                            className="text-4xl sm:text-5xl font-black text-slate-950 leading-tight"
                            style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
                        />
                        <AnimatedText
                            as="p"
                            text="Everything you need to know about Pillar Trade filtered by role."
                            stagger={0.02}
                            duration={0.65}
                            className="mt-4 text-slate-500 text-sm leading-relaxed"
                            style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
                        />
                    </div>
                    </div>

                    {/* Right: FAQ Accordion */}
                    <div className="faq-exit-right flex-1 will-change-transform">
                    <div ref={listRef} className="faq-merge-right flex flex-col divide-y divide-slate-200 will-change-transform">
                        {faqs.map((faq, index) => (
                            <div key={`${activeTab}-${index}`} className="faq-row py-5">
                                <button
                                    className="w-full flex items-start justify-between gap-4 text-left group rounded-full cursor-pointer"
                                    onClick={() => setOpenIndex(openIndex === index ? null : index)}
                                >
                                    <span
                                        className={`text-base font-semibold transition-colors ${openIndex === index ? 'text-slate-950' : 'text-slate-700 group-hover:text-slate-950'}`}
                                        style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
                                    >
                                        {faq.question}
                                    </span>
                                    <span
                                        className={`flex-shrink-0 w-7 h-7 rounded-full border flex items-center justify-center transition-all duration-300 ${
                                            openIndex === index
                                                ? 'bg-[#24B36B] text-white border-[#24B36B] rotate-180'
                                                : 'bg-[#F0FDF4] border-[#24B36B]/25 text-[#1D955A]'
                                        }`}
                                    >
                                        <svg className="w-3.5 h-3.5" viewBox="0 0 14 14" fill="none">
                                            <path d="M3 5l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    </span>
                                </button>
                                <div className={`overflow-hidden transition-all duration-300 ease-in-out ${openIndex === index ? 'max-h-64 mt-3 opacity-100' : 'max-h-0 opacity-0'}`}>
                                    <p
                                        className="text-slate-600 text-sm leading-relaxed pr-8"
                                        style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
                                    >
                                        {faq.answer}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
