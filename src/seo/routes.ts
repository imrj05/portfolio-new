import { getProjectTone, getTotalExperienceYearsLabel, projects, type ProjectTone } from '../data/portfolio';
import { showcaseApps } from '../data/showcase';
import { SITE_URL } from './site';

// Card data is consumed by scripts/generate-og.mjs to render a 1200x630 image
// into public/og/. Routes without a card fall back to their `image` directly.
export interface OgCard {
    imagePath: string;
    eyebrow: string;
    headline: string;
    description: string;
    chips?: string[];
    screenshot?: string;
    tone?: ProjectTone;
}

export interface SeoRoute {
    path: string;
    url: string;
    title: string;
    description: string;
    heading: string;
    ogTitle: string;
    type: 'website';
    image: string;
    imageType: 'image/png';
    imageAlt: string;
    card?: OgCard;
}

// Years come from the experience timeline, the same source as the About section.
const HOME_DESCRIPTION = `Full-stack developer building scalable web and mobile apps with React, Node.js, and AWS. ${getTotalExperienceYearsLabel()} years shipping production products across fintech and SaaS.`;

const home: SeoRoute = {
    path: '/',
    url: `${SITE_URL}/`,
    title: 'Rajeshwar Kashyap | Full-Stack Developer',
    ogTitle: 'Rajeshwar Kashyap — Full-Stack Developer',
    description: HOME_DESCRIPTION,
    heading: 'Rajeshwar',
    type: 'website',
    image: `${SITE_URL}/og/og-home.png`,
    imageType: 'image/png',
    imageAlt: 'Rajeshwar Kashyap — Full-Stack Developer',
    card: {
        imagePath: '/og/og-home.png',
        eyebrow: 'Full-Stack Developer',
        headline: 'Rajeshwar Kashyap',
        description: 'Full-stack developer building web, mobile and desktop products that ship.',
    },
};

const showcase: SeoRoute = {
    path: '/showcase',
    url: `${SITE_URL}/showcase`,
    title: 'Showcase — Live apps by Rajeshwar Kashyap',
    ogTitle: 'Showcase — Live apps & tools',
    description: 'Shipped apps and tools you can open right now — each with a live link and its source.',
    heading: 'Showcase',
    type: 'website',
    image: `${SITE_URL}/og/og-showcase.png`,
    imageType: 'image/png',
    imageAlt: 'Showcase of live apps and tools by Rajeshwar Kashyap',
    card: {
        imagePath: '/og/og-showcase.png',
        eyebrow: 'Showcase',
        headline: 'Live apps & tools, ready to open.',
        description: 'Shipped software you can try right now — each with a live link and its source.',
        chips: showcaseApps.map((app) => app.project.name),
    },
};

const projectRoutes: SeoRoute[] = projects.map((project) => ({
    path: `/projects/${project.slug}`,
    url: `${SITE_URL}/projects/${project.slug}`,
    title: `${project.name} — ${project.category} by Rajeshwar Kashyap`,
    ogTitle: `${project.name} — ${project.category}`,
    description: project.description,
    heading: project.name,
    type: 'website',
    image: `${SITE_URL}/og/og-project-${project.slug}.png`,
    imageType: 'image/png',
    imageAlt: `${project.name} — ${project.category}`,
    card: {
        imagePath: `/og/og-project-${project.slug}.png`,
        eyebrow: project.category,
        headline: project.name,
        description: project.description,
        chips: project.technologies.slice(0, 5),
        screenshot: project.screenshots,
        tone: getProjectTone(project.slug),
    },
}));

export const seoRoutes: SeoRoute[] = [home, showcase, ...projectRoutes];

export function getSeoForPath(pathname: string): SeoRoute {
    const normalized = pathname.replace(/\/+$/, '') || '/';
    return seoRoutes.find((route) => route.path === normalized) ?? home;
}
