import { useState } from 'react';
import { ArrowDown, Pause, Play } from 'lucide-react';
import Halftone from './Halftone';

export default function Hero() {
    const [motionPaused, setMotionPaused] = useState(false);

    return (
        <section className="hero" id="home">
            <Halftone animated paused={motionPaused} fadeBottom className="hero-halftone" />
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
                <span className="hero-foot-end">
                    <span>React · React Native · Node.js · AWS</span>
                    <button
                        type="button"
                        className="hero-motion-toggle"
                        onClick={() => setMotionPaused((paused) => !paused)}
                        aria-label={motionPaused ? 'Play background animation' : 'Pause background animation'}
                    >
                        {motionPaused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
                    </button>
                </span>
            </div>
        </section>
    );
}
