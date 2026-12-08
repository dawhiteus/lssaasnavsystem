#!/usr/bin/env node
/*
 * Capture product screen images for the guides home page.
 *
 *   node capture.cjs
 *
 * For every entry in guides.json → products[].shots, opens the guide in headless
 * Google Chrome in screenshot mode (page.html#ls-shot=<stage>), which shows only
 * that recreated screen, and saves assets/shots/<name>.jpg. Re-run it after a
 * guide's screens change. Needs Google Chrome and Python 3 with Pillow.
 */
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');

const DIR = __dirname;
const CFG = JSON.parse(fs.readFileSync(path.join(DIR, 'guides.json'), 'utf8'));
const OUT = path.join(DIR, 'assets', 'shots');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const WIDTH = 1280, SCALE = 1.5;
fs.mkdirSync(OUT, { recursive: true });

const guideFile = (key) => (CFG.guides.find((g) => g.key === key) || {}).file;

for (const p of CFG.products || []) {
  for (const s of p.shots || []) {
    const file = guideFile(s.guide);
    if (!file) { console.warn(`skip ${s.name}: unknown guide ${s.guide}`); continue; }
    const html = fs.readFileSync(path.join(DIR, file), 'utf8');
    const tag = html.match(new RegExp(`<div class="stage"[^>]*(?:id|data-scr)="${s.stage}"[^>]*>`));
    if (!tag) { console.warn(`skip ${s.name}: no stage ${s.stage} in ${file}`); continue; }
    const w = +tag[0].match(/data-w="(\d+)"/)[1], h = +tag[0].match(/data-h="(\d+)"/)[1];
    const height = Math.round(WIDTH * h / w);
    const tmp = path.join(os.tmpdir(), `ls-shot-${s.name}.png`);
    const url = 'file://' + path.join(DIR, file).split(path.sep).map(encodeURIComponent).join('/') + '#ls-shot=' + s.stage;
    execFileSync(CHROME, ['--headless=new', '--hide-scrollbars', '--disable-gpu', `--force-device-scale-factor=${SCALE}`,
      `--window-size=${WIDTH},${height}`, '--virtual-time-budget=6000', `--screenshot=${tmp}`, url], { stdio: 'ignore' });
    const dest = path.join(OUT, `${s.name}.jpg`);
    execFileSync('python3', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2],"JPEG",quality=84,optimize=True,progressive=True)', tmp, dest]);
    fs.unlinkSync(tmp);
    console.log(`${s.name}.jpg  ${Math.round(fs.statSync(dest).size / 1024)} KB  (${file} · ${s.stage})`);
  }
}
