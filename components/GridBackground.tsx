"use client";

import { useEffect, useState } from "react";

export default function GridBackground() {
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    const [mounted, setMounted] = useState(false);

    // Effects state
    const [ripples, setRipples] = useState<{ x: number; y: number; id: number }[]>([]);
    const [signals, setSignals] = useState<{ x: number; y: number; id: number; delay: number }[]>([]);

    useEffect(() => {
        setMounted(true);

        let lastRippleTime = 0;
        let lastSignalTime = 0;

        const RIPPLE_DELAY = 100; // ms between ripples
        const SIGNAL_DELAY = 200; // ms between signal bursts

        const handleMouseMove = (e: MouseEvent) => {
            setMousePosition({ x: e.clientX, y: e.clientY });

            const now = Date.now();

            // Ripple Effect Logic
            if (now - lastRippleTime > RIPPLE_DELAY) {
                const newRipple = { x: e.clientX, y: e.clientY, id: now };
                setRipples(prev => [...prev.slice(-4), newRipple]); // Keep max 5 ripples
                lastRippleTime = now;

                // Cleanup ripple after animation
                setTimeout(() => {
                    setRipples(prev => prev.filter(r => r.id !== newRipple.id));
                }, 1000);
            }

            // Directional Signal Logic
            if (now - lastSignalTime > SIGNAL_DELAY) {
                // Spawn 4 signals (one for each direction)
                const newSignals = [0, 1, 2, 3].map(i => ({ x: e.clientX, y: e.clientY, id: now + i, delay: i * 50 }));
                setSignals(prev => [...prev.slice(-20), ...newSignals]); // Keep max 20 signals
                lastSignalTime = now;

                // Cleanup signals after animation
                setTimeout(() => {
                    setSignals(prev => prev.filter(s => s.id < now));
                }, 1000);
            }
        };

        window.addEventListener("mousemove", handleMouseMove);
        return () => window.removeEventListener("mousemove", handleMouseMove);
    }, []);

    if (!mounted) return null;

    return (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
            {/* Base dim grid */}
            <div
                className="absolute inset-0 z-0 opacity-20"
                style={{
                    backgroundSize: "40px 40px",
                    backgroundImage: `
            linear-gradient(to right, var(--grid-line) 1px, transparent 1px),
            linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px)
          `
                }}
            />

            {/* Ripples */}
            {ripples.map((ripple) => (
                <div
                    key={ripple.id}
                    className="absolute inset-0 z-10"
                    style={{
                        backgroundSize: "40px 40px",
                        backgroundImage: `
              linear-gradient(to right, white 1px, transparent 1px),
              linear-gradient(to bottom, white 1px, transparent 1px)
            `,
                        maskImage: `radial-gradient(circle at ${ripple.x}px ${ripple.y}px, transparent 0%, white 0%, transparent 0%)`,
                        WebkitMaskImage: `radial-gradient(circle at ${ripple.x}px ${ripple.y}px, transparent 0%, white 0%, transparent 0%)`,
                        animation: 'ripple-spread 1s ease-out forwards'
                    }}
                />
            ))}

            {/* Mouse Signals */}
            {signals.map((signal, i) => (
                <div key={signal.id} className="absolute z-20 pointer-events-none">
                    {/* Top */}
                    {i % 4 === 0 && (
                        <div
                            className="absolute w-[2px] bg-accent"
                            style={{
                                left: signal.x,
                                top: signal.y,
                                animation: 'spread-top 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards'
                            }}
                        />
                    )}
                    {/* Bottom */}
                    {i % 4 === 1 && (
                        <div
                            className="absolute w-[2px] bg-accent"
                            style={{
                                left: signal.x,
                                top: signal.y,
                                animation: 'spread-bottom 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards'
                            }}
                        />
                    )}
                    {/* Left */}
                    {i % 4 === 2 && (
                        <div
                            className="absolute h-[2px] bg-accent"
                            style={{
                                left: signal.x,
                                top: signal.y,
                                animation: 'spread-left 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards'
                            }}
                        />
                    )}
                    {/* Right */}
                    {i % 4 === 3 && (
                        <div
                            className="absolute h-[2px] bg-accent"
                            style={{
                                left: signal.x,
                                top: signal.y,
                                animation: 'spread-right 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards'
                            }}
                        />
                    )}
                </div>
            ))}

            {/* Digital Signals (Random Background) */}
            {/* Horizontal Signals */}
            {[...Array(5)].map((_, i) => (
                <div
                    key={`h-${i}`}
                    className="absolute h-[1px] bg-accent shadow-[0_0_5px_var(--accent)] z-20"
                    style={{
                        top: `${Math.floor(Math.random() * 100) * 40}px`, // Snap to grid roughly
                        left: 0,
                        width: '100px',
                        opacity: 0,
                        animation: `grid-move-x ${3 + Math.random() * 5}s linear infinite`,
                        animationDelay: `${Math.random() * 5}s`
                    }}
                />
            ))}

            {/* Vertical Signals */}
            {[...Array(5)].map((_, i) => (
                <div
                    key={`v-${i}`}
                    className="absolute w-[1px] bg-accent shadow-[0_0_5px_var(--accent)] z-20"
                    style={{
                        left: `${Math.floor(Math.random() * 100) * 40}px`, // Snap to grid roughly
                        top: 0,
                        height: '100px',
                        opacity: 0,
                        animation: `grid-move-y ${3 + Math.random() * 5}s linear infinite`,
                        animationDelay: `${Math.random() * 5}s`
                    }}
                />
            ))}

            {/* Glowing grid revealed by mouse */}
            <div
                className="absolute inset-0 z-10 opacity-100 transition-opacity duration-300"
                style={{
                    backgroundSize: "40px 40px",
                    backgroundImage: `
            linear-gradient(to right, var(--accent) 1px, transparent 1px),
            linear-gradient(to bottom, var(--accent) 1px, transparent 1px)
          `,
                    maskImage: `radial-gradient(300px circle at ${mousePosition.x}px ${mousePosition.y}px, black, transparent 100%)`,
                    WebkitMaskImage: `radial-gradient(300px circle at ${mousePosition.x}px ${mousePosition.y}px, black, transparent 100%)`
                }}
            />
        </div>
    );
}
