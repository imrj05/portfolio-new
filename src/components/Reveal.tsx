import { useEffect, useRef, type ReactNode } from 'react';

interface RevealProps {
    className?: string;
    children: ReactNode;
}

/** Fades its content in once, the first time it scrolls into view. Styles live in index.css. */
export default function Reveal({ className, children }: RevealProps) {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const element = ref.current;
        if (!element) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                // Content already scrolled past (a hash link, a restored position) shows too.
                if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
                    element.dataset.revealed = '';
                    observer.disconnect();
                }
            },
            { rootMargin: '0px 0px -8% 0px' }
        );

        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    return (
        <div ref={ref} className={className ? `reveal ${className}` : 'reveal'}>
            {children}
        </div>
    );
}
