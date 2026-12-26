import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';

/**
 * Living editorial line-art background illustrating Pillar Trade:
 * A delivery truck drives to the Distributor Warehouse, loads goods,
 * drives across the road to the Retailer Storefront, and drops off the stock.
 */
export default function AuthTradeBackground() {
    const bgRef = useRef(null);

    useLayoutEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const ctx = gsap.context(() => {
            // Dashed trade arc & road flow
            gsap.to('.auth-trade-route', {
                strokeDashoffset: -36,
                duration: 3.2,
                repeat: -1,
                ease: 'none',
            });

            // Subtle verification beacon on the Escrow shield
            gsap.fromTo(
                '.auth-pulse-ring',
                { scale: 0.88, opacity: 0.5, transformOrigin: '50% 50%' },
                {
                    scale: 1.95,
                    opacity: 0,
                    duration: 2.8,
                    repeat: -1,
                    ease: 'power2.out',
                },
            );

            // Set initial truck state: parked near mid-left facing left toward warehouse
            gsap.set('.auth-delivery-truck', { x: 380, y: 646 });
            gsap.set('.auth-truck-flip', { scaleX: -1, transformOrigin: '58px 25px' });
            gsap.set('.auth-truck-cargo', { autoAlpha: 0, y: -6 });
            gsap.set('.auth-store-delivered', { autoAlpha: 0, scale: 0.85, transformOrigin: '50% 50%' });

            // Full pickup -> delivery -> return loop
            const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.6 });

            // 1. Drive left to the Warehouse loading dock (empty)
            tl.to('.auth-delivery-truck', {
                x: 256,
                duration: 1.8,
                ease: 'power2.inOut',
            })
                .to(
                    '.auth-bg-wheel',
                    {
                        rotation: -360,
                        duration: 1.8,
                        ease: 'power2.inOut',
                        transformOrigin: '50% 50%',
                    },
                    '<',
                )

                // 2. Pause at Warehouse & load goods into the trailer
                .to('.auth-warehouse-dot', { opacity: 1, scale: 1.35, duration: 0.25, transformOrigin: '50% 50%' })
                .to('.auth-warehouse-crate', { x: 14, autoAlpha: 0, duration: 0.45, ease: 'power2.in' })
                .to('.auth-truck-cargo', { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out' }, '-=0.15')
                .to('.auth-warehouse-dot', { opacity: 0.45, scale: 1, duration: 0.25 })

                // 3. Turn right toward the Retailer
                .to('.auth-truck-flip', { scaleX: 1, duration: 0.3, ease: 'power2.inOut' })

                // 4. Drive across the road to the Retailer Storefront (loaded)
                .to('.auth-delivery-truck', {
                    x: 1038,
                    duration: 5.2,
                    ease: 'power1.inOut',
                })
                .to(
                    '.auth-bg-wheel',
                    {
                        rotation: '+=1080',
                        duration: 5.2,
                        ease: 'power1.inOut',
                        transformOrigin: '50% 50%',
                    },
                    '<',
                )

                // 5. Unload goods at the Retailer Storefront
                .to('.auth-store-dot', { opacity: 1, scale: 1.35, duration: 0.25, transformOrigin: '50% 50%' })
                .to('.auth-truck-cargo', { autoAlpha: 0, y: -6, duration: 0.4, ease: 'power2.in' })
                .to('.auth-store-delivered', { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(1.6)' }, '-=0.15')
                .to('.auth-store-dot', { opacity: 0.45, scale: 1, duration: 0.25 })
                .to({}, { duration: 0.6 })

                // 6. Turn left & drive back empty for the next restock cycle
                .to('.auth-truck-flip', { scaleX: -1, duration: 0.3, ease: 'power2.inOut' })
                .to('.auth-store-delivered', { autoAlpha: 0, duration: 0.4 }, '<')
                .set('.auth-warehouse-crate', { x: 0, autoAlpha: 1 })
                .to('.auth-delivery-truck', {
                    x: 380,
                    duration: 4.0,
                    ease: 'power1.inOut',
                })
                .to(
                    '.auth-bg-wheel',
                    {
                        rotation: '-=840',
                        duration: 4.0,
                        ease: 'power1.inOut',
                        transformOrigin: '50% 50%',
                    },
                    '<',
                );
        }, bgRef);

        return () => ctx.revert();
    }, []);

    return (
        <div
            ref={bgRef}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 overflow-hidden select-none z-0"
        >
            {/* Subtle matching mint aura + dot grid */}
            <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[780px] h-[420px] rounded-full bg-[#24B36B]/[0.06] blur-3xl" />
            <div
                className="absolute inset-0 opacity-[0.28]"
                style={{
                    backgroundImage: 'radial-gradient(rgba(36, 179, 107, 0.16) 1px, transparent 1px)',
                    backgroundSize: '28px 28px',
                }}
            />

            {/* Full-viewport trade-flow drawing */}
            <svg
                className="absolute inset-0 w-full h-full"
                viewBox="0 0 1440 900"
                preserveAspectRatio="xMidYMid slice"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                {/* Upper escrow verification arc connecting Warehouse -> Escrow -> Retailer */}
                <path
                    d="M 184 530 C 235 285, 395 165, 720 145 C 1045 165, 1205 285, 1256 530"
                    stroke="#24B36B"
                    strokeOpacity="0.14"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                />
                <path
                    className="auth-trade-route"
                    d="M 184 530 C 235 285, 395 165, 720 145 C 1045 165, 1205 285, 1256 530"
                    stroke="#24B36B"
                    strokeOpacity="0.35"
                    strokeWidth="1.5"
                    strokeDasharray="6 12"
                    strokeLinecap="round"
                />

                {/* Grounded freight road connecting Warehouse to Retailer */}
                <line x1="40" y1="696" x2="1400" y2="696" stroke="#24B36B" strokeOpacity="0.2" strokeWidth="1.75" strokeLinecap="round" />
                <line
                    x1="250"
                    y1="710"
                    x2="1190"
                    y2="710"
                    stroke="#94A3B8"
                    strokeOpacity="0.22"
                    strokeWidth="1.25"
                    strokeDasharray="8 12"
                    strokeLinecap="round"
                />

                {/* ── TOP-LEFT: ESCROW VERIFICATION SHIELD ── */}
                <g transform="translate(268, 152)" opacity="0.78">
                    <circle cx="56" cy="56" r="46" fill="#F4FBF7" fillOpacity="0.9" />
                    <circle className="auth-pulse-ring" cx="56" cy="56" r="32" stroke="#24B36B" strokeOpacity="0.3" strokeWidth="1.5" />
                    <path
                        d="M 56 18 L 88 31 V 58 C 88 79 73 94 56 100 C 39 94 24 79 24 58 V 31 L 56 18 Z"
                        fill="#FFFFFF"
                        stroke="#24B36B"
                        strokeWidth="1.75"
                        strokeLinejoin="round"
                    />
                    <path
                        d="M 56 26 L 81 36 V 58 C 81 74 69 87 56 92 C 43 87 31 74 31 58 V 36 L 56 26 Z"
                        fill="#E8F8F0"
                    />
                    <path d="M 44 58 L 52 66 L 69 48" stroke="#1D955A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </g>

                {/* ── LEFT: DISTRIBUTOR WAREHOUSE (Pick-up point) ── */}
                <g transform="translate(76, 536)" opacity="0.86">
                    <circle cx="96" cy="84" r="78" fill="#F4FBF7" fillOpacity="0.9" />

                    {/* Warehouse structure */}
                    <path
                        d="M 34 72 L 96 36 L 158 72 V 160 H 34 V 72 Z"
                        fill="#FFFFFF"
                        stroke="#1D955A"
                        strokeOpacity="0.58"
                        strokeWidth="1.75"
                        strokeLinejoin="round"
                    />
                    <path
                        d="M 26 76 L 96 34 L 166 76"
                        stroke="#24B36B"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    <rect x="80" y="58" width="32" height="10" rx="5" fill="#E8F8F0" stroke="#24B36B" strokeOpacity="0.5" strokeWidth="1.25" />

                    {/* Loading bay status indicator */}
                    <circle className="auth-warehouse-dot" cx="144" cy="88" r="3.5" fill="#24B36B" opacity="0.45" />

                    {/* Shutter bay */}
                    <rect x="60" y="98" width="72" height="62" rx="4" fill="#F4FBF7" stroke="#1D955A" strokeOpacity="0.55" strokeWidth="1.5" />
                    <line x1="60" y1="112" x2="132" y2="112" stroke="#24B36B" strokeOpacity="0.3" strokeWidth="1.25" />
                    <line x1="60" y1="126" x2="132" y2="126" stroke="#24B36B" strokeOpacity="0.3" strokeWidth="1.25" />
                    <line x1="60" y1="140" x2="132" y2="140" stroke="#24B36B" strokeOpacity="0.3" strokeWidth="1.25" />

                    {/* Left pallet stock */}
                    <rect x="8" y="132" width="22" height="24" rx="3" fill="#FFFFFF" stroke="#24B36B" strokeWidth="1.6" />
                    <rect x="12" y="112" width="18" height="20" rx="3" fill="#E8F8F0" stroke="#24B36B" strokeWidth="1.5" />
                    <line x1="4" y1="158" x2="34" y2="158" stroke="#1D955A" strokeOpacity="0.6" strokeWidth="2" strokeLinecap="round" />

                    {/* Ready-to-load crate on dock */}
                    <g className="auth-warehouse-crate">
                        <rect x="156" y="132" width="24" height="24" rx="3" fill="#E8F8F0" stroke="#24B36B" strokeWidth="1.75" />
                        <line x1="168" y1="132" x2="168" y2="142" stroke="#1D955A" strokeWidth="1.5" />
                    </g>
                </g>

                {/* ── RIGHT: RETAILER STOREFRONT (Drop-off point) ── */}
                <g transform="translate(1158, 536)" opacity="0.86">
                    <circle cx="104" cy="84" r="78" fill="#F4FBF7" fillOpacity="0.9" />

                    <rect
                        x="54"
                        y="68"
                        width="108"
                        height="92"
                        rx="6"
                        fill="#FFFFFF"
                        stroke="#1D955A"
                        strokeOpacity="0.58"
                        strokeWidth="1.75"
                    />
                    <path
                        d="M 46 68 L 56 44 H 160 L 170 68 H 46 Z"
                        fill="#E8F8F0"
                        stroke="#24B36B"
                        strokeWidth="1.75"
                        strokeLinejoin="round"
                    />
                    <line x1="76" y1="44" x2="72" y2="68" stroke="#24B36B" strokeOpacity="0.35" strokeWidth="1.25" />
                    <line x1="108" y1="44" x2="108" y2="68" stroke="#24B36B" strokeOpacity="0.35" strokeWidth="1.25" />
                    <line x1="140" y1="44" x2="144" y2="68" stroke="#24B36B" strokeOpacity="0.35" strokeWidth="1.25" />

                    {/* Storefront receiving indicator */}
                    <circle className="auth-store-dot" cx="146" cy="81" r="3.5" fill="#24B36B" opacity="0.45" />

                    {/* Door & window */}
                    <rect x="70" y="96" width="34" height="64" rx="4" fill="#F4FBF7" stroke="#24B36B" strokeWidth="1.5" />
                    <circle cx="97" cy="128" r="2" fill="#1D955A" />
                    <rect x="114" y="96" width="34" height="34" rx="4" fill="#F4FBF7" stroke="#24B36B" strokeOpacity="0.65" strokeWidth="1.5" />

                    {/* Shopping cart & delivered crate indicator */}
                    <path
                        d="M 10 116 H 20 L 26 142 H 48 L 53 124 H 22"
                        fill="#FFFFFF"
                        fillOpacity="0.85"
                        stroke="#24B36B"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    <rect
                        className="auth-store-delivered"
                        x="27"
                        y="112"
                        width="14"
                        height="11"
                        rx="2"
                        fill="#24B36B"
                        fillOpacity="0.25"
                        stroke="#1D955A"
                        strokeWidth="1.35"
                    />
                    <circle cx="28" cy="151" r="3.5" fill="#1D955A" />
                    <circle cx="46" cy="151" r="3.5" fill="#1D955A" />
                </g>

                {/* ── ANIMATED DELIVERY TRUCK ON THE ROAD ── */}
                <g className="auth-delivery-truck" opacity="0.88">
                    <g className="auth-truck-flip">
                        {/* Cargo Trailer Bed */}
                        <rect
                            x="6"
                            y="6"
                            width="74"
                            height="34"
                            rx="5"
                            fill="#FFFFFF"
                            stroke="#24B36B"
                            strokeWidth="1.75"
                        />
                        {/* Trailer top rim */}
                        <line x1="10" y1="11" x2="76" y2="11" stroke="#24B36B" strokeOpacity="0.25" strokeWidth="1.5" strokeLinecap="round" />

                        {/* Loaded goods inside trailer (visible after warehouse pickup) */}
                        <g className="auth-truck-cargo">
                            <rect x="14" y="16" width="18" height="18" rx="3" fill="#E8F8F0" stroke="#1D955A" strokeWidth="1.5" />
                            <rect x="35" y="16" width="18" height="18" rx="3" fill="#24B36B" fillOpacity="0.22" stroke="#1D955A" strokeWidth="1.5" />
                            <rect x="56" y="18" width="16" height="16" rx="3" fill="#E8F8F0" stroke="#1D955A" strokeWidth="1.5" />
                        </g>

                        {/* Cab */}
                        <path
                            d="M 82 14 H 99 L 111 26 V 40 H 82 V 14 Z"
                            fill="#E8F8F0"
                            stroke="#24B36B"
                            strokeWidth="1.75"
                            strokeLinejoin="round"
                        />
                        {/* Windshield */}
                        <path
                            d="M 87 18 H 97 L 105 26 H 87 V 18 Z"
                            fill="#FFFFFF"
                            stroke="#1D955A"
                            strokeOpacity="0.55"
                            strokeWidth="1.25"
                            strokeLinejoin="round"
                        />
                        {/* Headlight */}
                        <rect x="108" y="31" width="3.5" height="3" rx="1" fill="#24B36B" />
                        {/* Chassis */}
                        <line x1="4" y1="40" x2="113" y2="40" stroke="#1D955A" strokeWidth="2" strokeLinecap="round" />

                        {/* Rear & Front Wheels */}
                        <g className="auth-bg-wheel">
                            <circle cx="24" cy="43" r="7.5" fill="#FFFFFF" stroke="#1D955A" strokeWidth="1.75" />
                            <circle cx="24" cy="43" r="2.6" fill="#24B36B" />
                            <line x1="24" y1="36.5" x2="24" y2="49.5" stroke="#1D955A" strokeOpacity="0.45" strokeWidth="1.1" />
                        </g>
                        <g className="auth-bg-wheel">
                            <circle cx="96" cy="43" r="7.5" fill="#FFFFFF" stroke="#1D955A" strokeWidth="1.75" />
                            <circle cx="96" cy="43" r="2.6" fill="#24B36B" />
                            <line x1="96" y1="36.5" x2="96" y2="49.5" stroke="#1D955A" strokeOpacity="0.45" strokeWidth="1.1" />
                        </g>
                    </g>
                </g>
            </svg>
        </div>
    );
}
