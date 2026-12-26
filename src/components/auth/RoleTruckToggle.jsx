import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

/**
 * Wholesaler / Distributor role switcher styled as a detailed Pillar Green delivery truck
 * that turns and drives smoothly across the road track when toggled.
 */
export default function RoleTruckToggle({ value, onChange, idPrefix = 'role-type' }) {
    const trackRef = useRef(null);
    const truckRef = useRef(null);
    const isFirstRender = useRef(true);

    const isDistributor = value === 'distributor';

    useEffect(() => {
        const truck = truckRef.current;
        if (!truck) return;

        const targetX = isDistributor ? '100%' : '0%';
        const wheelRotation = isDistributor ? 420 : -420;
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (isFirstRender.current || reducedMotion) {
            isFirstRender.current = false;
            gsap.set(truck, { x: targetX });
            return;
        }

        const ctx = gsap.context(() => {
            gsap.to(truck, {
                x: targetX,
                duration: 0.48,
                ease: 'power2.inOut',
            });

            gsap.fromTo(
                '.role-truck-wheel',
                { rotation: 0 },
                {
                    rotation: wheelRotation,
                    duration: 0.48,
                    ease: 'power2.inOut',
                    transformOrigin: '50% 50%',
                },
            );
        }, trackRef);

        return () => ctx.revert();
    }, [isDistributor]);

    return (
        <div
            ref={trackRef}
            role="radiogroup"
            aria-label="Account role"
            className="relative grid grid-cols-2 p-1 bg-white border border-slate-200 rounded-xl h-12 overflow-hidden select-none"
        >
            {/* Road surface & dashed lane */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-2 bg-slate-50/90 border-t border-slate-100"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-3 bottom-[3.5px] border-b border-dashed border-slate-300/80"
            />

            {/* Sliding Pillar Green Delivery Truck */}
            <div
                ref={truckRef}
                aria-hidden="true"
                className="pointer-events-none absolute top-1 bottom-0.5 left-1 w-[calc(50%-4px)] z-0"
            >
                <div
                    className={`relative w-full h-full flex items-end transition-transform duration-300 ${
                        isDistributor ? '' : '-scale-x-100'
                    }`}
                >
                    {/* Cargo Trailer Body */}
                    <div className="relative flex-1 h-[34px] mb-[4px] bg-[#24B36B] rounded-l-lg rounded-tr-[3px] border border-[#1D955A]/40 shadow-xs overflow-hidden">
                        {/* Subtle roof highlight */}
                        <div className="absolute inset-x-0 top-0 h-[3px] bg-[#55DB9C]/55" />
                        {/* Lower chassis rail */}
                        <div className="absolute inset-x-0 bottom-0 h-[3.5px] bg-[#167A48]" />
                    </div>

                    {/* Small coupling gap between trailer & cab */}
                    <div className="w-[2px] h-2 mb-[5px] bg-[#167A48]" />

                    {/* Detailed Truck Cab SVG */}
                    <svg
                        viewBox="0 0 34 32"
                        className="w-[32px] h-[32px] mb-[1px] shrink-0 overflow-visible"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        {/* Cab shell */}
                        <path
                            d="M 1 6 C 1 4.3 2.3 3 4 3 H 18.5 C 20.1 3 21.5 3.9 22.2 5.3 L 26.8 14.2 L 30.8 16 C 32.1 16.6 33 17.9 33 19.4 V 25.5 C 33 26.9 31.9 28 30.5 28 H 1 V 6 Z"
                            fill="#1D955A"
                        />
                        {/* Top cab highlight */}
                        <path
                            d="M 3 4.2 H 18.2 C 19.3 4.2 20.3 4.8 20.8 5.8 L 21.4 7 H 3 V 4.2 Z"
                            fill="#55DB9C"
                            fillOpacity="0.45"
                        />
                        {/* Sloped windshield + side window */}
                        <path
                            d="M 5 7.5 H 17.6 C 18.4 7.5 19.1 8 19.5 8.7 L 23.2 15.2 H 5 V 7.5 Z"
                            fill="#F4FBF7"
                        />
                        {/* Window glare */}
                        <path
                            d="M 14.5 8.5 H 17 L 20.4 14.2 H 18 L 14.5 8.5 Z"
                            fill="#FFFFFF"
                            fillOpacity="0.8"
                        />
                        {/* Door handle */}
                        <rect x="6.5" y="17.5" width="3.5" height="1.4" rx="0.7" fill="#55DB9C" />
                        {/* Headlight */}
                        <rect x="29.5" y="20" width="3.5" height="2.6" rx="1" fill="#FEF08A" />
                        {/* Front bumper & chassis */}
                        <rect x="0" y="25.5" width="34" height="3" rx="1.5" fill="#14532D" />
                        {/* Wheel arch cutout */}
                        <path d="M 13 28.5 A 6.5 6.5 0 0 1 26 28.5 Z" fill="#FFFFFF" />
                    </svg>

                    {/* Rear Wheel */}
                    <svg
                        viewBox="0 0 14 14"
                        className="role-truck-wheel absolute bottom-0 left-4 w-3 h-3"
                    >
                        <circle cx="7" cy="7" r="6.5" fill="#0F172A" />
                        <circle cx="7" cy="7" r="3.2" fill="#E8F8F0" />
                        <circle cx="7" cy="7" r="1.4" fill="#1D955A" />
                        <line x1="7" y1="3.8" x2="7" y2="10.2" stroke="#1D955A" strokeWidth="0.9" />
                    </svg>

                    {/* Front Cab Wheel */}
                    <svg
                        viewBox="0 0 14 14"
                        className="role-truck-wheel absolute bottom-0 right-[7px] w-3 h-3"
                    >
                        <circle cx="7" cy="7" r="6.5" fill="#0F172A" />
                        <circle cx="7" cy="7" r="3.2" fill="#E8F8F0" />
                        <circle cx="7" cy="7" r="1.4" fill="#1D955A" />
                        <line x1="7" y1="3.8" x2="7" y2="10.2" stroke="#1D955A" strokeWidth="0.9" />
                    </svg>
                </div>
            </div>

            {/* Interactive Role Buttons */}
            {['wholesaler', 'distributor'].map((type) => {
                const active = value === type;
                return (
                    <button
                        key={type}
                        id={`${idPrefix}-${type}`}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => onChange(type)}
                        className={`relative z-10 h-full pb-1 rounded-lg text-xs capitalize transition-colors duration-200 cursor-pointer flex items-center justify-center ${
                            active
                                ? 'text-white font-semibold'
                                : 'text-slate-600 hover:text-slate-950 font-medium'
                        }`}
                    >
                        {type}
                    </button>
                );
            })}
        </div>
    );
}
