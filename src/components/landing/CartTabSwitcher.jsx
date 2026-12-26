import { useEffect, useRef } from 'react';
import gsap from 'gsap';

/**
 * Wholesaler / Distributor tab switcher shaped like a Pillar Green shopping cart
 * pushed across the track by a figure when toggled.
 */
export default function CartTabSwitcher({ tabs, activeTab, onSelect, className = 'w-[320px] sm:w-[360px]' }) {
    const trackRef = useRef(null);
    const cartRef = useRef(null);
    const pusherRef = useRef(null);
    const isFirstRender = useRef(true);
    const prevSecond = useRef(activeTab === tabs[1]);
    const isSecond = activeTab === tabs[1];

    useEffect(() => {
        const cart = cartRef.current;
        const pusher = pusherRef.current;
        if (!cart) return;

        const targetX = isSecond ? '100%' : '0%';
        const wheelRotation = isSecond ? 420 : -420;
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (isFirstRender.current || reducedMotion) {
            isFirstRender.current = false;
            prevSecond.current = isSecond;
            gsap.set(cart, { x: targetX });
            if (pusher) gsap.set(pusher, { autoAlpha: 0 });
            return;
        }

        if (prevSecond.current === isSecond) return;
        prevSecond.current = isSecond;

        const ctx = gsap.context(() => {
            const tl = gsap.timeline();

            if (pusher) {
                tl.fromTo(
                    pusher,
                    { autoAlpha: 0, x: -6 },
                    { autoAlpha: 1, x: 0, duration: 0.14, ease: 'power2.out' },
                    0,
                ).to(
                    pusher,
                    { autoAlpha: 0, x: -4, duration: 0.18, ease: 'power2.in' },
                    0.44,
                );

                tl.fromTo(
                    '.cart-pusher-leg-a',
                    { rotation: -14, transformOrigin: '2px 0px' },
                    { rotation: 16, duration: 0.16, repeat: 2, yoyo: true, ease: 'sine.inOut' },
                    0.05,
                );
                tl.fromTo(
                    '.cart-pusher-leg-b',
                    { rotation: 16, transformOrigin: '2px 0px' },
                    { rotation: -14, duration: 0.16, repeat: 2, yoyo: true, ease: 'sine.inOut' },
                    0.05,
                );
            }

            tl.to(
                cart,
                {
                    x: targetX,
                    duration: 0.56,
                    ease: 'power2.inOut',
                },
                0.04,
            );

            tl.fromTo(
                '.landing-cart-wheel',
                { rotation: 0 },
                {
                    rotation: wheelRotation,
                    duration: 0.56,
                    ease: 'power2.inOut',
                    transformOrigin: '50% 50%',
                },
                0.04,
            );
        }, trackRef);

        return () => ctx.revert();
    }, [isSecond]);

    return (
        <div
            ref={trackRef}
            role="tablist"
            aria-label="Account role"
            className={`relative grid grid-cols-2 h-[56px] p-1.5 bg-[#F4FBF7] border border-[#24B36B]/25 rounded-2xl overflow-hidden select-none ${className}`}
            style={{ fontFamily: '"Geist", "Inter", system-ui, sans-serif' }}
        >
            {/* Subtle floor track at bottom */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-2 bg-white/80 border-t border-[#24B36B]/10"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-4 bottom-[3.5px] border-b border-dashed border-[#24B36B]/30"
            />

            {/* Sliding Shopping Cart + Person Pushing on Switch */}
            <div
                ref={cartRef}
                aria-hidden="true"
                className="pointer-events-none absolute top-1 bottom-0.5 left-1.5 w-[calc(50%-6px)] z-0"
            >
                <div
                    className={`relative w-full h-full flex items-end transition-transform duration-200 ${
                        isSecond ? '' : '-scale-x-100'
                    }`}
                >
                    {/* Person pushing behind the cart (visible during switch) */}
                    <svg
                        ref={pusherRef}
                        viewBox="0 0 26 42"
                        className="absolute -left-[22px] bottom-[3px] w-[24px] h-[39px] overflow-visible opacity-0"
                        fill="none"
                    >
                        <circle cx="11" cy="7" r="4" fill="#1D955A" />
                        <path d="M11 12 L13 24" stroke="#1D955A" strokeWidth="3.2" strokeLinecap="round" />
                        <path d="M12 15 L23 17" stroke="#1D955A" strokeWidth="2.4" strokeLinecap="round" />
                        <g className="cart-pusher-leg-a" transform="translate(11, 24)">
                            <path d="M2 0 L-2 13" stroke="#167A48" strokeWidth="2.6" strokeLinecap="round" />
                        </g>
                        <g className="cart-pusher-leg-b" transform="translate(11, 24)">
                            <path d="M2 0 L7 13" stroke="#1D955A" strokeWidth="2.6" strokeLinecap="round" />
                        </g>
                    </svg>

                    {/* Cart Handle */}
                    <div className="absolute left-[-4px] top-[6px] w-3 h-[3px] bg-[#167A48] rounded-full rotate-[-18deg]" />

                    {/* Cart Basket Body */}
                    <div
                        className="relative w-full h-[38px] mb-[6px] bg-[#24B36B] rounded-l-lg rounded-r-xl border border-[#1D955A]/50 shadow-sm overflow-hidden"
                        style={{ clipPath: 'polygon(0 0, 100% 0, 94% 100%, 4% 100%)' }}
                    >
                        <div className="absolute inset-x-0 top-0 h-[3.5px] bg-[#55DB9C]/65" />
                        <div className="absolute inset-x-3 top-2 bottom-2 border-x border-white/10" />
                    </div>

                    {/* Cart Bottom Frame Bar */}
                    <div className="absolute left-1.5 right-2 bottom-[4.5px] h-[2.5px] bg-[#167A48] rounded-full" />

                    {/* Rear Caster Wheel */}
                    <svg
                        viewBox="0 0 12 12"
                        className="landing-cart-wheel absolute bottom-0 left-[15%] w-3 h-3"
                        fill="none"
                    >
                        <circle cx="6" cy="6" r="4.8" fill="#0F172A" />
                        <circle cx="6" cy="6" r="2" fill="#E2E8F0" />
                        <line x1="6" y1="2.5" x2="6" y2="9.5" stroke="#64748B" strokeWidth="0.9" />
                    </svg>

                    {/* Front Caster Wheel */}
                    <svg
                        viewBox="0 0 12 12"
                        className="landing-cart-wheel absolute bottom-0 right-[15%] w-3 h-3"
                        fill="none"
                    >
                        <circle cx="6" cy="6" r="4.8" fill="#0F172A" />
                        <circle cx="6" cy="6" r="2" fill="#E2E8F0" />
                        <line x1="6" y1="2.5" x2="6" y2="9.5" stroke="#64748B" strokeWidth="0.9" />
                    </svg>
                </div>
            </div>

            {tabs.map((tab) => {
                const isActive = activeTab === tab;
                return (
                    <button
                        key={tab}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => onSelect(tab)}
                        className={`relative z-10 flex items-center justify-center pb-1 text-sm font-bold transition-colors duration-200 cursor-pointer ${
                            isActive ? 'text-white' : 'text-slate-600 hover:text-[#1D955A]'
                        }`}
                    >
                        {tab}
                    </button>
                );
            })}
        </div>
    );
}
