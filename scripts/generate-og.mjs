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
    const mime = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml' }[extension] ?? `image/${extension.slice(1)}`;
    const data = await readFile(file);
    return `data:${mime};base64,${data.toString('base64')}`;
}

// Colors come from the site's own custom properties, so the cards can't drift from it.
async function loadThemes() {
    const css = await readFile(path.join(projectRoot, 'src', 'index.css'), 'utf8');
    const readBlock = (selector) => {
        const start = css.indexOf(`${selector} {`);
        if (start === -1) throw new Error(`No "${selector}" block in src/index.css`);
        const block = css.slice(start, css.indexOf('}', start));
        return Object.fromEntries([...block.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, key, value]) => [key, value]));
    };

    return {
        light: { ...readBlock(':root'), logo: await toDataUrl('/branding/logo-light.svg') },
        dark: { ...readBlock("[data-theme='dark']"), logo: await toDataUrl('/branding/logo-dark.svg') },
    };
}

// Two layouts. With an image: text on the left, the image on its flat mat on the
// right, as on the site. Without one: a two-tone statement across the card.
function renderPoster({ theme, headline, category, description, image, imageKind, tone }) {
    return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400..600&display=block" rel="stylesheet" />
<style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body { width: 1200px; height: 630px; overflow: hidden; }
    body {
        display: flex;
        gap: 48px;
        padding: 40px;
        background: ${theme.background};
        color: ${theme['text-primary']};
        font-family: 'Geist', system-ui, -apple-system, sans-serif;
        -webkit-font-smoothing: antialiased;
    }
    .text {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 12px 0 16px 16px;
    }
    .logo { align-self: flex-start; height: 92px; margin-left: -8px; }
    h1 {
        font-size: 56px;
        font-weight: 500;
        line-height: 1.1;
        letter-spacing: -0.035em;
        text-wrap: balance;
    }
    .category { font-size: 28px; line-height: 1.3; margin-top: 8px; color: ${theme['text-label']}; }
    .desc { max-width: 680px; margin-top: 24px; font-size: 22px; line-height: 1.45; color: ${theme['text-secondary']}; text-wrap: pretty; }
    .statement { max-width: 980px; font-size: 68px; }
    .statement--beside { font-size: 50px; line-height: 1.14; }
    .statement span { display: block; color: ${theme['text-label']}; }
    .mat {
        flex: none;
        display: grid;
        place-items: center;
        width: 600px;
        border-radius: 24px;
        background: ${theme[`mat-${tone}`]};
    }
    .screenshot { width: 512px; border-radius: 10px; filter: drop-shadow(0 12px 20px rgb(0 0 0 / 0.18)); }
    .portrait { width: 360px; height: 360px; border-radius: 50%; }
    .mat--portrait { width: 500px; }
</style>
</head>
<body>
    <div class="text">
        <img class="logo" src="${theme.logo}" alt="" />
        ${
            category
                ? `<div>
            <h1>${escapeHtml(headline)}</h1>
            <p class="category">${escapeHtml(category)}</p>
            <p class="desc">${escapeHtml(description)}</p>
        </div>`
                : `<h1 class="statement${image ? ' statement--beside' : ''}">${escapeHtml(headline)}<span>${escapeHtml(description)}</span></h1>`
        }
    </div>
    ${image ? `<div class="mat mat--${imageKind}"><img class="${imageKind}" src="${image}" alt="" /></div>` : ''}
</body>
</html>`;
}

const HOME_PORTRAIT = '/branding/avatar.jpg';
const themes = await loadThemes();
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
            headline: card.headline,
            category: card.tone ? card.eyebrow : '',
            // Project descriptions open with a complete phrase; anything after the dash is detail.
            description: card.tone ? card.description.split(' — ')[0].replace(/\.?$/, '.') : card.description,
            image,
            imageKind: isHome ? 'portrait' : 'screenshot',
            tone: card.tone ?? 'sage',
        };

        const name = path.basename(card.imagePath);
        const darkName = name.replace(/\.png$/, '-dark.png');
        const jobs = [
            { name, html: renderPoster({ ...poster, theme: themes.light }) },
            { name: darkName, html: renderPoster({ ...poster, theme: themes.dark }) },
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
