import Section from './Section';
import Reveal from './Reveal';
import { about, techStack } from '../data/portfolio';

const facts = about.highlights.filter((highlight) => highlight.label !== 'Location');

export default function AboutSection() {
    return (
        <Section id="about" title="About">
            <Reveal className="about-lead">
                <img
                    src="/branding/avatar.jpg"
                    alt="Illustrated portrait of Rajeshwar Kashyap"
                    className="about-avatar"
                    width={400}
                    height={400}
                    loading="lazy"
                />
                <p className="about-text">{about.summary}</p>
            </Reveal>

            <Reveal>
                <dl className="about-facts">
                    {facts.map((fact) => (
                        <div className="about-fact" key={fact.label}>
                            <dt>{fact.label}</dt>
                            <dd>{fact.value}</dd>
                        </div>
                    ))}
                </dl>
            </Reveal>

            <Reveal>
                <dl className="about-stack">
                    {techStack.map((category) => (
                        <div className="about-stack-row" key={category.label}>
                            <dt>{category.label}</dt>
                            <dd>{category.items.join(', ')}</dd>
                        </div>
                    ))}
                </dl>
            </Reveal>
        </Section>
    );
}
