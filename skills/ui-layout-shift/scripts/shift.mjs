#!/usr/bin/env node
// Verified UI · layout-shift engine v1.2
// Loads each route under a throttled network and CPU, runs optional scripted interactions and a
// scroll pass, records every layout shift with the element that moved and the most likely cause,
// captures the screen while it happens, and writes an annotated video plus a ranked fix list.
// Run it once before a fix, once after, and pass --compare to prove the shift is gone.
//
// Usage:
//   node shift.mjs --url http://localhost:3000 --routes /,/pricing
//   node shift.mjs --file ./index.html                      (served over local http so throttling applies)
//   node shift.mjs --url http://localhost:3000 --label after --compare .verified-ui/shift/before
// Options:
//   --url <base>          Base URL of a running app (default http://localhost:3000)
//   --file <path>         Serve this HTML file and its folder over local http and test it
//   --routes <list>       Comma-separated routes (default /)
//   --widths <list>       Viewport widths (default 375,1440)
//   --network <profile>   none | fast-4g | slow-4g | slow-3g (default slow-4g)
//   --cpu <n>             CPU slowdown factor, 1 = none (default 4)
//   --steps <file.json>   Scripted interactions per route, see SKILL.md (default none)
//   --no-scroll           Skip the scroll pass that triggers lazy content
//   --settle <ms>         Idle time after load before interactions (default 1000)
//   --budget <n>          CLS budget per page (default 0.1)
//   --no-video            Skip frame capture and video
//   --color-scheme <v>    light or dark (default light)
//   --label <name>        Run folder name (default a timestamp), e.g. before or after
//   --compare <dir>       A previous run folder: writes compare.md and compare.html
//   --out <dir>           Output root (default .verified-ui/shift)
// Exit codes: 0 every page within budget, 1 at least one page over budget, 2 setup problem.

import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

// ---------- args ----------
const argv = process.argv.slice(2);
const args = {};
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (!a.startsWith('--')) continue;
  const next = argv[i + 1];
  if (next === undefined || next.startsWith('--')) args[a.slice(2)] = true;
  else { args[a.slice(2)] = next; i++; }
}
const NETWORKS = {
  none: null,
  'fast-4g': { latency: 40, down: 9000, up: 1500 },
  'slow-4g': { latency: 150, down: 1600, up: 750 },
  'slow-3g': { latency: 400, down: 400, up: 400 },
};
const NETWORK = String(args.network || 'slow-4g');
if (!(NETWORK in NETWORKS)) { console.error(`Unknown --network ${NETWORK}. Use: ${Object.keys(NETWORKS).join(', ')}`); process.exit(2); }
const CPU = Math.max(1, Number(args.cpu || 4));
const WIDTHS = String(args.widths || '375,1440').split(',').map(Number).filter(Boolean);
const ROUTES = String(args.routes || '/').split(',').map(s => s.trim()).filter(Boolean);
const FILE = typeof args.file === 'string' ? path.resolve(args.file) : null;
let BASE = typeof args.url === 'string' ? args.url : 'http://localhost:3000';
const SETTLE = Number(args.settle || 1000);
const BUDGET = Number(args.budget || 0.1);
const VIDEO = !args['no-video'];
const SCROLL = !args['no-scroll'];
const SCHEME = args['color-scheme'] === 'dark' ? 'dark' : 'light';
const OUT = path.resolve(typeof args.out === 'string' ? args.out : '.verified-ui/shift');
const LABEL = typeof args.label === 'string' ? args.label.replace(/[^\w.-]+/g, '-') : new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const RUN = path.join(OUT, LABEL);
const STEPS = (() => {
  if (typeof args.steps !== 'string') return {};
  try { return JSON.parse(fs.readFileSync(path.resolve(args.steps), 'utf8')); }
  catch (e) { console.error(`Could not read --steps ${args.steps}: ${e.message}`); process.exit(2); }
})();

// ---------- deps (resolved from the project first, then from here) ----------
function load(name) {
  for (const b of [path.join(process.cwd(), 'package.json'), import.meta.url]) { try { return createRequire(b)(name); } catch {} }
  return null;
}
const pw = load('playwright');
if (!pw) { console.error('\nThe layout-shift engine needs Playwright in this project:\n\n  npm i -D playwright && npx playwright install chromium\n'); process.exit(2); }
const FFMPEG = (() => { if (!VIDEO) return null; const r = spawnSync('ffmpeg', ['-version'], { encoding: 'utf8' }); return r.status === 0 ? 'ffmpeg' : null; })();

