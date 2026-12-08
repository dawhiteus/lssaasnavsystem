#!/usr/bin/env node
/*
 * LiquidSpace Product Guides: build script (no dependencies).
 *
 *   node build.cjs            Wire every guide in guides.json to the shared brand
 *                            assets, then rebuild assets/search-index.js.
 *   node build.cjs --check    Exit 1 if the search index is out of date
 *                            (a guide was edited since the last build).
 *   node build.cjs --standalone
 *                            Also write single-file copies with everything
 *                            inlined to dist/standalone/ (for emailing one file).
 *
 * Content is never edited here: the script only adds the include lines a guide
 * needs (once) and reads headings, FAQs and glossary terms for search.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DIR = __dirname;
const CFG = JSON.parse(fs.readFileSync(path.join(DIR, 'guides.json'), 'utf8'));
const INDEX_FILE = path.join(DIR, 'assets', 'search-index.js');
const args = new Set(process.argv.slice(2));

const HEAD_TAG = '<link rel="stylesheet" href="assets/ls-brand.css">';
const BODY_TAGS = '<script src="assets/search-index.js"></script>\n<script src="assets/ls-brand.js"></script>';
const META = (key) => `<meta name="ls-guide" content="${key}">`;

const hash = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 12);
const read = (f) => fs.readFileSync(path.join(DIR, f), 'utf8');

/* ---------- 1. wire guides to the shared assets (idempotent) ---------- */
function wire(g) {
  let html = read(g.file);
  const before = html;
  if (!/<meta name="ls-guide"/.test(html)) html = html.replace(/<\/head>/i, `${META(g.key)}\n</head>`);
  else html = html.replace(/<meta name="ls-guide" content="[^"]*">/, META(g.key));
  if (!html.includes(HEAD_TAG)) html = html.replace(/<\/head>/i, `${HEAD_TAG}\n</head>`);
  if (!html.includes('assets/ls-brand.js')) {
    const i = html.toLowerCase().lastIndexOf('</body>');
    html = html.slice(0, i) + BODY_TAGS + '\n' + html.slice(i);
  }
  if (html !== before) { fs.writeFileSync(path.join(DIR, g.file), html); return true; }
  return false;
}

