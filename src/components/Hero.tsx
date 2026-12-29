export default function Hero() {
    return (
        <section className="hero" id="home">
            <div className="container">
                <h1 className="hero-title">
                    <span className="hero-name enter">Rajeshwar Kashyap</span>{' '}
                    <span className="hero-role enter enter-1">
                        Full-stack developer building web, mobile and desktop products that ship.
                    </span>
                </h1>
                <p className="hero-summary enter enter-2">
                    I build scalable web and mobile applications with React, React Native, Node.js
                    and AWS, helping teams ship fast without sacrificing quality.
                </p>
                <div className="hero-actions enter enter-3">
                    <a className="btn btn--primary" href="#work">View work</a>
                    <p className="hero-status">
                        <span className="status-dot" aria-hidden="true" />
                        Open to opportunities, based in Bhilai, India
                    </p>
                </div>
            </div>
        </section>
    );
}
