import { Link } from 'react-router-dom';
import ProjectCover from '../components/ProjectCover';
import Reveal from '../components/Reveal';
import { showcaseApps, type ShowcaseApp } from '../data/showcase';

function ShowcaseCard({ app }: { app: ShowcaseApp }) {
    const { project } = app;

    return (
        <article className="showcase-card">
            <a
                href={app.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="work-item"
                aria-label={`Open ${project.name}: ${app.liveLabel}`}
            >
                <ProjectCover project={project} />
            </a>
            <h2 className="showcase-name">{project.name}</h2>
            <p className="item-text">{project.description}</p>
            <p className="showcase-tech">{project.technologies.slice(0, 4).join(', ')}</p>
            <div className="link-row">
                <a href={app.liveUrl} target="_blank" rel="noopener noreferrer" className="link">
                    {app.liveLabel}
                </a>
                <a href={app.repoUrl} target="_blank" rel="noopener noreferrer" className="link">
                    Source
                </a>
            </div>
        </article>
    );
}

export default function ShowcasePage() {
    return (
        <main className="main-content" id="main" tabIndex={-1}>
            <section className="page container">
                <Link to="/" className="back-link enter">Back</Link>
                <h1 className="page-title enter enter-1">Showcase</h1>
                <p className="page-intro enter enter-2">
                    Shipped apps and tools you can open right now, each with a live link and its source.
                </p>

                <div className="showcase-grid">
                    {showcaseApps.map((app) => (
                        <Reveal key={app.project.slug}>
                            <ShowcaseCard app={app} />
                        </Reveal>
                    ))}
                </div>
            </section>
        </main>
    );
}
