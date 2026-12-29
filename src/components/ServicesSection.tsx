import Section from './Section';
import Reveal from './Reveal';
import { services } from '../data/portfolio';

export default function ServicesSection() {
    return (
        <Section id="services" title="Services">
            <Reveal className="services-grid">
                {services.map((service) => (
                    <div key={service.title}>
                        <h3 className="item-title">{service.title}</h3>
                        <p className="item-text">{service.description}</p>
                    </div>
                ))}
            </Reveal>
        </Section>
    );
}
