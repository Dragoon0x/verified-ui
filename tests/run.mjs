#!/usr/bin/env node
// Verified UI test suite: proves every check fires on a broken page and stays quiet on a clean one.
// Usage: node tests/run.mjs            (needs playwright + axe-core installed where node can resolve them)
//        node tests/run.mjs --quick    (lint, judge and profile tests only, no browser)

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VERIFY = path.join(ROOT, 'skills/ui-verify/scripts/verify.mjs');
const JUDGE = path.join(ROOT, 'skills/ui-verify/scripts/judge.mjs');
const PROFILE = path.join(ROOT, 'skills/ui-profile/scripts/profile.mjs');
const BASE = fs.readFileSync(path.join(ROOT, 'tests/fixtures/base.html'), 'utf8');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'vui-tests-'));
const QUICK = process.argv.includes('--quick');
const results = [];
const record = (group, name, ok, detail = '') => { results.push({ group, name, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${group} · ${name}${ok ? '' : '  → ' + detail}`); };
const run = (args, opts = {}) => spawnSync(process.execPath, args, { encoding: 'utf8', cwd: opts.cwd || process.cwd(), timeout: 240000 });

// ---------- 1. engine: one defect per fixture ----------
const LONG = 'Every invoice you send includes recurring billing, automatic tax for the EU, UK and US, payouts to your bank in two business days, dunning emails for failed cards, and exports to CSV for your accountant at the end of every month.';
const CASES = [
  ['clean page passes every check', {}, []],
  ['unnamed icon button', { html: '<button class="btn" type="button"><svg width="16" height="16" aria-hidden="true"></svg></button>' }, ['accessibility']],
  ['focus indicator removed', { css: '*:focus-visible { outline: none !important; }' }, ['focus-visible']],
  ['low contrast text', { html: '<p style="color:#c4c4c4">This line is too light to read on white.</p>' }, ['contrast']],
  ['banner inserted after load', { js: "setTimeout(() => { const d = document.createElement('div'); d.style.height = '240px'; document.querySelector('main').prepend(d); }, 300);" }, ['cls']],
  ['fixed width wider than 320', { html: '<div style="width:520px;height:8px;background:#e4e4e7"></div>' }, ['overflow']],
  ['small standalone link', { html: '<div><a href="#docs" style="font-size:14px">Docs</a></div>' }, ['tap']],
  ['three text families', { html: '<p style="font-family: Georgia, serif">Serif line.</p><p style="font-family: \'Courier New\', monospace">Mono line.</p>' }, ['type-families']],
  ['eleven font sizes', { html: '<div class="row">' + [11, 13, 15, 17, 19, 22, 26].map(s => `<span style="font-size:${s}px">S${s}</span>`).join('') + '</div>' }, ['type-sizes']],
  ['tight body line height', { html: `<p style="line-height:1.2">${LONG.slice(0, 120)}</p>` }, ['line-height']],
  ['overlong lines at 1440', { html: `<p style="max-width:none">${LONG} ${LONG}</p>` }, ['line-length']],
  ['off-scale padding', { html: '<div style="padding:13px">Thirteen</div>' }, ['spacing']],
  ['transition all', { html: '<div style="transition: all 200ms">Moves</div>' }, ['motion']],
  ['layout property animated', { css: '.grow { transition: width 200ms ease-out; }', html: '<div class="grow" style="width:120px">Grows</div>' }, ['motion']],
  ['loop ignores reduced motion', { css: '.pulse { animation: pulse 1.2s ease-in-out infinite; } @keyframes pulse { 50% { opacity: 0.5; } }', html: '<div class="pulse">Live</div>' }, ['reduced-motion']],
  ['filler headline', { html: '<h2>Unlock the power of seamless billing</h2>' }, ['ai-tells']],
  ['emoji as icon', { html: '<h2>🚀 Launch</h2>' }, ['ai-tells']],
  ['script error', { js: "throw new Error('fixture boom');" }, ['runtime']],
];
function build(c) {
  return BASE.replace('/*EXTRA_CSS*/', c.css || '').replace('<!--EXTRA_HTML-->', c.html || '').replace('/*EXTRA_JS*/', c.js || '');
}
function failingIds(out) {
  const j = JSON.parse(fs.readFileSync(path.join(out, 'latest.json'), 'utf8'));
  return { ids: j.checks.filter(c => !c.pass && !c.skipped).map(c => c.id).sort(), j };
}
if (!QUICK) {
  CASES.forEach(([name, c, expected], i) => {
    const file = path.join(TMP, `case-${i}.html`); fs.writeFileSync(file, build(c));
    const out = path.join(TMP, `out-${i}`);
    run([VERIFY, '--file', file, '--out', out, '--wait', '150']);
    try {
      const { ids, j } = failingIds(out);
      const ok = JSON.stringify(ids) === JSON.stringify([...expected].sort());
      const why = ok ? '' : `expected [${expected}] got [${ids}] :: ${j.checks.filter(x => !x.pass && !x.skipped).map(x => x.id + ': ' + x.findings.slice(0, 2).join(' | ')).join(' || ')}`;
      record('engine', name, ok, why);
    } catch (e) { record('engine', name, false, 'no report: ' + e.message); }
  });

  // source scan: true positives and false-positive guards
  const clean = path.join(TMP, 'case-0.html');
  for (const [name, dir, expected] of [['source: raw colors and arbitrary values caught', 'src-bad', ['arbitrary-values', 'raw-color']], ['source: "#1042" text, CSS tokens and SVG fills not flagged', 'src-clean', []]]) {
    const out = path.join(TMP, `out-${dir}`);
    run([VERIFY, '--file', clean, '--src', path.join(ROOT, 'tests/fixtures', dir), '--out', out, '--wait', '150']);
    try { const { ids, j } = failingIds(out); const ok = JSON.stringify(ids) === JSON.stringify(expected); record('engine', name, ok, ok ? '' : `got [${ids}] ${j.checks.filter(x => !x.pass).map(x => x.findings.join(' | ')).join(' || ')}`); }
    catch (e) { record('engine', name, false, e.message); }
  }

  // dark scheme: a page that only themes via prefers-color-scheme must be measured in dark
  {
    const file = path.join(TMP, 'dark.html');
    fs.writeFileSync(file, build({ css: '@media (prefers-color-scheme: dark) { body { background: #141413; } .muted { color: #3f3f46; } }' }));
    const out = path.join(TMP, 'out-dark');
    run([VERIFY, '--file', file, '--out', out, '--color-scheme', 'dark', '--wait', '150']);
    try { const { ids } = failingIds(out); record('engine', 'dark scheme measured (dark-only contrast bug caught)', ids.includes('contrast'), `got [${ids}]`); }
    catch (e) { record('engine', 'dark scheme measured', false, e.message); }
  }

  // route discovery
  {
    const app = path.join(TMP, 'routes');
    for (const p of ['app/page.tsx', 'app/pricing/page.tsx', 'app/(marketing)/about/page.tsx', 'app/blog/[slug]/page.tsx', 'app/api/hello/route.ts']) { fs.mkdirSync(path.join(app, path.dirname(p)), { recursive: true }); fs.writeFileSync(path.join(app, p), 'export default () => null'); }
    const r = run([VERIFY, '--url', 'http://127.0.0.1:9', '--routes', 'auto', '--src', app, '--out', path.join(TMP, 'out-routes'), '--wait', '50']);
    const ok = /Discovered 3 route\(s\): \/, \/about, \/pricing/.test(r.stdout) && /\/blog\/\[slug\]/.test(r.stdout);
    record('engine', 'route discovery: groups flattened, dynamic and api skipped', ok, r.stdout.split('\n').slice(0, 2).join(' '));
  }
}

// ---------- 2. judge ----------
{
  const out = path.join(TMP, 'judge'); fs.mkdirSync(path.join(out, 'run'), { recursive: true });
  const shots = ['run/a.png', 'run/b.png'].map(s => path.join(out, s));
  const latest = { automated: { pass: true }, screenshots: shots.map(s => path.relative(process.cwd(), s)), run: path.relative(process.cwd(), path.join(out, 'run')), verdict: 'NEEDS_JUDGE' };
  const dims = ['hierarchy', 'alignment', 'density', 'consistency'];
  const mk = (score, ev) => ({ screens: latest.screenshots.map((s, i) => Object.fromEntries([['screenshot', s], ...dims.map((d, k) => [d, { score: typeof score === 'function' ? score(i, k) : score, evidence: ev(i, d) }])])) });
  const cases = [
    ['valid scores pass', mk(4, (i, d) => `Screen ${i} ${d}: primary button is the only filled control`), 0],
    ['score below 4 fails the verdict', mk((i, k) => (i === 1 && k === 2 ? 3 : 4), (i, d) => `Screen ${i} ${d}: cards crowd the header at this width`), 1],
    ['reused evidence is rejected', mk(4, () => 'Looks clean and well aligned overall'), 2],
    ['vague short evidence is rejected', mk(4, (i, d) => `ok ${i}${d[0]}`), 2],
  ];
  for (const [name, data, code] of cases) {
    fs.writeFileSync(path.join(out, 'latest.json'), JSON.stringify(latest)); fs.writeFileSync(path.join(out, 'latest.md'), 'Verdict: **NEEDS_JUDGE**\n');
    const jf = path.join(out, 'j.json'); fs.writeFileSync(jf, JSON.stringify(data));
    const r = run([JUDGE, jf, '--out', out]);
    record('judge', name, r.status === code, `exit ${r.status}, expected ${code}: ${(r.stderr || r.stdout).split('\n').slice(0, 2).join(' ')}`);
  }
}

// ---------- 3. profile ----------
{
  const empty = path.join(TMP, 'p-empty'); fs.mkdirSync(empty);
  let r = run([PROFILE, '--root', empty]);
  record('profile', 'empty project asks for a preset (exit 3)', r.status === 3, `exit ${r.status}`);
  r = run([PROFILE, '--root', empty, '--preset', 'dense-data']);
  let ok = false; try { const md = fs.readFileSync(path.join(empty, 'design.md'), 'utf8'); const t = JSON.parse(md.match(/```json\s+tokens\s*\n([\s\S]*?)```/)[1]); ok = r.status === 0 && t.spacing.length > 0 && t.typeScale.length === 6; } catch {}
  record('profile', 'preset writes valid, parseable tokens', ok, `exit ${r.status}`);
  r = run([PROFILE, '--root', empty]);
  record('profile', 'existing design.md is protected without --force (exit 4)', r.status === 4, `exit ${r.status}`);
  const proj = path.join(TMP, 'p-proj'); fs.mkdirSync(path.join(proj, 'app'), { recursive: true }); fs.mkdirSync(path.join(proj, 'components/ui'), { recursive: true });
  fs.writeFileSync(path.join(proj, 'package.json'), JSON.stringify({ dependencies: { next: '15.0.0', tailwindcss: '4.0.0', motion: '12.0.0', 'lucide-react': '0.4' } }));
  fs.writeFileSync(path.join(proj, 'components.json'), JSON.stringify({ registries: { '@kinetiq': 'https://www.kinetiqui.com/r/{name}.json' } }));
  fs.writeFileSync(path.join(proj, 'app/globals.css'), '@import "tailwindcss";\n@theme { --font-sans: "Geist", sans-serif; --color-brand: oklch(0.55 0.2 260); --radius-lg: 0.75rem; }\n:root { --background: #ffffff; --foreground: #18181b; }');
  fs.writeFileSync(path.join(proj, 'app/layout.tsx'), "import { Geist } from 'next/font/google'\nexport default function L({children}){return <body className=\"text-sm p-4 rounded-lg duration-200\">{children}</body>}");
  fs.writeFileSync(path.join(proj, 'app/page.tsx'), 'export default function P(){return <main className="text-2xl text-base p-6 text-[13px]"/>}');
  fs.writeFileSync(path.join(proj, 'components/ui/button.tsx'), '');
  r = run([PROFILE, '--root', proj]);
  ok = false; let detail = ''; try { const t = JSON.parse(fs.readFileSync(path.join(proj, 'design.md'), 'utf8').match(/```json\s+tokens\s*\n([\s\S]*?)```/)[1]); ok = t.stack.framework === 'next' && t.stack.tailwind === 4 && t.kinetiq && t.fonts.detected.includes('Geist') && t.colors['--color-brand'] && t.typeScale.includes(24); detail = JSON.stringify({ fw: t.stack.framework, tw: t.stack.tailwind, k: !!t.kinetiq, f: t.fonts }); } catch (e) { detail = e.message; }
  record('profile', 'scan reads Tailwind v4 theme, fonts, Kinetiq registry, type usage', ok, detail);
}

// ---------- 4. skills lint ----------
{
  const r = run([path.join(ROOT, 'tests/lint-skills.mjs')]);
  const lines = (r.stdout || '').trim().split('\n').filter(Boolean);
  lines.forEach(l => { const ok = l.startsWith('PASS'); record('skills', l.replace(/^(PASS|FAIL)\s+/, ''), ok, ok ? '' : l); });
  if (r.status !== 0 && !lines.some(l => l.startsWith('FAIL'))) record('skills', 'lint ran', false, r.stderr);
}

// ---------- summary ----------
const pass = results.filter(r => r.ok).length;
const md = ['# Verified UI test results', '', `Run ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC · **${pass}/${results.length} passed**`, '', '| Group | Test | Result |', '|---|---|---|', ...results.map(r => `| ${r.group} | ${r.name} | ${r.ok ? 'PASS' : 'FAIL'} |`), ''];
if (!QUICK) fs.writeFileSync(path.join(ROOT, 'tests/RESULTS.md'), md.join('\n'));
console.log(`\n${pass}/${results.length} passed.${QUICK ? ' Quick run: tests/RESULTS.md left unchanged.' : ' Written to tests/RESULTS.md'}`);
fs.rmSync(TMP, { recursive: true, force: true });
process.exit(pass === results.length ? 0 : 1);
