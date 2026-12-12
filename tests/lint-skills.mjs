#!/usr/bin/env node
// Lints every skill and cross-checks the claims the README and site make.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SK = path.join(ROOT, 'skills');
const dirs = fs.readdirSync(SK).filter(d => fs.statSync(path.join(SK, d)).isDirectory()).sort();
const names = new Set(dirs);
let fails = 0;
const out = (ok, msg) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };

// 1. frontmatter
const bad = [];
for (const d of dirs) {
  const f = path.join(SK, d, 'SKILL.md');
  if (!fs.existsSync(f)) { bad.push(`${d}: no SKILL.md`); continue; }
  const src = fs.readFileSync(f, 'utf8');
  const m = src.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) { bad.push(`${d}: no frontmatter`); continue; }
  const fm = Object.fromEntries(m[1].split('\n').map(l => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }));
  if (fm.name !== d) bad.push(`${d}: name "${fm.name}" does not match folder`);
  if (!fm.description || fm.description.length < 60 || fm.description.length > 1024) bad.push(`${d}: description length ${fm.description?.length}`);
  if (!/Use when/.test(fm.description || '')) bad.push(`${d}: description lacks a "Use when" trigger`);
  if (/^[>|]/.test(fm.description || '')) bad.push(`${d}: multi-line description`);
  if (!/^# /m.test(src.slice(m[0].length))) bad.push(`${d}: no H1`);
}
out(bad.length === 0, `${dirs.length} skills have valid frontmatter, matching names and "Use when" triggers${bad.length ? ': ' + bad.join('; ') : ''}`);

// 2. every /ui-xxx reference points at a real skill
const files = [];
const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => { const p = path.join(d, e.name); e.isDirectory() ? walk(p) : /\.(md)$/.test(e.name) && files.push(p); });
walk(SK);
const dead = [];
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  for (const m of src.matchAll(/\/(ui-[a-z-]+[a-z])/g)) if (!names.has(m[1])) dead.push(`${path.relative(ROOT, f)} → /${m[1]}`);
}
out(dead.length === 0, `every /ui- reference resolves to an existing skill (${files.length} files)${dead.length ? ': ' + [...new Set(dead)].join('; ') : ''}`);

// 3. every referenced file exists
const missing = [];
for (const d of dirs) {
  const src = fs.readFileSync(path.join(SK, d, 'SKILL.md'), 'utf8');
  for (const m of src.matchAll(/`((?:ui-[a-z-]+\/)?(?:references|scripts)\/[\w.-]+)`/g)) {
    const ref = m[1]; const p = ref.startsWith('ui-') ? path.join(SK, ref) : path.join(SK, d, ref);
    if (!fs.existsSync(p)) missing.push(`${d} → ${ref}`);
  }
}
out(missing.length === 0, `every referenced script and reference file exists${missing.length ? ': ' + missing.join('; ') : ''}`);

// 4. engine check count matches the standard and the public claims
const engine = fs.readFileSync(path.join(SK, 'ui-verify/scripts/verify.mjs'), 'utf8');
const ids = [...engine.matchAll(/\{ id: '([a-z-]+)', area:/g)].map(m => m[1]);
const standard = fs.readFileSync(path.join(SK, 'ui-verify/references/standard.md'), 'utf8');
const rows = [...standard.matchAll(/^\| (\d+) \| (?!Judge)/gm)].length;
out(ids.length === rows, `engine has ${ids.length} checks, standard.md documents ${rows}`);
const claimFiles = ['README.md', 'site/index.html', 'site/data.js', 'site/app.js', 'launch/launch-kit.md', 'skills/ui-verify/SKILL.md', 'skills/ui-start/SKILL.md'].filter(f => fs.existsSync(path.join(ROOT, f)));
const wrong = [];
for (const f of claimFiles) { const src = fs.readFileSync(path.join(ROOT, f), 'utf8'); for (const m of src.matchAll(/\b(\d+) (?:measured )?checks\b/g)) if (+m[1] !== ids.length && +m[1] > 10) wrong.push(`${f}: "${m[0]}"`); }
out(wrong.length === 0, `every public "N checks" claim says ${ids.length}${wrong.length ? ': ' + wrong.join('; ') : ''}`);

// 5. skill count claims
const countWrong = [];
for (const f of ['README.md', 'site/index.html', 'site/app.js', 'launch/launch-kit.md'].filter(f => fs.existsSync(path.join(ROOT, f)))) {
  const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
  for (const m of src.matchAll(/\b(\d+) (?:UI )?skills\b/g)) if (+m[1] !== dirs.length && +m[1] > 20) countWrong.push(`${f}: "${m[0]}"`);
}
out(countWrong.length === 0, `every public skill count says ${dirs.length}${countWrong.length ? ': ' + countWrong.join('; ') : ''}`);

// 6. site data covers every skill exactly once
const dataPath = path.join(ROOT, 'site/data.js');
if (fs.existsSync(dataPath)) {
  globalThis.window = {}; await import(dataPath + '?t=' + Date.now());
  const siteIds = window.VUI.skills.map(s => s.id);
  const dup = siteIds.filter((x, i) => siteIds.indexOf(x) !== i);
  const notOnSite = dirs.filter(d => !siteIds.includes(d)); const notInRepo = siteIds.filter(i => !names.has(i));
  const badRel = window.VUI.skills.flatMap(s => s.rel.filter(r => !names.has(r)).map(r => `${s.id}→${r}`));
  const badWf = window.VUI.workflows.flatMap(w => w.steps.filter(s => !names.has(s)).map(s => `${w.t}→${s}`));
  out(!dup.length && !notOnSite.length && !notInRepo.length && !badRel.length && !badWf.length, `site lists all ${dirs.length} skills once, every related skill and workflow step exists${[...dup, ...notOnSite, ...notInRepo, ...badRel, ...badWf].length ? ': ' + [...dup, ...notOnSite, ...notInRepo, ...badRel, ...badWf].join('; ') : ''}`);
}
process.exit(fails ? 1 : 0);
