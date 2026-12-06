import { ArrowDown } from 'lucide-react';

export default function Hero() {
    return (
        <section className="hero" id="home">
            <div className="container hero-inner">
                <p className="hero-status animate-reveal stagger-1">
                    <span className="hero-dot" aria-hidden="true" />
                    Open to opportunities
                </p>
                <h1 className="hero-wordmark animate-reveal stagger-2">Rajeshwar</h1>
                <p className="hero-role animate-reveal stagger-3">
                    Full-stack developer building web, mobile and desktop products that ship.
                </p>
                <div className="hero-actions animate-reveal stagger-4">
                    <a className="btn btn--primary" href="#work">
                        View work
                        <ArrowDown aria-hidden="true" />
                    </a>
                </div>
            </div>
            <div className="container hero-foot animate-reveal stagger-5">
                <span>Bhilai, India</span>
                <span>React · React Native · Node.js · AWS</span>
            </div>
        </section>
    );
}
