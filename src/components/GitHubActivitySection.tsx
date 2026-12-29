import Section from './Section';
import Reveal from './Reveal';
import { pinnedRepos, socialLinks } from '../data/portfolio';

export default function GitHubActivitySection() {
    return (
        <Section id="activity" title="Open source" intro="Selected repositories, straight from GitHub.">
            <Reveal className="rows">
                {pinnedRepos.map((repo) => (
                    <a
                        className="repo-row"
                        href={repo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        key={repo.name}
                    >
                        <span className="item-title">{repo.name}</span>
                        <span className="repo-language">{repo.language}</span>
                        <span className="item-text">{repo.description}</span>
                    </a>
                ))}
            </Reveal>
            <Reveal className="section-more">
                <a className="link" href={socialLinks.github} target="_blank" rel="noopener noreferrer">
                    See everything on GitHub
                </a>
            </Reveal>
        </Section>
    );
}
