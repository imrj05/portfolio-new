import { Link, Navigate, useParams } from 'react-router-dom';
import ProjectCover from '../components/ProjectCover';
import Reveal from '../components/Reveal';
import { getProjectBySlug, withUtm } from '../data/portfolio';

export default function ProjectDetailPage() {
    const { slug } = useParams<{ slug: string }>();
    const project = slug ? getProjectBySlug(slug) : undefined;

    if (!project) return <Navigate to="/" replace />;

    const repoUrl = withUtm(`https://github.com/${project.githubUser}/${project.githubRepo}`);
    const blocks = [{ title: 'Overview', body: project.overview }, ...project.sections];

    return (
        <main className="main-content" id="main" tabIndex={-1}>
            <article className="page container" key={project.slug}>
                <Link to="/#work" className="back-link enter">Back to work</Link>
                <h1 className="page-title enter enter-1">{project.name}</h1>
                <p className="page-intro enter enter-2">{project.description}</p>
                <div className="link-row enter enter-3">
                    {project.links?.map((link) => (
                        <a className="link" href={link.href} key={link.href} target="_blank" rel="noopener noreferrer">
                            {link.label}
                        </a>
                    ))}
                    <a className="link" href={repoUrl} target="_blank" rel="noopener noreferrer">
                        View repository
                    </a>
                </div>

                {project.screenshots ? (
                    <div className="project-cover enter enter-3">
                        <ProjectCover project={project} alt={`${project.name} screenshot`} eager />
                    </div>
                ) : null}

                <div className="project-grid">
                    <div>
                        {blocks.map((block) => (
                            <Reveal className="project-block" key={block.title}>
                                <h2 className="project-heading">{block.title}</h2>
                                {block.body.map((paragraph) => (
                                    <p className="project-text" key={paragraph}>{paragraph}</p>
                                ))}
                            </Reveal>
                        ))}
                    </div>

                    <Reveal className="project-aside">
                        <dl>
                            <div>
                                <dt>Type</dt>
                                <dd>{project.category}</dd>
                            </div>
                            <div>
                                <dt>Built with</dt>
                                <dd>{project.technologies.join(', ')}</dd>
                            </div>
                            <div>
                                <dt>Highlights</dt>
                                {project.highlights.map((highlight) => (
                                    <dd key={highlight}>{highlight}</dd>
                                ))}
                            </div>
                        </dl>
                    </Reveal>
                </div>
            </article>
        </main>
    );
}
