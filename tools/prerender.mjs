// Runs after "vite build". Writes one ready-made HTML file per public page, so search engines
// and link previews see the real text without running JavaScript, plus sitemap.xml and llms.txt.
// The browser still loads the latest content from the database, so admin edits show at once.
// The ready-made copy catches up the next time the site is deployed.
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const outDir = path.resolve(process.argv[2] || 'dist');
const tempDir = path.resolve('node_modules/.prerender');

await build({ logLevel: 'warn', build: { ssr: 'src/prerender.jsx', outDir: tempDir, emptyOutDir: true, copyPublicDir: false } });
const site = await import(pathToFileURL(path.join(tempDir, 'prerender.js')));

const shell = await fs.readFile(path.join(outDir, 'index.html'), 'utf8');
if (!shell.includes('<!--prerendered-->')) throw new Error('The page shell has changed: <!--prerendered--> is missing.');

const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';

// The admin area has no ready-made copy. Any other address without one answers "not found" (404.html).
// That page still starts the site, so visitors can open a service added since the last deploy;
// search engines pick it up after the next deploy.
await fs.writeFile(path.join(outDir, 'app.html'), shell.replace('<!--prerendered-->', ''));
await fs.writeFile(path.join(outDir, '404.html'),
  shell.replace('<!--prerendered-->', '').replace('</head>', '  <meta name="robots" content="noindex" data-seo />\n  </head>'));

const content = await site.loadContent();
const paths = site.publicPaths(content);

for (const page of paths) {
  const seo = site.seoFor(page, content);
  const html = site.renderPage(page, content)
    // Images stored inside the database would make each page megabytes long
    .replace(/data:image\/[^"')&\s]{2000,}/g, BLANK)
    // The forms work once the page has fully loaded, not before
    .replace(/<form/g, '<form inert=""');
  if (!/<h1[ >]/.test(html)) throw new Error(`${page} has no main heading.`);

  const head = site.headTags(seo).map(([tag, attributes]) =>
    `<${tag} ${Object.entries(attributes).map(([key, value]) => `${key}="${escape(value)}"`).join(' ')} data-seo />`);
  head.push(`<script type="application/ld+json" data-seo>${site.structuredData(seo)}</script>`);

  const file = shell
    .replace(/<title>.*?<\/title>/s, () => `<title>${escape(seo.title)}</title>`)
    .replace('</head>', () => `  ${head.join('\n    ')}\n  </head>`)
    .replace('<!--prerendered-->', () => `<div id="prerendered">${html}</div>`);
  const target = path.join(outDir, page, 'index.html');
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, file);
}

await fs.writeFile(path.join(outDir, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${
    paths.map(page => `  <url><loc>${escape(site.seoFor(page, content).url)}</loc></url>`).join('\n')}\n</urlset>\n`);
await fs.writeFile(path.join(outDir, 'llms.txt'), site.aiSummary(content));
await fs.rm(tempDir, { recursive: true });
console.log(`Wrote ${paths.length} pages, sitemap.xml and llms.txt`);
