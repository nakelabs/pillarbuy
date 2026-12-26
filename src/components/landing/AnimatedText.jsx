import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Splits text into masked words and animates them upward with GSAP on scroll (or key change).
 */
export default function AnimatedText({
    text,
    as = 'h2',
    className = '',
    style,
    stagger = 0.045,
    duration = 0.8,
    triggerOnMount = false,
}) {
    const ref = useRef(null);
    const Tag = as;

    useLayoutEffect(() => {
        if (!ref.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const ctx = gsap.context(() => {
            const words = ref.current.querySelectorAll('.anim-word');
            if (!words.length) return;

            const animConfig = {
                yPercent: 115,
                rotate: 3,
                autoAlpha: 0,
                duration,
                stagger,
                ease: 'expo.out',
                clearProps: 'transform,opacity',
            };

            if (!triggerOnMount) {
                animConfig.scrollTrigger = {
                    trigger: ref.current,
                    start: 'top 86%',
                    once: true,
                };
            }

            gsap.from(words, animConfig);
        }, ref);

        return () => ctx.revert();
    }, [text, stagger, duration, triggerOnMount]);

    const lines = text.split('\n');

    return (
        <Tag ref={ref} aria-label={text.replace(/\n/g, ' ')} className={className} style={style}>
            {lines.map((line, li) => (
                <span key={li} className="block" aria-hidden="true">
                    {line.split(' ').map((word, wi) => (
                        <span key={`${li}-${wi}`}>
                            {wi > 0 && ' '}
                            <span className="inline-block overflow-hidden align-bottom pb-[0.06em]">
                                <span className="anim-word inline-block will-change-transform">
                                    {word}
                                </span>
                            </span>
                        </span>
                    ))}
                </span>
            ))}
        </Tag>
    );
}
