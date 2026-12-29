import { Link } from 'react-router-dom';
import Section from './Section';
import Reveal from './Reveal';
import ProjectCover from './ProjectCover';
import { works } from '../data/portfolio';

export default function ProjectsSection() {
    return (
        <Section
            id="work"
            title="Work"
            intro="Native desktop clients, design systems, browser extensions and open-source packages."
            layout="stacked"
        >
            <div className="work-grid">
                {works.map((project, i) => (
                    <Reveal className="work-cell" key={project.slug}>
                        <Link to={`/projects/${project.slug}`} className="work-item">
                            <ProjectCover project={project} eager={i === 0} />
                            <span className="work-caption">
                                <span className="work-name">{project.name}</span>
                                <span className="work-category">{project.category}</span>
                            </span>
                        </Link>
                    </Reveal>
                ))}
            </div>
        </Section>
    );
}
