import { useEffect, useRef } from 'react';

interface HalftoneProps {
    /** Animate the field (hero only). Static fields draw one frame and only redraw on resize or theme change. */
    animated?: boolean;
    /** Freeze an animated field on its current frame. */
    paused?: boolean;
    /** Moment in the wave pattern to draw, so every static field looks different. */
    seed?: number;
    /** Shrink dots toward the bottom edge so the field melts into the next section. */
    fadeBottom?: boolean;
    className?: string;
}

const SPACING = 14; // CSS px between dot centres
const MAX_RADIUS = SPACING * 0.42;
const FRAME_MS = 1000 / 30; // a slow field doesn't need 60fps
const POINTER_RADIUS = 160;

function readDotColor() {
    return getComputedStyle(document.documentElement).getPropertyValue('--text-label').trim() || '#888';
}

/**
 * Decorative halftone field: a grid of dots whose size follows a drifting
 * interference pattern. Animated fields also bloom softly under the pointer.
 * Placement and fading are handled by a CSS mask on the canvas class.
 */
export default function Halftone({ animated = false, paused = false, seed = 0, fadeBottom = false, className = '' }: HalftoneProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const pausedRef = useRef(paused);
    const wakeRef = useRef<() => void>(() => {});

    useEffect(() => {
        pausedRef.current = paused;
        wakeRef.current();
    }, [paused]);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

        let width = 0;
        let height = 0;
        let color = readDotColor();
        let time = seed;
        let lastFrame = 0;
        let frameId = 0;
        let inView = true;
        // Pointer position eases toward its target so the bloom glides.
        const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, strength: 0, target: 0 };

        const draw = () => {
            ctx.clearRect(0, 0, width, height);
            ctx.fillStyle = color;
            ctx.beginPath();

            const cols = Math.ceil(width / SPACING) + 1;
            const rows = Math.ceil(height / SPACING) + 1;
            const offsetX = (width - (cols - 1) * SPACING) / 2;
            const t = time;

            for (let row = 0; row < rows; row++) {
                const y = row * SPACING;
                const edgeFade = fadeBottom ? Math.min(1, Math.max(0, (height - y) / (height * 0.35))) : 1;
                if (edgeFade <= 0) continue;
                // Offset every other row for a classic halftone screen.
                const rowShift = row % 2 === 0 ? 0 : SPACING / 2;

                for (let col = 0; col < cols; col++) {
                    const x = offsetX + col * SPACING + rowShift;

                    let v =
                        0.5 +
                        0.3 * Math.sin(x * 0.0105 + t * 0.55) * Math.cos(y * 0.0125 - t * 0.4) +
                        0.2 * Math.sin((x + y) * 0.0065 - t * 0.3);

                    if (pointer.strength > 0.01) {
                        const dx = x - pointer.x;
                        const dy = y - pointer.y;
                        const falloff = Math.exp(-(dx * dx + dy * dy) / (2 * POINTER_RADIUS * POINTER_RADIUS));
                        v += 0.55 * falloff * pointer.strength;
                    }

                    // Gamma pushes the field toward small dots, so it reads as texture, not pattern.
                    const r = MAX_RADIUS * Math.pow(Math.min(1, Math.max(0, v)), 1.8) * edgeFade;
                    if (r < 0.35) continue;
                    ctx.moveTo(x + r, y);
                    ctx.arc(x, y, r, 0, Math.PI * 2);
                }
            }

            ctx.fill();
        };

        const isAnimating = () =>
            animated && !reducedMotion.matches && !pausedRef.current && inView && !document.hidden;

        const tick = (now: number) => {
            frameId = 0;
            if (!isAnimating()) return;
            frameId = requestAnimationFrame(tick);
            if (now - lastFrame < FRAME_MS) return;
            const delta = lastFrame ? Math.min(now - lastFrame, 100) : FRAME_MS;
            lastFrame = now;
            time += delta / 1000;

            pointer.x += (pointer.tx - pointer.x) * 0.12;
            pointer.y += (pointer.ty - pointer.y) * 0.12;
            pointer.strength += (pointer.target - pointer.strength) * 0.08;
            draw();
        };

        const wake = () => {
            if (isAnimating()) {
                if (!frameId) {
                    lastFrame = 0;
                    frameId = requestAnimationFrame(tick);
                }
            } else {
                if (frameId) cancelAnimationFrame(frameId);
                frameId = 0;
                draw(); // leave a settled still frame
            }
        };
        wakeRef.current = wake;

        const resize = () => {
            const rect = canvas.getBoundingClientRect();
            // Still fields are faint background texture; a lower backing resolution saves memory.
            const dpr = Math.min(window.devicePixelRatio || 1, animated ? 2 : 1.5);
            width = rect.width;
            height = rect.height;
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            draw();
        };

        const onPointerMove = (event: PointerEvent) => {
            if (!finePointer.matches) return;
            const rect = canvas.getBoundingClientRect();
            pointer.tx = event.clientX - rect.left;
            pointer.ty = event.clientY - rect.top;
            if (pointer.target === 0) {
                pointer.x = pointer.tx;
                pointer.y = pointer.ty;
            }
            pointer.target = 1;
        };
        const onPointerLeave = () => {
            pointer.target = 0;
        };

        const resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(canvas);

        // Repaint in the new color when the theme toggles.
        const themeObserver = new MutationObserver(() => {
            color = readDotColor();
            draw();
        });
        themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

        const cleanups: Array<() => void> = [
            () => resizeObserver.disconnect(),
            () => themeObserver.disconnect(),
        ];

        if (animated) {
            const visibility = new IntersectionObserver(([entry]) => {
                inView = entry.isIntersecting;
                wake();
            });
            visibility.observe(canvas);

            const host = canvas.parentElement;
            host?.addEventListener('pointermove', onPointerMove);
            host?.addEventListener('pointerleave', onPointerLeave);
            document.addEventListener('visibilitychange', wake);
            reducedMotion.addEventListener('change', wake);

            cleanups.push(
                () => visibility.disconnect(),
                () => host?.removeEventListener('pointermove', onPointerMove),
                () => host?.removeEventListener('pointerleave', onPointerLeave),
                () => document.removeEventListener('visibilitychange', wake),
                () => reducedMotion.removeEventListener('change', wake),
            );
        }

        resize();
        wake();

        return () => {
            if (frameId) cancelAnimationFrame(frameId);
            cleanups.forEach((cleanup) => cleanup());
            wakeRef.current = () => {};
        };
    }, [animated, seed, fadeBottom]);

    return <canvas ref={canvasRef} className={`halftone ${className}`.trim()} aria-hidden="true" />;
}
