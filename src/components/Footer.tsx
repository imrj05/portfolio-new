import { socialLinks } from '../data/portfolio';
import Reveal from './Reveal';

export default function Footer() {
    const year = new Date().getFullYear();

    return (
        <footer className="site-footer" id="contact">
            <div className="container">
                <Reveal>
                    <h2 className="footer-title">Let’s talk</h2>
                    <a className="footer-email" href={`mailto:${socialLinks.email}`}>
                        {socialLinks.email}
                    </a>
                </Reveal>

                <div className="footer-base">
                    <span>© {year} Rajeshwar Kashyap</span>
                    <nav className="footer-links" aria-label="Social links">
                        <a href={socialLinks.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
                        <a href={socialLinks.github} target="_blank" rel="noopener noreferrer">GitHub</a>
                        <a href={socialLinks.twitter} target="_blank" rel="noopener noreferrer">X / Twitter</a>
                    </nav>
                </div>
            </div>
        </footer>
    );
}
