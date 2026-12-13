#!/usr/bin/env node
// Verified UI · frame recorder
// Plays an interaction in a real browser with CPU slowdown and measures every frame:
// dropped frames, the worst frame, long animation frames with the scripts behind them,
// and how much main-thread time went to layout, style, script and paint.
// Run it before a fix and after, and pass --compare to prove the jank is gone.
//
// Usage:
//   node frames.mjs --url http://localhost:3000 --route /board --steps steps.json
//   node frames.mjs --file ./index.html                      (scroll pass when no steps are given)
//   node frames.mjs --url http://localhost:3000 --route /board --steps steps.json --label after --compare .verified-ui/frames/before.json
// Options:
//   --url <base>          Base URL of a running app (default http://localhost:3000)
//   --file <path>         Serve this HTML file and its folder over local http and test it
//   --route <path>        Route to load (default /)
//   --steps <file.json>   The interaction: an array of steps, or { "/route": [steps] }.
//                         Steps: { "click": sel } { "hover": sel } { "type": [sel, text] } { "press": key }
//                         { "wait": ms } { "waitFor": sel } { "scroll": px|"bottom"|"top" } { "drag": [sel, dx, dy] }
//                         Without steps: a slow scroll from top to bottom and back.
//   --width <px>          Viewport width (default 375; height 812, or 900 above 768)
//   --cpu <n>             CPU slowdown factor (default 4)
//   --budget <n>          Long frames allowed before exit 1 (default 2)
//   --label <name>        Output name (default a timestamp)
//   --compare <file>      A previous result JSON: prints before → after
//   --out <dir>           Output root (default .verified-ui/frames)
// Exit codes: 0 within budget, 1 over budget, 2 setup problem.

import { createRequire } from 'node:module';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const args = {};
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (!a.startsWith('--')) continue;
  const next = argv[i + 1];
  if (next === undefined || next.startsWith('--')) args[a.slice(2)] = true;
  else { args[a.slice(2)] = next; i++; }
}
const ROUTE = typeof args.route === 'string' ? args.route : '/';
const WIDTH = Number(args.width || 375);
const CPU = Math.max(1, Number(args.cpu || 4));
const BUDGET = Number(args.budget ?? 2);
const OUT = path.resolve(typeof args.out === 'string' ? args.out : '.verified-ui/frames');
const LABEL = typeof args.label === 'string' ? args.label.replace(/[^\w.-]+/g, '-') : new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const FILE = typeof args.file === 'string' ? path.resolve(args.file) : null;
let BASE = typeof args.url === 'string' ? args.url : 'http://localhost:3000';

function load(name) {
  for (const b of [path.join(process.cwd(), 'package.json'), import.meta.url]) { try { return createRequire(b)(name); } catch {} }
  return null;
}
const pw = load('playwright');
if (!pw) { console.error('\nThe frame recorder needs Playwright in this project:\n\n  npm i -D playwright && npx playwright install chromium\n'); process.exit(2); }