/* ---------- 2. extract searchable entries ---------- */
const ENT = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&nbsp;': ' ', '&rarr;': '→', '&larr;': '←', '&times;': '×', '&middot;': '·', '&mdash;': '—', '&ndash;': '–' };
const decode = (s) => s.replace(/&[a-z#0-9]+;/gi, (m) => ENT[m] || (m.startsWith('&#') ? String.fromCharCode(parseInt(m.slice(2).replace(/^x/, '0x'))) : m));
const clean = (s) => decode(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

function extract(g) {
  let html = read(g.file)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');
  const b = html.search(/<body[^>]*>/i);
  if (b >= 0) html = html.slice(b);
  const out = [];
  let anchor = '', sectionTitle = '', inGlossary = false, cur = null;
  const push = () => { if (cur && cur.t) { cur.x = cur.x.replace(/\s+/g, ' ').trim().slice(0, 4000); out.push(cur); } cur = null; };
  const start = (t, k, a) => { push(); cur = { g: g.key, p: g.file, a: a || anchor, t, s: k === 'section' ? '' : sectionTitle, k, x: '' }; };

  const re = /<(\/?)([a-z0-9]+)([^>]*)>|([^<]+)/gi;
  let m, capture = null, glossRow = false; // capture heading/summary/dt text
  while ((m = re.exec(html))) {
    if (m[4] !== undefined) { // text
      const t = m[4];
      if (capture) capture.buf += t; else if (cur) cur.x += ' ' + decode(t);
      continue;
    }
    const close = m[1] === '/', tag = m[2].toLowerCase(), attrs = m[3] || '';
    if (capture) capture.buf += ' '; // keep words apart across inline tags
    if (['nav', 'footer'].includes(tag)) { // skip navigation and footer text
      if (!close) { const end = html.indexOf(`</${tag}>`, re.lastIndex); if (end > 0) re.lastIndex = end + tag.length + 3; }
      continue;
    }
    const idm = !close && attrs.match(/\sid="([^"]+)"/);
    if (idm && tag !== 'span' && tag !== 'button' && tag !== 'input') anchor = idm[1];
    if (!close && tag === 'section') inGlossary = /glossary/i.test(attrs);
    if (inGlossary && tag === 'div') glossRow = !close; // a glossary row starts with its term in <b>
    if (!close && (['h1', 'h2', 'h3', 'h4', 'summary', 'dt'].includes(tag) || (tag === 'b' && inGlossary && glossRow))) {
      capture = { tag, buf: '', id: idm ? idm[1] : '' };
      continue;
    }
    if (close && capture && tag === capture.tag) {
      const t = clean(capture.buf);
      const c = capture; capture = null;
      if (!t) continue;
      if (c.tag === 'h1') { start(t, 'section', anchor || 'top'); sectionTitle = t; }
      else if (c.tag === 'h2') { start(t, 'section', c.id || anchor); sectionTitle = t; }
      else if (c.tag === 'h3' || c.tag === 'h4') start(t, 'topic', c.id || anchor);
      else if (c.tag === 'summary') start(t, 'question', c.id || anchor);
      else if ((c.tag === 'dt' || c.tag === 'b') && inGlossary) { start(t, 'term', c.id || anchor); glossRow = false; }
      else if (cur) cur.x += ' ' + t + ':';
    }
  }
  push();
  return out.filter((e) => e.x || e.k !== 'topic');
}

/* ---------- 3. build ---------- */
function sources() { return CFG.guides.map((g) => ({ f: g.file, h: hash(read(g.file)) })); }

if (args.has('--check')) {
  let stale = true;
  try {
    const txt = fs.readFileSync(INDEX_FILE, 'utf8');
    const m = txt.match(/LS_SOURCES=(\[.*?\]);/);
    stale = !m || JSON.stringify(JSON.parse(m[1])) !== JSON.stringify(sources());
  } catch (e) { /* missing index = stale */ }
  if (stale) { console.error('Search index is out of date. Run: node build.cjs'); process.exit(1); }
  console.log('Search index is up to date.');
  process.exit(0);
}

const wired = CFG.guides.filter(wire).map((g) => g.file);
const entries = CFG.guides.flatMap(extract);
const guides = CFG.guides.map(({ key, file, product, title, kind, summary }) => ({ key, file, product, title, kind, summary }));
const products = CFG.products || [];
products.forEach((p) => (p.shots || []).forEach((sh) => {
  if (!fs.existsSync(path.join(DIR, 'assets', 'shots', sh.name + '.jpg'))) console.warn(`Missing screen image assets/shots/${sh.name}.jpg. Run: node capture.cjs`);
}));
const js = `/* Generated by build.cjs. Do not edit by hand. */\nwindow.LS_BRAND=${JSON.stringify(CFG.brand)};\nwindow.LS_SIDES=${JSON.stringify(CFG.sides || [])};\nwindow.LS_PRODUCTS=${JSON.stringify(products)};\nwindow.LS_LOGO=${JSON.stringify(read('assets/ls-logo.svg').trim())};\nwindow.LS_GUIDES=${JSON.stringify(guides)};\nwindow.LS_SEARCH=${JSON.stringify(entries)};\nwindow.LS_SOURCES=${JSON.stringify(sources())};\n`;
fs.writeFileSync(INDEX_FILE, js);
const per = {}; entries.forEach((e) => (per[e.g] = (per[e.g] || 0) + 1));
if (wired.length) console.log('Wired to brand assets:', wired.join(', '));
console.log(`Search index: ${entries.length} entries (${Object.entries(per).map(([k, v]) => k + ' ' + v).join(', ')})`);

/* ---------- 4. optional single-file copies ---------- */
if (args.has('--standalone')) {
  const outDir = path.join(DIR, 'dist', 'standalone');
  fs.mkdirSync(outDir, { recursive: true });
  const css = read('assets/ls-brand.css'), brand = read('assets/ls-brand.js');
  for (const f of ['index.html', ...CFG.guides.map((g) => g.file)]) {
    let html = read(f)
      .replace(HEAD_TAG, () => `<style>${css}</style>`)
      .replace('<script src="assets/search-index.js"></script>', () => `<script>${js.replace(/<\/script/gi, '<\\/script')}</script>`)
      .replace('<script src="assets/ls-brand.js"></script>', () => `<script>${brand.replace(/<\/script/gi, '<\\/script')}</script>`);
    fs.writeFileSync(path.join(outDir, f), html);
  }
  console.log('Standalone copies written to dist/standalone/');
}