// ---------- static server for --file, so network throttling applies ----------
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.mp4': 'video/mp4', '.webm': 'video/webm' };
async function serve(file) {
  const root = path.dirname(file);
  const server = http.createServer((req, res) => {
    const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const p = path.normalize(path.join(root, u === '/' ? path.basename(file) : u));
    if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': TYPES[path.extname(p).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
    fs.createReadStream(p).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  return server;
}

// ---------- in-page recorder ----------
// Records layout shifts with their sources, plus the events that usually cause them:
// media loading without reserved size, nodes inserted, web fonts finishing, class or style
// changes, and transitions on layout properties. Times are performance.now() in the page.
const RECORDER = `(() => {
  const L = window.__vuiShift = { origin: performance.timeOrigin, shifts: [], events: [] };
  const sel = (el) => {
    if (!el || el.nodeType !== 1) return el && el.parentElement ? sel(el.parentElement) : '(text)';
    if (el.id) return '#' + el.id;
    const parts = [];
    for (let e = el, d = 0; e && e.nodeType === 1 && e !== document.documentElement && d < 4; e = e.parentElement, d++) {
      let p = e.tagName.toLowerCase();
      const cls = typeof e.className === 'string' ? e.className.trim().split(/\\s+/).filter(c => c && !c.includes(':')).slice(0, 2) : [];
      if (cls.length) p += '.' + cls.join('.');
      const sib = e.parentElement ? [...e.parentElement.children].filter(c => c.tagName === e.tagName) : [];
      if (sib.length > 1) p += ':nth-of-type(' + (sib.indexOf(e) + 1) + ')';
      parts.unshift(p);
      if (e.id) { parts[0] = '#' + e.id; break; }
    }
    return parts.join(' > ') || el.tagName.toLowerCase();
  };
  const box = (r) => r ? { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } : null;
  const now = () => performance.now();
  const reserved = (t) => { const cs = getComputedStyle(t); return (t.hasAttribute('width') && t.hasAttribute('height')) || (cs.aspectRatio && cs.aspectRatio !== 'auto') || (t.style.height && t.style.height !== 'auto') || (cs.position === 'absolute' || cs.position === 'fixed'); };
  document.addEventListener('DOMContentLoaded', () => { L.dcl = now(); });
  // Media without reserved size that sits above the moved element at the moment of the shift.
  // The browser sizes an image from its first bytes, often long before its load event, so this
  // is checked structurally, not by time.
  const unsizedAbove = (top) => [...document.querySelectorAll('img, video, iframe, embed, object')]
    .filter(m => { const r = m.getBoundingClientRect(); return r.height > 0 && r.top <= top + 2 && !reserved(m); })
    .map(m => sel(m));
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        const sources = (e.sources || []).map(s => ({ sel: s.node ? sel(s.node) : '(removed node)', tag: s.node && s.node.nodeType === 1 ? s.node.tagName.toLowerCase() : null, prev: box(s.previousRect), cur: box(s.currentRect) }));
        const top = Math.min(...sources.map(s => (s.prev || s.cur || { y: 1e9 }).y));
        L.shifts.push({ t: e.startTime, value: e.value, input: e.hadRecentInput, sources, unsized: unsizedAbove(top) });
      }
    }).observe({ type: 'layout-shift', buffered: true });
  } catch (e) { L.unsupported = true; }
  const media = (t) => L.events.push({ t: now(), kind: 'media', tag: t.tagName.toLowerCase(), sel: sel(t), reserved: !!reserved(t), rect: box(t.getBoundingClientRect()) });
  document.addEventListener('load', (ev) => { const t = ev.target; if (t && /^(IMG|IFRAME|EMBED|OBJECT)$/.test(t.tagName)) media(t); }, true);
  document.addEventListener('loadedmetadata', (ev) => { if (ev.target && ev.target.tagName === 'VIDEO') media(ev.target); }, true);
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', (e) => L.events.push({ t: now(), kind: 'font', families: [...(e.fontfaces || [])].map(f => String(f.family).replace(/["']/g, '')) }));
  const skip = /^(SCRIPT|STYLE|LINK|META|NOSCRIPT|TEMPLATE)$/;
  new MutationObserver((ms) => {
    const t = now();
    for (const m of ms) {
      if (m.type === 'childList') {
        if (L.dcl === undefined) continue; // the parser building the page is not a late insert
        for (const n of m.addedNodes) if (n.nodeType === 1 && !skip.test(n.tagName) && n.isConnected) { const r = n.getBoundingClientRect(); if (r.height > 0) L.events.push({ t, kind: 'insert', sel: sel(n), rect: box(r) }); }
      } else if (L.dcl !== undefined && m.type === 'attributes' && m.target.nodeType === 1 && !skip.test(m.target.tagName)) {
        L.events.push({ t, kind: 'attr', attr: m.attributeName, sel: sel(m.target), rect: box(m.target.getBoundingClientRect()) });
      }
    }
  }).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden', 'src', 'open'] });
  const layoutProp = /^(height|width|min-height|max-height|top|bottom|left|right|inset|margin|padding|font-size|line-height|grid-template)/;
  document.addEventListener('transitionstart', (e) => { if (layoutProp.test(e.propertyName)) L.events.push({ t: now(), kind: 'layout-anim', prop: e.propertyName, sel: sel(e.target) }); }, true);
  document.addEventListener('animationstart', (e) => {
    try { const a = e.target.getAnimations().find(x => x.animationName === e.animationName); const kf = a && a.effect && a.effect.getKeyframes ? a.effect.getKeyframes() : []; const props = new Set(kf.flatMap(k => Object.keys(k))); const hit = [...props].find(p => layoutProp.test(p.replace(/[A-Z]/g, c => '-' + c.toLowerCase()))); if (hit) L.events.push({ t: now(), kind: 'layout-anim', prop: hit, sel: sel(e.target) }); } catch {}
  }, true);
})();`;

// ---------- causes and fixes ----------
const CAUSES = {
  'media-unsized': { label: 'Media loaded without reserved size', fix: 'Give the image, video or iframe width and height attributes (or CSS aspect-ratio) so the browser reserves its box before the file arrives. Keep `height: auto; max-width: 100%` for fluid sizing.' },
  'inserted-above': { label: 'Content inserted above visible content', fix: 'Reserve the slot before the content arrives (min-height equal to the final height), render it below the fold, or overlay it with position: fixed or sticky so it does not push the page.' },
  'font-swap': { label: 'Web font swapped in with different metrics', fix: 'Use font-display: optional, or match the fallback to the web font with a size-adjusted @font-face (size-adjust, ascent-override, descent-override). Preload the one font file used above the fold.' },
  'animated-layout': { label: 'Layout property animated', fix: 'Animate transform and opacity instead of height, top, margin or padding. For expanders, animate grid-template-rows 0fr to 1fr only in response to input.' },
  'resized': { label: 'Element changed size after it was painted', fix: 'Make the first paint match the final size: skeletons with the real row count and height, min-height on async regions, fixed-height slots for counters and badges.' },
  'style-change': { label: 'Class or style change after load', fix: 'Apply state classes before first paint (server-render the final state or set them in a blocking script), or reserve the space both states need.' },
  'unknown': { label: 'Moved by a change above it', fix: 'Scrub the video to just before this shift and find what grew or appeared above the moved element.' },
};
function attribute(shift, events) {
  const t = shift.t;
  const recent = events.filter(e => e.t <= t + 4 && e.t >= t - 160);
  const srcTop = Math.min(...shift.sources.map(s => (s.prev || s.cur || { y: 1e9 }).y));
  const pick = (kind, test = () => true) => recent.filter(e => e.kind === kind && test(e)).sort((a, b) => b.t - a.t)[0];
  if (shift.unsized && shift.unsized.length) return { cause: 'media-unsized', culprit: shift.unsized[0] };
  const unsized = pick('media', e => !e.reserved && (!e.rect || e.rect.y <= srcTop + 2));
  if (unsized) return { cause: 'media-unsized', culprit: unsized.sel };
  const anim = pick('layout-anim');
  if (anim) return { cause: 'animated-layout', culprit: `${anim.sel} (${anim.prop})` };
  const ins = pick('insert', e => e.rect && e.rect.y <= srcTop + 2);
  if (ins) return { cause: 'inserted-above', culprit: ins.sel };
  const font = pick('font');
  if (font && shift.sources.some(s => s.prev && s.cur && (s.prev.w !== s.cur.w || s.prev.h !== s.cur.h))) return { cause: 'font-swap', culprit: font.families.join(', ') || 'web font' };
  const grown = shift.sources.find(s => s.prev && s.cur && Math.abs(s.prev.h - s.cur.h) > 1);
  const attr = pick('attr', e => e.rect && e.rect.y <= srcTop + 2);
  if (attr) return { cause: 'style-change', culprit: `${attr.sel} (${attr.attr})` };
  if (grown) return { cause: 'resized', culprit: grown.sel };
  if (font) return { cause: 'font-swap', culprit: font.families.join(', ') || 'web font' };
  return { cause: 'unknown', culprit: shift.sources[0] ? shift.sources[0].sel : '(unknown)' };
}
// CLS as the web-vitals definition: the largest session window of shifts no more than
// 1 s apart and no longer than 5 s, excluding shifts within 500 ms of user input.
function sessionCLS(shifts) {
  let best = 0, cur = 0, start = 0, last = -Infinity;
  for (const s of shifts.filter(x => !x.input).sort((a, b) => a.t - b.t)) {
    if (s.t - last > 1000 || s.t - start > 5000) { cur = 0; start = s.t; }
    cur += s.value; last = s.t; best = Math.max(best, cur);
  }
  return Math.round(best * 10000) / 10000;
}

// ---------- steps ----------
async function runSteps(page, list, marks, t0) {
  for (const step of list) {
    const [op, arg] = Object.entries(step)[0];
    marks.push({ at: Date.now() - t0, step: `${op} ${typeof arg === 'string' ? arg : JSON.stringify(arg)}` });
    try {
      if (op === 'click') await page.locator(arg).first().click({ timeout: 10000 });
      else if (op === 'hover') await page.locator(arg).first().hover({ timeout: 10000 });
      else if (op === 'type') await page.locator(arg[0]).first().fill(String(arg[1]), { timeout: 10000 });
      else if (op === 'press') await page.keyboard.press(arg);
      else if (op === 'wait') await page.waitForTimeout(Number(arg));
      else if (op === 'waitFor') await page.locator(arg).first().waitFor({ timeout: 20000 });
      else if (op === 'scroll') await page.evaluate(a => scrollTo(0, a === 'bottom' ? document.documentElement.scrollHeight : a === 'top' ? 0 : Number(a)), arg);
      else console.warn(`Unknown step "${op}" ignored`);
    } catch (e) { marks.push({ at: Date.now() - t0, step: `failed: ${op} ${arg}: ${e.message.split('\n')[0]}` }); }
  }
}

// ---------- video ----------
function encode(frames, dir, shifts, firstTs, width, height) {
  if (!FFMPEG || frames.length < 2) return null;
  const list = [];
  frames.forEach((f, i) => {
    const next = frames[i + 1];
    list.push(`file '${f.file}'`);
    list.push(`duration ${Math.max(0.016, next ? next.ts - f.ts : 1).toFixed(3)}`);
  });
  list.push(`file '${frames[frames.length - 1].file}'`);
  fs.writeFileSync(path.join(dir, 'frames.txt'), list.join('\n'));
  const boxes = [];
  for (const s of shifts) {
    const a = Math.max(0, s.videoT - 0.05), b = s.videoT + 0.9;
    for (const src of s.sources.slice(0, 3)) {
      for (const [r, color, th] of [[src.prev, 'orange@0.9', 2], [src.cur, 'red@0.95', 4]]) {
        if (!r || r.w < 2 || r.h < 2) continue;
        const x = Math.max(0, Math.min(width - 2, r.x)), y = Math.max(0, Math.min(height - 2, r.y));
        boxes.push(`drawbox=x=${x}:y=${y}:w=${Math.min(r.w, width - x)}:h=${Math.min(r.h, height - y)}:color=${color}:t=${th}:enable='between(t,${a.toFixed(3)},${b.toFixed(3)})'`);
      }
    }
  }
  const vf = ['fps=30', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', ...boxes].join(',');
  const out = path.join(dir, 'video.mp4');
  const r = spawnSync(FFMPEG, ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', 'frames.txt', '-vf', vf, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '28', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', 'video.mp4'], { cwd: dir, encoding: 'utf8' });
  if (r.status !== 0) { console.warn(`Video encoding failed: ${(r.stderr || '').split('\n')[0]}`); return null; }
  return out;
}

// ---------- run ----------
const slug = r => (r === '/' ? 'home' : r.replace(/^\/|\/$/g, '').replace(/^#/, '').replace(/[^\w-]+/g, '-').replace(/^-+|-+$/g, '') || 'home');
fs.mkdirSync(RUN, { recursive: true });
let server = null;
if (FILE) {
  if (!fs.existsSync(FILE)) { console.error(`No such file: ${FILE}`); process.exit(2); }
  server = await serve(FILE);
  BASE = `http://127.0.0.1:${server.address().port}/`;
}
const routes = FILE ? ['/'] : ROUTES;
async function launch() {
  try { return await pw.chromium.launch(); }
  catch (e) { try { return await pw.chromium.launch({ channel: 'chrome' }); } catch { console.error('Could not start a browser. Run: npx playwright install chromium'); throw e; } }
}
const browser = await launch();
const results = [];
try {
  for (const r of routes) {
    const url = new URL(r, BASE).href;
    for (const w of WIDTHS) {
      const h = w < 800 ? 812 : 900;
      const id = `${slug(r)}-${w}`;
      const dir = path.join(RUN, id); fs.mkdirSync(dir, { recursive: true });
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, colorScheme: SCHEME });
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', e => errors.push(String(e.message).slice(0, 200)));
      await page.addInitScript(RECORDER);
      const cdp = await ctx.newCDPSession(page);
      if (NETWORKS[NETWORK]) {
        const n = NETWORKS[NETWORK];
        await cdp.send('Network.enable');
        await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: n.latency, downloadThroughput: (n.down * 1000) / 8, uploadThroughput: (n.up * 1000) / 8 });
        await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
      }
      if (CPU > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
      const frames = [];
      if (VIDEO) {
        cdp.on('Page.screencastFrame', async (f) => {
          const file = `f${String(frames.length).padStart(4, '0')}.jpg`;
          fs.writeFileSync(path.join(dir, file), Buffer.from(f.data, 'base64'));
          frames.push({ file, ts: f.metadata.timestamp });
          try { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch {}
        });
        await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 72, maxWidth: w, maxHeight: h, everyNthFrame: 1 });
      }
      const marks = [];
      const t0 = Date.now();
      let loadMs = null;
      try {
        await page.goto(url, { waitUntil: 'load', timeout: 120000 });
        loadMs = Date.now() - t0;
        try { await page.waitForLoadState('networkidle', { timeout: 20000 }); } catch {}
        await page.evaluate(async () => { try { await document.fonts.ready; } catch {} });
        await page.waitForTimeout(SETTLE);
        const steps = [...(STEPS['*'] || []), ...(STEPS[r] || [])];
        if (steps.length) await runSteps(page, steps, marks, t0);
        if (SCROLL) {
          marks.push({ at: Date.now() - t0, step: 'scroll pass' });
          await page.evaluate(async () => {
            const step = Math.max(240, innerHeight * 0.7);
            for (let y = 0; y < document.documentElement.scrollHeight; y += step) { scrollTo(0, y); await new Promise(res => setTimeout(res, 180)); }
            await new Promise(res => setTimeout(res, 400)); scrollTo(0, 0); await new Promise(res => setTimeout(res, 300));
          });
        }
        await page.waitForTimeout(500);
      } catch (e) { errors.push(`Could not load ${url}: ${e.message.split('\n')[0]}`); }
      if (VIDEO) { try { await cdp.send('Page.stopScreencast'); } catch {} }
      const L = await page.evaluate(() => window.__vuiShift || null).catch(() => null);
      await ctx.close();

      const shifts = (L ? L.shifts : []).map(s => {
        const a = attribute(s, L.events);
        return { ...s, t: Math.round(s.t), value: Math.round(s.value * 10000) / 10000, ...a, epoch: L.origin + s.t };
      });
      const firstTs = frames.length ? frames[0].ts : 0;
      shifts.forEach(s => { s.videoT = frames.length ? Math.max(0, s.epoch / 1000 - firstTs) : null; });
      const cls = sessionCLS(shifts);
      const total = Math.round(shifts.filter(s => !s.input).reduce((a, s) => a + s.value, 0) * 10000) / 10000;
      const byCulprit = Object.values(shifts.filter(s => !s.input).reduce((acc, s) => {
        const k = s.cause + '|' + s.culprit;
        (acc[k] ||= { cause: s.cause, culprit: s.culprit, value: 0, count: 0, first: s.t }).value += s.value;
        acc[k].count++; return acc;
      }, {})).map(c => ({ ...c, value: Math.round(c.value * 10000) / 10000 })).sort((a, b) => b.value - a.value);
      const video = encode(frames, dir, shifts.filter(s => !s.input && s.value >= 0.001), firstTs, w, h);
      if (video) for (const f of frames) fs.rmSync(path.join(dir, f.file), { force: true });
      if (video) fs.rmSync(path.join(dir, 'frames.txt'), { force: true });
      results.push({
        route: r, width: w, id, url, cls, total, pass: cls < BUDGET && !errors.length, loadMs, errors,
        unsupported: Boolean(L && L.unsupported), shifts: shifts.map(({ epoch, unsized, ...s }) => s), culprits: byCulprit, steps: marks,
        video: video ? path.relative(RUN, video) : null, frames: video ? 0 : frames.length,
      });
      console.log(`${id}: CLS ${cls}${cls < BUDGET ? '' : ' (over budget)'} · ${shifts.filter(s => !s.input).length} shift(s)${video ? ' · video' : ''}`);
    }
  }
} finally {
  await browser.close();
  if (server) server.close();
}

