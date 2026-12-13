#!/usr/bin/env node
// Writes skills/<id>/references/example.md for every story: the request, what the engine caught
// on the before page, what the skill changed, the code diff and the measured result.
// Run after measure.mjs so the numbers are current:  node site/stories/examples.mjs
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(DIR, '../..');
const SITE = 'https://verified-ui.vercel.app';
const REPO = 'https://github.com/Dragoon0x/verified-ui/blob/main/site/stories';
const MAX_DIFF = 140;
const results = JSON.parse(fs.readFileSync(path.join(DIR, 'results.json'), 'utf8'));
const date = results.generated.slice(0, 10);

const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const clip = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

let written = 0;
for (const [id, st] of Object.entries(results.stories)) {
  const skillDir = path.join(ROOT, 'skills', id);
  if (!fs.existsSync(path.join(skillDir, 'SKILL.md'))) { console.error(`${id}: no skill folder`); continue; }
  const b = st.measured.before, a = st.measured.after;
  if (!b || !a) { console.error(`${id}: not measured`); continue; }

  const d = spawnSync('diff', ['-u', '--label', 'before.html', '--label', 'after.html', path.join(DIR, id, 'before.html'), path.join(DIR, id, 'after.html')], { encoding: 'utf8' });
  let diff = d.stdout.trimEnd().split('\n');
  const trimmed = diff.length > MAX_DIFF;
  if (trimmed) diff = diff.slice(0, MAX_DIFF);

  const md = [];
  md.push(`# Worked example: ${id}`, '');
  md.push(`Measured with the Verified UI engine ${results.engine} on ${date}. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](${REPO}/${id}/before.html) · [after](${REPO}/${id}/after.html) · [side by side on the site](${SITE}/#${id}).`, '');
  md.push('## The request', '', `> ${st.request}`, '');
  md.push(`## What the engine caught on the before page (${b.passed}/${b.total})`, '');
  if (b.failing.length) {
    md.push('| Check | Rule | First finding |', '|---|---|---|');
    for (const f of b.failing) md.push(`| ${f.id} | ${cell(f.rule)} | ${cell(clip(f.first, 180))} |`);
  } else md.push('No automated check failed; the problems were in the judge dimensions and the request itself (see the changes below).');
  if (b.cls !== undefined) {
    md.push('', `Layout shift on slow 4G with 4× CPU at 375 px: **${b.cls}**${b.culprits?.length ? ' · ' + b.culprits.map((c) => `${c.cause} ${c.culprit} (${c.value})`).join(', ') : ''}.`);
  }
  md.push('', '## What the skill changed', '', '| What | Before | After |', '|---|---|---|');
  for (const [w, x, y] of st.changes) md.push(`| ${cell(w)} | ${cell(x)} | ${cell(y)} |`);
  md.push('', '## The code that changed', '', 'Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.', '', '```diff', ...diff, '```');
  if (trimmed) md.push('', `The diff is cut at ${MAX_DIFF} lines; the full pages are linked above.`);
  md.push('', '## Result', '');
  md.push(`Automated checks: **${b.passed}/${b.total} → ${a.passed}/${a.total}**.${a.failing.length ? ' Still failing after: ' + a.failing.map((f) => f.id).join(', ') + '.' : ''}`);
  if (a.cls !== undefined) md.push('', `Layout shift: **${b.cls} → ${a.cls}** under the same throttling. Recordings with the shifted boxes drawn: [before.mp4](${REPO}/${id}/before.mp4) · [after.mp4](${REPO}/${id}/after.mp4).`);
  md.push('', '## Reproduce', '', 'The numbers above come from one command in the Verified UI repo. It copies each page into its own folder with the shared stylesheet and runs the same engine you use.', '', '```bash');
  md.push('git clone https://github.com/Dragoon0x/verified-ui && cd verified-ui');
  md.push('npm i -D playwright axe-core && npx playwright install chromium');
  md.push(`node site/stories/measure.mjs --only ${id}`);
  md.push('```', '');

  fs.mkdirSync(path.join(skillDir, 'references'), { recursive: true });
  fs.writeFileSync(path.join(skillDir, 'references', 'example.md'), md.join('\n'));
  written++;
}
console.log(`Wrote ${written} worked examples`);
