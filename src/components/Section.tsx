import type { ReactNode } from 'react';
import Reveal from './Reveal';

interface SectionProps {
    id: string;
    title: string;
    intro?: string;
    /** `split` keeps the heading beside the content; `stacked` puts it above. */
    layout?: 'split' | 'stacked';
    children: ReactNode;
}

export default function Section({ id, title, intro, layout = 'split', children }: SectionProps) {
    const headingId = `${id}-title`;

    return (
        <section id={id} className={`section section--${layout}`} aria-labelledby={headingId}>
            <div className="container section-inner">
                <Reveal className="section-head">
                    <h2 className="section-title" id={headingId}>{title}</h2>
                    {intro ? <p className="section-intro">{intro}</p> : null}
                </Reveal>
                <div className="section-body">{children}</div>
            </div>
        </section>
    );
}
