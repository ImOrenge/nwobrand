"use client";

import { useEffect, useRef } from "react";

interface Signal {
    x: number;
    y: number;
    startX: number;
    startY: number;
    direction: 'up' | 'down' | 'left' | 'right';
    speed: number;
    life: number;
    brightness: number;
    segments: { x: number; y: number }[];
}

interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    size: number;
}

const GRID_SIZE = 40;
const SIGNAL_SPEED = 4;
const MAX_SIGNALS = 200;
const SIGNAL_SPAWN_DELAY = 160; // ms

export default function GridSignalEffect() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const signalsRef = useRef<Signal[]>([]);
    const particlesRef = useRef<Particle[]>([]);
    const lastSpawnTime = useRef(0);
    const animationFrameId = useRef<number | undefined>(undefined);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d', { alpha: true });
        if (!ctx) return;

        // Set canvas size
        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        // Mouse move handler
        const handleMouseMove = (e: MouseEvent) => {
            const now = Date.now();
            if (now - lastSpawnTime.current > SIGNAL_SPAWN_DELAY) {
                spawnSignals(e.clientX, e.clientY);
                lastSpawnTime.current = now;
            }
        };

        window.addEventListener('mousemove', handleMouseMove);

        // Spawn signals from mouse position
        const spawnSignals = (x: number, y: number) => {
            // Snap to grid
            const gridX = Math.round(x / GRID_SIZE) * GRID_SIZE;
            const gridY = Math.round(y / GRID_SIZE) * GRID_SIZE;

            const directions: Signal['direction'][] = ['up', 'down', 'left', 'right'];

            // Spawn 2-3 signals in random directions
            const numSignals = Math.floor(Math.random() * 2) + 2;
            for (let i = 0; i < numSignals; i++) {
                const direction = directions[Math.floor(Math.random() * directions.length)];

                if (signalsRef.current.length < MAX_SIGNALS) {
                    signalsRef.current.push({
                        x: gridX,
                        y: gridY,
                        startX: gridX,
                        startY: gridY,
                        direction,
                        speed: SIGNAL_SPEED + Math.random() * 2,
                        life: 1.0,
                        brightness: 0.7 + Math.random() * 0.3,
                        segments: [{ x: gridX, y: gridY }]
                    });
                }
            }

            // Spawn particles that travel to screen edges
            for (let i = 0; i < 6; i++) {
                const angle = (Math.PI * 2 * i) / 6 + Math.random() * 0.5;
                const speed = 3 + Math.random() * 3;
                particlesRef.current.push({
                    x: gridX,
                    y: gridY,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    life: 1.0,
                    size: 1.5 + Math.random() * 1.5
                });
            }
        };

        // Animation loop
        const animate = () => {
            // Clear with transparency
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Update and draw signals
            signalsRef.current = signalsRef.current.filter(signal => {
                // Update position
                switch (signal.direction) {
                    case 'up':
                        signal.y -= signal.speed;
                        break;
                    case 'down':
                        signal.y += signal.speed;
                        break;
                    case 'left':
                        signal.x -= signal.speed;
                        break;
                    case 'right':
                        signal.x += signal.speed;
                        break;
                }

                // Add to segments for trail
                const lastSegment = signal.segments[signal.segments.length - 1];
                if (Math.abs(signal.x - lastSegment.x) > 8 || Math.abs(signal.y - lastSegment.y) > 8) {
                    signal.segments.push({ x: signal.x, y: signal.y });
                    if (signal.segments.length > 12) {
                        signal.segments.shift();
                    }
                }

                // Decay life more slowly to reach edges
                signal.life -= 0.003;

                // Random direction change at grid intersections
                const onGridX = Math.abs(signal.x % GRID_SIZE) < signal.speed;
                const onGridY = Math.abs(signal.y % GRID_SIZE) < signal.speed;

                if (onGridX && onGridY && Math.random() < 0.12) {
                    const allDirections: Signal['direction'][] = ['up', 'down', 'left', 'right'];
                    const possibleDirections = allDirections.filter(d => d !== signal.direction);
                    signal.direction = possibleDirections[Math.floor(Math.random() * possibleDirections.length)];
                }

                // Draw signal trail
                if (signal.segments.length > 1) {
                    for (let i = 1; i < signal.segments.length; i++) {
                        const seg1 = signal.segments[i - 1];
                        const seg2 = signal.segments[i];
                        const segmentLife = (i / signal.segments.length) * signal.life;

                        // Main line
                        ctx.strokeStyle = `rgba(52, 165, 255, ${segmentLife * signal.brightness * 0.7})`;
                        ctx.lineWidth = 2.5;
                        ctx.beginPath();
                        ctx.moveTo(seg1.x, seg1.y);
                        ctx.lineTo(seg2.x, seg2.y);
                        ctx.stroke();

                        // Glow effect
                        ctx.strokeStyle = `rgba(100, 200, 255, ${segmentLife * signal.brightness * 0.25})`;
                        ctx.lineWidth = 8;
                        ctx.beginPath();
                        ctx.moveTo(seg1.x, seg1.y);
                        ctx.lineTo(seg2.x, seg2.y);
                        ctx.stroke();
                    }
                }

                // Draw signal head
                ctx.fillStyle = `rgba(180, 230, 255, ${signal.life * signal.brightness})`;
                ctx.shadowBlur = 15;
                ctx.shadowColor = '#34A5FF';
                ctx.beginPath();
                ctx.arc(signal.x, signal.y, 3.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowBlur = 0;

                // Keep if alive and near screen (extended bounds for edge travel)
                return signal.life > 0 &&
                    signal.x > -200 && signal.x < canvas.width + 200 &&
                    signal.y > -200 && signal.y < canvas.height + 200;
            });

            // Update and draw particles - they travel to screen edges
            particlesRef.current = particlesRef.current.filter(particle => {
                particle.x += particle.vx;
                particle.y += particle.vy;
                particle.life -= 0.008; // Slower decay to reach edges

                // Draw particle
                const alpha = particle.life * 0.9;
                ctx.fillStyle = `rgba(52, 165, 255, ${alpha})`;
                ctx.shadowBlur = 8;
                ctx.shadowColor = '#34A5FF';
                ctx.beginPath();
                ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowBlur = 0;

                // Small glow
                ctx.fillStyle = `rgba(100, 200, 255, ${alpha * 0.3})`;
                ctx.beginPath();
                ctx.arc(particle.x, particle.y, particle.size * 2, 0, Math.PI * 2);
                ctx.fill();

                // Keep until off-screen or dead
                return particle.life > 0 &&
                    particle.x > -50 && particle.x < canvas.width + 50 &&
                    particle.y > -50 && particle.y < canvas.height + 50;
            });

            animationFrameId.current = requestAnimationFrame(animate);
        };

        animate();

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('resize', resizeCanvas);
            if (animationFrameId.current) {
                cancelAnimationFrame(animationFrameId.current);
            }
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 pointer-events-none z-5"
            style={{ background: 'transparent' }}
        />
    );
}
