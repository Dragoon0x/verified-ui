#!/usr/bin/env node
// Measures every before/after story with the real engine and writes site/stories/results.json.
// Each page is copied into its own folder with story.css, so the source checks judge that page alone.
// Usage: node site/stories/measure.mjs            (all stories)
//        node site/stories/measure.mjs --only ui-forms,ui-tables
// Run from a folder where playwright and axe-core resolve (the engine looks in the working directory first).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(DIR, '../..');
const VERIFY = path.join(ROOT, 'skills/ui-verify/scripts/verify.mjs');
const SHIFT = path.join(ROOT, 'skills/ui-layout-shift/scripts/shift.mjs');
const RESULTS = path.join(DIR, 'results.json');
const argv = process.argv.slice(2);
const only = argv.includes('--only') ? argv[argv.indexOf('--only') + 1].split(',') : null;
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'vui-stories-'));
const prev = fs.existsSync(RESULTS) ? JSON.parse(fs.readFileSync(RESULTS, 'utf8')) : { stories: {} };
const out = { generated: new Date().toISOString(), engine: null, stories: { ...prev.stories } };

const ids = fs.readdirSync(DIR, { withFileTypes: true }).filter(e => e.isDirectory() && fs.existsSync(path.join(DIR, e.name, 'story.json'))).map(e => e.name).sort();
for (const id of ids) {
  if (only && !only.includes(id)) continue;
  const spec = JSON.parse(fs.readFileSync(path.join(DIR, id, 'story.json'), 'utf8'));
  const entry = { request: spec.request, changes: spec.changes, measured: {} };
  for (const v of ['before', 'after']) {
    const src = path.join(DIR, id, `${v}.html`);
    if (!fs.existsSync(src)) { console.error(`${id}: missing ${v}.html`); process.exitCode = 1; continue; }
    const work = path.join(TMP, id, v); fs.mkdirSync(work, { recursive: true });
    fs.writeFileSync(path.join(work, 'index.html'), fs.readFileSync(src, 'utf8').replace(/href="\.\.\/story\.css"/g, 'href="story.css"'));
    fs.copyFileSync(path.join(DIR, 'story.css'), path.join(work, 'story.css'));
    for (const a of spec.assets || []) fs.copyFileSync(path.join(DIR, id, a), path.join(work, a));
    const res = path.join(work, 'out');
    const r = spawnSync(process.execPath, [VERIFY, '--file', path.join(work, 'index.html'), '--src', work, '--out', res, '--wait', '200', '--max-tabs', '30'], { encoding: 'utf8', timeout: 300000 });
    let j = null; try { j = JSON.parse(fs.readFileSync(path.join(res, 'latest.json'), 'utf8')); } catch {}
    if (!j || r.status === 2) { console.error(`${id} ${v}: engine did not run (${(r.stderr || '').split('\n')[0]})`); process.exitCode = 1; continue; }
    out.engine = j.version;
    entry.measured[v] = { passed: j.automated.passed, total: j.automated.total, failing: j.checks.filter(c => !c.pass && !c.skipped).map(c => ({ id: c.id, area: c.area, rule: c.rule, first: c.findings[0] || '' })) };
  }
  if (spec.shift) {
    let posterT = 1;
    // Throttled recordings for the layout-shift story: same conditions before and after.
    for (const v of ['before', 'after']) {
      const work = path.join(TMP, id, v);
      const r = spawnSync(process.execPath, [SHIFT, '--file', path.join(work, 'index.html'), '--widths', '375', '--network', 'slow-4g', '--cpu', '4', '--label', v, '--out', path.join(TMP, id, 'shift'), ...(v === 'after' ? ['--compare', path.join(TMP, id, 'shift', 'before')] : [])], { encoding: 'utf8', timeout: 300000 });
      let s = null; try { s = JSON.parse(fs.readFileSync(path.join(TMP, id, 'shift', v, 'shift.json'), 'utf8')); } catch {}
      if (!s) { console.error(`${id} ${v}: shift engine did not run (${(r.stderr || '').split('\n')[0]})`); process.exitCode = 1; continue; }
      const x = s.results[0];
      if (x.video) fs.copyFileSync(path.join(TMP, id, 'shift', v, x.video), path.join(DIR, id, `${v}.mp4`));
      // poster: the frame just after the biggest shift in the before run, same moment for after,
      // so the boxes are visible before anyone presses play
      const big = [...x.shifts].filter(q => !q.input && q.videoT !== null).sort((p, q) => q.value - p.value)[0];
      if (v === 'before') posterT = big ? big.videoT + 0.12 : 1;
      if (x.video) spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(posterT), '-i', path.join(DIR, id, `${v}.mp4`), '-frames:v', '1', '-q:v', '4', path.join(DIR, id, `${v}-poster.jpg`)]);
      entry.measured[v].cls = x.cls;
      entry.measured[v].culprits = x.culprits.map(c => ({ cause: c.cause, culprit: c.culprit, value: c.value }));
      entry.measured[v].video = x.video ? `${v}.mp4` : null;
      entry.measured[v].poster = x.video && fs.existsSync(path.join(DIR, id, `${v}-poster.jpg`)) ? `${v}-poster.jpg` : null;
    }
  }
  out.stories[id] = entry;
  const b = entry.measured.before, a = entry.measured.after;
  console.log(`${id}: before ${b ? b.passed + '/' + b.total : '-'} → after ${a ? a.passed + '/' + a.total : '-'}${b && b.cls !== undefined ? ` · CLS ${b.cls} → ${a.cls}` : ''}`);
}
for (const id of Object.keys(out.stories)) if (!ids.includes(id)) delete out.stories[id];
fs.writeFileSync(RESULTS, JSON.stringify(out, null, 2));
fs.rmSync(TMP, { recursive: true, force: true });
console.log(`\nWrote ${path.relative(process.cwd(), RESULTS)} · ${Object.keys(out.stories).length} stories`);