let STEPS = null;
if (typeof args.steps === 'string') {
  try {
    const raw = JSON.parse(fs.readFileSync(path.resolve(args.steps), 'utf8'));
    STEPS = Array.isArray(raw) ? raw : [...(raw['*'] || []), ...(raw[ROUTE] || [])];
  } catch (e) { console.error(`Could not read --steps ${args.steps}: ${e.message}`); process.exit(2); }
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
async function serve(file) {
  const root = path.dirname(file);
  const server = http.createServer((req, res) => {
    const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const p = path.normalize(path.join(root, u === '/' ? path.basename(file) : u));
    if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': TYPES[path.extname(p).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
    fs.createReadStream(p).pipe(res);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return server;
}

// In-page: rAF timestamps and long animation frames, only while recording
const RECORDER = `(() => {
  const R = window.__vuiFrames = { on: false, frames: [], loaf: [], supported: false };
  const tick = (t) => { if (R.on) R.frames.push(t); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  try {
    new PerformanceObserver((list) => {
      if (!R.on) return;
      for (const e of list.getEntries()) R.loaf.push({ start: Math.round(e.startTime), duration: Math.round(e.duration), blocking: Math.round(e.blockingDuration || 0),
        scripts: (e.scripts || []).slice(0, 3).map((s) => ({ source: (s.sourceURL || '').split('/').slice(-1)[0] + (s.sourceFunctionName ? ' ' + s.sourceFunctionName : ''), invoker: s.invoker, duration: Math.round(s.duration) })) });
    }).observe({ type: 'long-animation-frame', buffered: false });
    R.supported = true;
  } catch {}
})();`;

async function runSteps(page, list) {
  for (const step of list) {
    const [op, arg] = Object.entries(step)[0];
    if (op === 'click') await page.locator(arg).first().click({ timeout: 10000 });
    else if (op === 'hover') await page.locator(arg).first().hover({ timeout: 10000 });
    else if (op === 'type') await page.locator(arg[0]).first().pressSequentially(String(arg[1]), { delay: 40 });
    else if (op === 'press') await page.keyboard.press(String(arg));
    else if (op === 'wait') await page.waitForTimeout(Number(arg));
    else if (op === 'waitFor') await page.locator(arg).first().waitFor({ timeout: 20000 });
    else if (op === 'scroll') await page.evaluate((a) => scrollTo({ top: a === 'bottom' ? document.documentElement.scrollHeight : a === 'top' ? 0 : Number(a), behavior: 'smooth' }), arg);
    else if (op === 'drag') {
      const box = await page.locator(arg[0]).first().boundingBox();
      if (!box) throw new Error(`drag target ${arg[0]} not visible`);
      const x = box.x + box.width / 2, y = box.y + box.height / 2;
      await page.mouse.move(x, y); await page.mouse.down();
      await page.mouse.move(x + Number(arg[1]), y + Number(arg[2]), { steps: 30 });
      await page.mouse.up();
    } else console.warn(`Unknown step "${op}" ignored`);
  }
}

const metric = (m, name) => (m.metrics.find((x) => x.name === name) || {}).value || 0;

let server = null;
if (FILE) { server = await serve(FILE); BASE = `http://127.0.0.1:${server.address().port}`; }
async function launch() {
  try { return await pw.chromium.launch(); }
  catch (e) { try { return await pw.chromium.launch({ channel: 'chrome' }); } catch { console.error('Could not start a browser. Run: npx playwright install chromium'); process.exit(2); } }
}
const browser = await launch();
let result;
try {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: WIDTH > 768 ? 900 : 812 }, deviceScaleFactor: 1 });
  await context.addInitScript(RECORDER);
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Performance.enable');
  await page.goto(new URL(ROUTE, BASE).href, { waitUntil: 'load', timeout: 45000 });
  try { await page.waitForLoadState('networkidle', { timeout: 15000 }); } catch {}
  await page.waitForTimeout(500);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });

  const m0 = await cdp.send('Performance.getMetrics');
  await page.evaluate(() => { window.__vuiFrames.on = true; });
  if (STEPS && STEPS.length) await runSteps(page, STEPS);
  else {
    await page.evaluate(async () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      for (let y = 0; y <= max; y += 24) { scrollTo(0, y); await new Promise(requestAnimationFrame); }
      for (let y = max; y >= 0; y -= 48) { scrollTo(0, y); await new Promise(requestAnimationFrame); }
    });
  }
  await page.waitForTimeout(600);
  const R = await page.evaluate(() => { window.__vuiFrames.on = false; return window.__vuiFrames; });
  const m1 = await cdp.send('Performance.getMetrics');

  const deltas = R.frames.slice(1).map((t, i) => t - R.frames[i]);
  const sorted = [...deltas].sort((a, b) => a - b);
  const pct = (p) => (sorted.length ? sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))] : 0);
  const long = deltas.filter((d) => d > 25);
  const dropped = deltas.reduce((n, d) => n + Math.max(0, Math.round(d / 16.67) - 1), 0);
  const ms = (name) => Math.round((metric(m1, name) - metric(m0, name)) * 1000);
  result = {
    engine: '1.2.0', route: ROUTE, width: WIDTH, cpu: CPU, steps: STEPS ? STEPS.length : 'scroll pass',
    frames: deltas.length, longFrames: long.length, dropped, worst: Math.round(sorted[sorted.length - 1] || 0),
    p50: Math.round(pct(0.5) * 10) / 10, p95: Math.round(pct(0.95) * 10) / 10,
    mainThread: { layout: ms('LayoutDuration'), style: ms('RecalcStyleDuration'), script: ms('ScriptDuration'), task: ms('TaskDuration'),
      layouts: metric(m1, 'LayoutCount') - metric(m0, 'LayoutCount'), styleRecalcs: metric(m1, 'RecalcStyleCount') - metric(m0, 'RecalcStyleCount') },
    longAnimationFrames: R.supported ? R.loaf.sort((a, b) => b.duration - a.duration).slice(0, 8) : 'unsupported in this browser',
  };
} finally {
  await browser.close();
  if (server) server.close();
}

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, `${LABEL}.json`), JSON.stringify(result, null, 2));
const mt = result.mainThread;
const top = mt.layout + mt.style >= mt.script ? `layout + style ${mt.layout + mt.style} ms (${mt.layouts} layouts, ${mt.styleRecalcs} style recalcs)` : `script ${mt.script} ms`;
const lines = [
  `Frames · ${result.route} @${result.width}px · ${result.cpu}× CPU · ${typeof result.steps === 'number' ? result.steps + ' steps' : result.steps}`,
  `  ${result.longFrames} long frame${result.longFrames === 1 ? '' : 's'} (over 25 ms) of ${result.frames} · ${result.dropped} dropped · worst ${result.worst} ms · p95 ${result.p95} ms`,
  `  main thread: layout ${mt.layout} ms · style ${mt.style} ms · script ${mt.script} ms · biggest: ${top}`,
];
if (Array.isArray(result.longAnimationFrames) && result.longAnimationFrames.length) {
  lines.push('  long animation frames:');
  for (const f of result.longAnimationFrames.slice(0, 4)) lines.push(`    ${f.duration} ms at ${f.start} ms${f.scripts.length ? ' · ' + f.scripts.map((s) => `${s.source || s.invoker} ${s.duration} ms`).join(', ') : ''}`);
}
if (typeof args.compare === 'string') {
  try {
    const b = JSON.parse(fs.readFileSync(path.resolve(args.compare), 'utf8'));
    lines.push(`  compare: long frames ${b.longFrames} → ${result.longFrames} · dropped ${b.dropped} → ${result.dropped} · worst ${b.worst} → ${result.worst} ms · layout ${b.mainThread.layout} → ${mt.layout} ms`);
  } catch (e) { lines.push(`  compare: could not read ${args.compare}: ${e.message}`); }
}
lines.push(`  saved ${path.relative(process.cwd(), path.join(OUT, `${LABEL}.json`))}`);
fs.writeFileSync(path.join(OUT, `${LABEL}.md`), lines.join('\n') + '\n');
console.log(lines.join('\n'));
process.exit(result.longFrames > BUDGET ? 1 : 0);
