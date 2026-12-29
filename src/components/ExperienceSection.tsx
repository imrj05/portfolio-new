import { useState } from 'react';
import { Plus } from 'lucide-react';
import Section from './Section';
import Reveal from './Reveal';
import {
    experience,
    formatExperienceRange,
    getTotalExperienceDuration,
    type Experience,
} from '../data/portfolio';

function ExperienceRow({ entry }: { entry: Experience }) {
    const [open, setOpen] = useState(Boolean(entry.current));
    const panelId = `experience-${entry.startDate}`;

    return (
        <div className="xp-row" data-open={open || undefined}>
            <h3 className="xp-heading">
                <button
                    type="button"
                    className="xp-trigger"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpen((value) => !value)}
                >
                    <span className="xp-company">{entry.company}</span>
                    <span className="xp-role">{entry.role}</span>
                    <span className="xp-period">{formatExperienceRange(entry)}</span>
                    <Plus className="xp-icon" aria-hidden="true" />
                </button>
            </h3>
            <div className="xp-panel" id={panelId}>
                <div className="xp-panel-inner">
                    <p className="xp-description">{entry.description}</p>
                    <p className="xp-detail">{entry.skills.join(', ')}</p>
                    {entry.url ? (
                        <a className="link" href={entry.url} target="_blank" rel="noopener noreferrer">
                            Visit {entry.company}
                        </a>
                    ) : null}
                </div>
            </div>
        </div>
    );
}

export default function ExperienceSection() {
    return (
        <Section
            id="experience"
            title="Experience"
            intro={`${getTotalExperienceDuration()} across full-stack product development, APIs and team coordination.`}
        >
            <Reveal className="rows">
                {experience.map((entry) => (
                    <ExperienceRow entry={entry} key={entry.startDate} />
                ))}
            </Reveal>
        </Section>
    );
}
