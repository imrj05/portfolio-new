import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';
import { socialLinks } from '../data/portfolio';

const sectionLinks = [
    { label: 'Work', id: 'work' },
    { label: 'Experience', id: 'experience' },
    { label: 'About', id: 'about' },
];

const pageLinks = [
    { label: 'Showcase', href: '/showcase' },
];

/** Glides the pill behind whichever nav link is current. */
function moveIndicator(nav: HTMLElement, indicator: HTMLElement) {
    const current = nav.querySelector<HTMLElement>('[aria-current]');
    if (!current) {
        delete indicator.dataset.visible;
        return;
    }

    // Appearing from nothing: jump into place and only fade, rather than flying in from the left.
    const appearing = !('visible' in indicator.dataset);
    if (appearing) indicator.style.transition = 'none';
    indicator.style.width = `${current.offsetWidth}px`;
    indicator.style.translate = `${current.offsetLeft}px 0`;
    if (appearing) {
        void indicator.offsetWidth;
        indicator.style.transition = '';
    }
    indicator.dataset.visible = '';
}

export default function Header() {
    const location = useLocation();
    const isHome = location.pathname === '/';
    const [activeSection, setActiveSection] = useState('');
    const navRef = useRef<HTMLElement>(null);
    const indicatorRef = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        if (!isHome) return;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach(({ target, isIntersecting }) => {
                    setActiveSection((current) => {
                        if (isIntersecting) return target.id;
                        return current === target.id ? '' : current;
                    });
                });
            },
            { rootMargin: '-40% 0px -55% 0px' }
        );

        sectionLinks.forEach(({ id }) => {
            const element = document.getElementById(id);
            if (element) observer.observe(element);
        });

        return () => observer.disconnect();
    }, [isHome]);

    useLayoutEffect(() => {
        const nav = navRef.current;
        const indicator = indicatorRef.current;
        if (nav && indicator) moveIndicator(nav, indicator);
    }, [activeSection, location.pathname]);

    // Link widths change when the web font arrives or the layout switches.
    useEffect(() => {
        const nav = navRef.current;
        const indicator = indicatorRef.current;
        if (!nav || !indicator) return;

        const observer = new ResizeObserver(() => moveIndicator(nav, indicator));
        observer.observe(nav);
        return () => observer.disconnect();
    }, []);

    return (
        <header className="header">
            <div className="container header-content">
                <Link to="/" className="header-brand" aria-label="Rajeshwar Kashyap, home">
                    <img
                        src="/branding/logo-light.svg"
                        alt=""
                        className="header-logo header-logo--light"
                        width={870}
                        height={469}
                    />
                    <img
                        src="/branding/logo-dark.svg"
                        alt=""
                        className="header-logo header-logo--dark"
                        width={870}
                        height={469}
                    />
                </Link>

                <nav className="nav" aria-label="Main" ref={navRef}>
                    <span className="nav-indicator" aria-hidden="true" ref={indicatorRef} />
                    {sectionLinks.map(({ id, label }) =>
                        isHome ? (
                            <a
                                key={id}
                                href={`#${id}`}
                                className="nav-link"
                                aria-current={activeSection === id ? 'location' : undefined}
                            >
                                {label}
                            </a>
                        ) : (
                            <Link key={id} to={`/#${id}`} className="nav-link">
                                {label}
                            </Link>
                        )
                    )}
                    {pageLinks.map(({ href, label }) => (
                        <Link
                            key={href}
                            to={href}
                            className="nav-link"
                            aria-current={location.pathname.startsWith(href) ? 'page' : undefined}
                        >
                            {label}
                        </Link>
                    ))}
                </nav>

                <div className="header-actions">
                    <ThemeToggle />
                    <a href={`mailto:${socialLinks.email}`} className="header-contact">
                        Get in touch
                    </a>
                </div>
            </div>
        </header>
    );
}
