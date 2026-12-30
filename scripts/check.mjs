// Checks the finished site in dist/. Runs at the end of "npm run build" and stops the deploy if something is broken.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = 'dist';
if (!existsSync(DIST)) { console.error('There is no dist folder. Run "npm run build" first.'); process.exit(1); }

const files = readdirSync(DIST, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name));
const pages = Object.fromEntries(files.filter((f) => f.endsWith('.html')).map((f) => [f, readFileSync(f, 'utf8')]));
const problems = [];
const seen = { links: 0, images: 0, external: new Set() };

function target(url, from) {
  const { pathname, hash } = new URL(url, `https://x/${relative(DIST, from).replace(/index\.html$/, '')}`);
  const path = join(DIST, decodeURIComponent(pathname));
  return { file: pathname.endsWith('/') ? join(path, 'index.html') : path, hash: decodeURIComponent(hash.slice(1)) };
}

for (const [file, html] of Object.entries(pages)) {
  const page = relative(DIST, file);
  const say = (text) => problems.push(`${page}: ${text}`);

  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  for (const id of new Set(ids.filter((id, i) => ids.indexOf(id) !== i))) say(`the id "${id}" is repeated`);
  if ((html.match(/<h1[\s>]/g) ?? []).length !== 1) say('it needs exactly one h1');
  if (!/<title>[^<]+<\/title>/.test(html)) say('it has no title');
  if (!/<meta name="description" content="[^"]+"/.test(html)) say('it has no description');

  for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
    seen.images++;
    if (!/\salt(=|\s|>)/.test(tag)) say(`an image has no alt text: ${tag.slice(0, 90)}`);
  }
  for (const [, raw] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const url = raw.replaceAll('&amp;', '&').replaceAll('&#38;', '&');
    if (/^(mailto:|data:)/.test(url)) continue;
    if (url.startsWith('http')) { seen.external.add(url); continue; }
    seen.links++;
    const to = target(url, file);
    if (!existsSync(to.file)) say(`"${url}" leads nowhere`);
    else if (to.hash && !pages[to.file]?.includes(`id="${to.hash}"`)) say(`"${url}" points to a section that does not exist`);
  }
  // Private data that must not reach the web
  const words = html.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ');
  if (/(\+34|0034)[\s.-]?\d|\b[67]\d{2}[\s.-]?\d{3}[\s.-]?\d{3}\b/.test(words)) say('there seems to be a phone number in the text');
  if (/\b\d{8}[A-Z]\b/.test(words)) say('there seems to be an ID number in the text');
}
for (const name of ['sw.js', 'robots.txt', 'og.png', 'favicon.svg', 'favicon.png', 'apple-touch-icon.png', 'sitemap-index.xml', '404.html']) {
  if (!existsSync(join(DIST, name))) problems.push(`${name} is missing`);
}

console.log(`\nChecked ${Object.keys(pages).length} pages: ${seen.links} internal links and files, ${seen.images} images, ${seen.external.size} links to other websites (not opened).`);
if (problems.length) {
  console.error(`\n${problems.length} ${problems.length === 1 ? 'problem' : 'problems'}:\n${problems.map((p) => `  - ${p}`).join('\n')}\n`);
  process.exit(1);
}
console.log('Everything is in order.\n');
