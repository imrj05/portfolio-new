import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { loadSeoRoutes, projectRoot } from './load-seo-routes.mjs';

const execFileAsync = promisify(execFile);

const chromeCandidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
].filter(Boolean);

const chrome = chromeCandidates.find((candidate) => existsSync(candidate));
if (!chrome) {
    console.error('Chrome not found. Set CHROME_PATH to a Chrome or Chromium binary.');
    process.exit(1);
}

function escapeHtml(value) {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

async function toDataUrl(publicPath) {
    const file = path.join(projectRoot, 'public', publicPath.replace(/^\//, ''));
    const extension = path.extname(file).toLowerCase();
    const mime = extension === '.jpg' || extension === '.jpeg' ? 'image/jpeg' : `image/${extension.slice(1)}`;
    const data = await readFile(file);
    return `data:${mime};base64,${data.toString('base64')}`;
}

// One poster design for every card. The portrait and the project screenshots
// keep their own aspect ratios, so the block is sized by its content.
const HOME_PORTRAIT = '/branding/avatar.jpg';

const THEMES = {
    light: {
        bg: '#ebebeb',
        ink: '#161616',
        muted: '#5f5f66',
        dot: 'rgba(22, 22, 22, 0.22)',
        accent: '#16a34a',
        edge: 'rgba(22, 22, 22, 0.10)',
    },
    dark: {
        bg: '#0a0a0a',
        ink: '#f5f5f6',
        muted: '#a1a1aa',
        dot: 'rgba(245, 245, 246, 0.20)',
        accent: '#4ade80',
        edge: 'rgba(245, 245, 246, 0.12)',
    },
};

function truncate(text, limit) {
    if (text.length <= limit) return text;
    const cut = text.slice(0, limit);
    return `${cut.slice(0, cut.lastIndexOf(' '))}…`;
}

function renderPoster({ theme, eyebrow, headline, description, image, imageSize }) {
    const dots = '<i></i>'.repeat(84);

    return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
<style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body { width: 1200px; height: 630px; overflow: hidden; }
    body {
        background: ${theme.bg};
        color: ${theme.ink};
        font-family: 'Inter Tight', system-ui, -apple-system, sans-serif;
    }
    .card { position: relative; width: 1200px; height: 630px; }
    .dots {
        position: absolute;
        left: 40px;
        top: 26px;
        display: grid;
        grid-template-columns: repeat(12, 46px);
        grid-auto-rows: 46px;
    }
    .dots i { width: 4px; height: 4px; border-radius: 50%; background: ${theme.dot}; }
    .wordmark {
        position: absolute;
        right: 40px;
        top: 40px;
        font-size: 92px;
        font-weight: 600;
        letter-spacing: -0.05em;
        line-height: 1;
    }
    .wordmark .dot { color: ${theme.accent}; }
    .image {
        position: absolute;
        left: 40px;
        bottom: 44px;
        object-fit: cover;
        object-position: left top;
        border: 1px solid ${theme.edge};
    }
    .text {
        position: absolute;
        bottom: 52px;
        width: 620px;
        text-align: right;
        right: 40px;
    }
    /* Without an image the statement takes the place the portrait or
       screenshot would have occupied, so the left column stays in use. */
    .text--left { left: 40px; right: auto; text-align: left; }
    .eyebrow {
        font-family: 'JetBrains Mono', monospace;
        font-size: 15px;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: ${theme.accent};
    }
    h1 {
        margin-top: 16px;
        font-size: 44px;
        font-weight: 500;
        line-height: 1.2;
        letter-spacing: -0.02em;
        text-wrap: balance;
    }
    .desc {
        margin-top: 16px;
        font-size: 19px;
        line-height: 1.45;
        color: ${theme.muted};
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }
</style>
</head>
<body>
<div class="card">
    <div class="dots">${dots}</div>
    <div class="wordmark">rajeshwar<span class="dot">.</span></div>
    ${image ? `<img class="image" style="width:${imageSize.width}px;height:${imageSize.height}px" src="${image}" alt="" />` : ''}
    <div class="text${image ? '' : ' text--left'}">
        <p class="eyebrow">${escapeHtml(eyebrow)}</p>
        <h1>${escapeHtml(headline)}</h1>
        ${description ? `<p class="desc">${escapeHtml(description)}</p>` : ''}
    </div>
</div>
</body>
</html>`;
}

const routes = await loadSeoRoutes();
const only = process.argv.slice(2);
const cards = routes.filter(
    (route) => route.card && (only.length === 0 || only.some((name) => route.card.imagePath.endsWith(name)))
);
const outputDir = path.join(projectRoot, 'public', 'og');
await mkdir(outputDir, { recursive: true });

const htmlDir = await mkdtemp(path.join(os.tmpdir(), 'og-html-'));

try {
    for (const route of cards) {
        const { card } = route;
        const isHome = route.path === '/';
        const image = isHome ? await toDataUrl(HOME_PORTRAIT) : card.screenshot ? await toDataUrl(card.screenshot) : '';

        const poster = {
            eyebrow: card.eyebrow,
            headline: card.headline,
            description: isHome ? '' : truncate(card.description, 130),
            image,
            imageSize: isHome ? { width: 400, height: 400 } : { width: 500, height: 312 },
        };

        const name = path.basename(card.imagePath);
        const darkName = name.replace(/\.png$/, '-dark.png');
        const jobs = [
            { name, html: renderPoster({ ...poster, theme: THEMES.light }) },
            { name: darkName, html: renderPoster({ ...poster, theme: THEMES.dark }) },
        ];

        for (const job of jobs) {
            const htmlPath = path.join(htmlDir, `${path.basename(job.name, '.png')}.html`);
            const outputPath = path.join(outputDir, job.name);

            await writeFile(htmlPath, job.html);
            await execFileAsync(
                chrome,
                [
                    '--headless=new',
                    '--disable-gpu',
                    '--hide-scrollbars',
                    '--no-sandbox',
                    '--force-device-scale-factor=1',
                    '--window-size=1200,630',
                    '--virtual-time-budget=5000',
                    `--screenshot=${outputPath}`,
                    `file://${htmlPath}`,
                ],
                { timeout: 60000 }
            );

            console.log(`Generated ${path.relative(projectRoot, outputPath)}`);
        }
    }
} finally {
    await rm(htmlDir, { recursive: true, force: true });
}
