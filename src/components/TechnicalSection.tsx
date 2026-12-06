import Halftone from './Halftone';

interface TechnicalSectionProps {
    id?: string;
    label: string;
    intro?: string;
    meta?: string;
    children: React.ReactNode;
}

export default function TechnicalSection({ id, label, intro, meta, children }: TechnicalSectionProps) {
    const headingId = id ? `${id}-title` : undefined;
    // Stable per-section seed so each still field shows a different slice of the pattern.
    const seed = (id ?? label).split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 97;

    return (
        <section id={id} className="section" aria-labelledby={headingId}>
            <Halftone seed={seed} className="section-halftone" />
            <div className="container">
                <header className="section-head">
                    <h2 className="section-label" id={headingId}>
                        <span aria-hidden="true">[ </span>
                        {label}
                        <span aria-hidden="true"> ]</span>
                    </h2>
                    {intro ? <p className="section-intro">{intro}</p> : null}
                    {meta ? <span className="section-meta">{meta}</span> : null}
                </header>
                {children}
            </div>
        </section>
    );
}