// ---------- report ----------
const report = {
  tool: 'verified-ui-shift', version: '1.2.0', createdAt: new Date().toISOString(), label: LABEL,
  target: FILE ? path.relative(process.cwd(), FILE) : BASE, network: NETWORK, cpu: CPU, widths: WIDTHS, budget: BUDGET, colorScheme: SCHEME,
  pass: results.every(x => x.pass), results,
};
fs.writeFileSync(path.join(RUN, 'shift.json'), JSON.stringify(report, null, 2));
const fmt = n => (n === null || n === undefined ? '-' : String(n));
const md = [];
md.push(`# Layout shift report · ${LABEL}`);
md.push('');
md.push(`Target: \`${report.target}\` · Network: ${NETWORK}${NETWORKS[NETWORK] ? ` (${NETWORKS[NETWORK].latency} ms RTT, ${NETWORKS[NETWORK].down} kbps down)` : ''} · CPU: ${CPU}× slower · Budget: CLS < ${BUDGET}`);
md.push('');
md.push(`**Verdict: ${report.pass ? 'PASS' : 'FAIL'}** · ${results.filter(x => x.pass).length}/${results.length} pages within budget`);
md.push('');
md.push('| Page | Width | CLS | Shifts | Load | Video |');
md.push('|---|---|---|---|---|---|');
for (const x of results) md.push(`| ${x.route} | ${x.width} | ${x.cls}${x.pass ? '' : ' ✗'} | ${x.shifts.filter(s => !s.input).length} | ${fmt(x.loadMs)} ms | ${x.video ? `[video](${x.video})` : x.frames ? `${x.frames} frames` : '-'} |`);
md.push('');
const allCulprits = Object.values(results.flatMap(x => x.culprits.map(c => ({ ...c, where: `${x.route} @${x.width}` }))).reduce((acc, c) => {
  const k = c.cause + '|' + c.culprit; (acc[k] ||= { ...c, where: [], value: 0 }).value += c.value; acc[k].where.push(c.where); return acc;
}, {})).sort((a, b) => b.value - a.value);
if (allCulprits.length) {
  md.push('## Fix in this order');
  md.push('');
  allCulprits.forEach((c, i) => md.push(`${i + 1}. **${CAUSES[c.cause].label}** at \`${c.culprit}\`: ${Math.round(c.value * 10000) / 10000} shift on ${[...new Set(c.where)].join(', ')}. ${CAUSES[c.cause].fix}`));
  md.push('');
}
for (const x of results.filter(x => x.shifts.length)) {
  md.push(`## ${x.route} @${x.width}px`);
  md.push('');
  md.push('| Time | Value | Cause | Culprit | Moved |');
  md.push('|---|---|---|---|---|');
  for (const s of x.shifts.slice(0, 25)) md.push(`| ${s.t} ms${s.videoT !== null ? ` (video ${s.videoT.toFixed(2)} s)` : ''} | ${s.value}${s.input ? ' (after input, excluded)' : ''} | ${CAUSES[s.cause].label} | \`${s.culprit}\` | ${s.sources.slice(0, 2).map(q => `\`${q.sel}\` ${q.prev ? `y ${q.prev.y}→${q.cur ? q.cur.y : '?'}` : ''}`).join('; ')} |`);
  if (x.steps.length) { md.push(''); md.push(`Steps: ${x.steps.map(m => `${m.at} ms ${m.step}`).join(' · ')}`); }
  if (x.errors.length) { md.push(''); md.push(`Errors: ${x.errors.join(' · ')}`); }
  md.push('');
}
if (!FFMPEG && VIDEO) { md.push('Video was not encoded because ffmpeg is not on PATH. Raw frames are kept in each page folder.'); md.push(''); }
md.push(report.pass ? 'Next: keep this run as the baseline (`--label after`) and re-run after future changes with `--compare`.' : 'Next: fix in the order above, then re-run with `--label after --compare ' + path.relative(process.cwd(), RUN) + '`.');
fs.writeFileSync(path.join(RUN, 'shift.md'), md.join('\n') + '\n');

// ---------- html player ----------
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PLAYER_CSS = `body{margin:0;font:15px/1.5 system-ui,sans-serif;background:#fdfdfc;color:#21201c}main{max-width:1200px;margin:0 auto;padding:32px 24px}h1{font-size:24px;margin:0 0 4px}h2{font-size:18px;margin:32px 0 8px}p{margin:0 0 12px;color:#595959}.grid{display:grid;gap:24px;grid-template-columns:repeat(auto-fit,minmax(320px,1fr))}figure{margin:0;border:1px solid #e9e9e7;border-radius:12px;padding:12px;background:#fff}video{width:100%;height:auto;border-radius:8px;background:#111110}figcaption{font-size:14px;margin-top:8px}button{font:inherit;font-size:14px;min-height:44px;padding:0 16px;border:1px solid #e2e1de;border-radius:8px;background:#fff;color:#21201c;cursor:pointer}button:focus-visible{outline:2px solid #0090ff;outline-offset:2px}ol{padding-left:20px;font-size:14px}li button{min-height:32px;padding:0 8px;margin-left:8px}.pass{color:#297b3a}.fail{color:#ce2c31}`;
function figure(x, label) {
  return `<figure><figcaption><strong>${esc(label)}</strong> · ${esc(x.route)} @${x.width}px · CLS <span class="${x.pass ? 'pass' : 'fail'}">${x.cls}</span></figcaption>${x.video ? `<video src="${esc(x.video)}" controls muted playsinline preload="metadata"></video>` : '<p>No video (ffmpeg not found).</p>'}<ol>${x.shifts.filter(s => !s.input && s.value >= 0.001).map(s => `<li>${s.value} · ${esc(CAUSES[s.cause].label)} · <code>${esc(s.culprit)}</code>${s.videoT !== null && x.video ? `<button type="button" data-seek="${s.videoT.toFixed(2)}">Show at ${s.videoT.toFixed(2)} s</button>` : ''}</li>`).join('')}</ol></figure>`;
}
const PLAYER_JS = `document.addEventListener('click',e=>{const b=e.target.closest('[data-seek]');if(!b)return;const v=b.closest('figure').querySelector('video');if(!v)return;v.pause();v.currentTime=Math.max(0,Number(b.dataset.seek)-0.3);v.playbackRate=0.25;v.play();setTimeout(()=>v.pause(),2400);});document.querySelectorAll('[data-rate]').forEach(b=>b.addEventListener('click',()=>document.querySelectorAll('video').forEach(v=>v.playbackRate=Number(b.dataset.rate))));document.querySelector('[data-play]')?.addEventListener('click',()=>document.querySelectorAll('video').forEach(v=>{v.currentTime=0;v.play();}));`;
const page = (title, body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>${PLAYER_CSS}</style></head><body><main>${body}</main><script>${PLAYER_JS}</script></body></html>`;
fs.writeFileSync(path.join(RUN, 'report.html'), page(`Layout shift · ${LABEL}`, `<h1>Layout shift · ${esc(LABEL)}</h1><p>${esc(NETWORK)} network, ${CPU}× CPU slowdown. Red box: where the element landed. Orange box: where it was.</p><p><button type="button" data-play>Play all</button> <button type="button" data-rate="1">1×</button> <button type="button" data-rate="0.25">0.25×</button></p><div class="grid">${results.map(x => figure(x, LABEL)).join('')}</div>`));

// ---------- compare ----------
let compare = null;
if (typeof args.compare === 'string') {
  const prevDir = path.resolve(args.compare);
  const prevFile = path.join(prevDir, 'shift.json');
  if (!fs.existsSync(prevFile)) { console.error(`--compare: no shift.json in ${prevDir}`); }
  else {
    const prev = JSON.parse(fs.readFileSync(prevFile, 'utf8'));
    const rows = results.map(x => {
      const p = prev.results.find(y => y.route === x.route && y.width === x.width);
      const keys = q => new Set(q.culprits.map(c => c.cause + '|' + c.culprit));
      const before = p ? keys(p) : new Set(), after = keys(x);
      return { route: x.route, width: x.width, before: p ? p.cls : null, after: x.cls, fixed: [...before].filter(k => !after.has(k)), remaining: [...after].filter(k => before.has(k)), added: [...after].filter(k => !before.has(k)), prevVideo: p && p.video ? path.relative(RUN, path.join(prevDir, p.video)) : null, video: x.video, prevPass: p ? p.pass : null, pass: x.pass, p, x };
    });
    const improved = rows.every(r => r.before === null || r.after <= r.before);
    compare = { against: path.relative(process.cwd(), prevDir), improved, pass: report.pass, rows: rows.map(({ p, x, ...r }) => r) };
    const cm = [`# Before and after · ${prev.label} → ${LABEL}`, '', `Same conditions: ${NETWORK} network, ${CPU}× CPU. **${report.pass ? 'PASS' : 'FAIL'}**${improved ? ' · no page got worse' : ' · at least one page got worse'}`, '', '| Page | Width | Before | After | Fixed | Still there | New |', '|---|---|---|---|---|---|---|'];
    const nm = k => { const [c, cu] = k.split('|'); return `${CAUSES[c].label} at \`${cu}\``; };
    for (const r of rows) cm.push(`| ${r.route} | ${r.width} | ${fmt(r.before)} | ${r.after} | ${r.fixed.map(nm).join('<br>') || '-'} | ${r.remaining.map(nm).join('<br>') || '-'} | ${r.added.map(nm).join('<br>') || '-'} |`);
    fs.writeFileSync(path.join(RUN, 'compare.md'), cm.join('\n') + '\n');
    fs.writeFileSync(path.join(RUN, 'compare.html'), page(`Before and after · ${prev.label} → ${LABEL}`, `<h1>Before and after</h1><p>${esc(prev.label)} → ${esc(LABEL)} · ${esc(NETWORK)} network, ${CPU}× CPU. Both videos play from the same moment.</p><p><button type="button" data-play>Play both</button> <button type="button" data-rate="1">1×</button> <button type="button" data-rate="0.25">0.25×</button></p>${rows.map(r => `<h2>${esc(r.route)} @${r.width}px · CLS ${fmt(r.before)} → ${r.after}</h2><div class="grid">${r.p ? figure({ ...r.p, video: r.prevVideo }, prev.label) : ''}${figure(r.x, LABEL)}</div>`).join('')}`));
    fs.writeFileSync(path.join(RUN, 'shift.json'), JSON.stringify({ ...report, compare }, null, 2));
    console.log('\n' + cm.join('\n'));
  }
}
console.log('\n' + md.join('\n'));
console.log(`\nReport: ${path.relative(process.cwd(), path.join(RUN, 'shift.md'))} · Player: ${path.relative(process.cwd(), path.join(RUN, compare ? 'compare.html' : 'report.html'))}`);
process.exit(report.pass ? 0 : 1);
