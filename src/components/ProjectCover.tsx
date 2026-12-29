import { useState } from 'react';
import { getProjectTone, type Project } from '../data/portfolio';

interface ProjectCoverProps {
    project: Project;
    /** Leave empty when the cover sits inside a link that already names the project. */
    alt?: string;
    eager?: boolean;
}

/** A project screenshot resting on its own flat, muted mat. */
export default function ProjectCover({ project, alt = '', eager = false }: ProjectCoverProps) {
    const [failed, setFailed] = useState(false);
    const showImage = project.screenshots && !failed;

    return (
        <div className="cover" data-tone={getProjectTone(project.slug)}>
            {showImage ? (
                <img
                    src={project.screenshots}
                    alt={alt}
                    className="cover-img"
                    width={1600}
                    height={1000}
                    loading={eager ? 'eager' : 'lazy'}
                    onError={() => setFailed(true)}
                />
            ) : (
                <span className="cover-name" aria-hidden="true">{project.name}</span>
            )}
        </div>
    );
}
