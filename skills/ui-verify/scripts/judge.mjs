#!/usr/bin/env node
// Verified UI · judge merge
// Validates the agent's visual scores and writes the final verdict.
//
// Usage: node judge.mjs <judge.json> [--out .verified-ui]
//
// judge.json shape:
// {
//   "screens": [
//     {
//       "screenshot": ".verified-ui/runs/.../home-1440.png",
//       "hierarchy":   { "score": 4, "evidence": "One clear H1, CTA is the strongest element" },
//       "alignment":   { "score": 5, "evidence": "All content on a 12-col grid, left edges line up" },
//       "density":     { "score": 4, "evidence": "Sections breathe, no cramped cards" },
//       "consistency": { "score": 4, "evidence": "One radius, one button style, one icon set" }
//     }
//   ]
// }

import fs from 'node:fs';
import path from 'node:path';

const file = process.argv[2];
const outIdx = process.argv.indexOf('--out');
const OUT = path.resolve(outIdx > -1 ? process.argv[outIdx + 1] : '.verified-ui');
const DIMS = ['hierarchy', 'alignment', 'density', 'consistency'];
const MIN = 4;

if (!file || !fs.existsSync(file)) { console.error('Usage: node judge.mjs <judge.json>'); process.exit(2); }
const latestPath = path.join(OUT, 'latest.json');
if (!fs.existsSync(latestPath)) { console.error('No verify run found. Run verify.mjs first.'); process.exit(2); }

const judge = JSON.parse(fs.readFileSync(file, 'utf8'));
const latest = JSON.parse(fs.readFileSync(latestPath, 'utf8'));
const errors = [];

const screens = Array.isArray(judge.screens) ? judge.screens : [];
const shotSet = new Set(latest.screenshots);
for (const s of latest.screenshots) if (!screens.find(x => x.screenshot === s)) errors.push(`Missing score for ${s}`);
for (const s of screens) {
  if (!shotSet.has(s.screenshot)) errors.push(`Unknown screenshot ${s.screenshot}`);
  for (const d of DIMS) {
    const v = s[d];
    if (!v || !Number.isInteger(v.score) || v.score < 1 || v.score > 5) errors.push(`${s.screenshot}: ${d}.score must be an integer 1 to 5`);
    if (!v || typeof v.evidence !== 'string' || v.evidence.trim().length < 12) errors.push(`${s.screenshot}: ${d}.evidence must name what you saw (12+ chars)`);
  }
}
// evidence must be specific: the same sentence reused across screens or dimensions is a rubber stamp
const seenEv = new Map();
for (const s of screens) for (const d of DIMS) { const ev = (s[d]?.evidence || '').trim().toLowerCase().replace(/\s+/g, ' '); if (!ev) continue; if (seenEv.has(ev)) errors.push(`${s.screenshot}: ${d}.evidence repeats ${seenEv.get(ev)}. Describe what you saw on this screenshot`); else seenEv.set(ev, `${s.screenshot} ${d}`); }
if (errors.length) { console.error('Judge file rejected:\n- ' + errors.join('\n- ')); process.exit(2); }
const allFives = screens.length >= 3 && screens.every(s => DIMS.every(d => s[d].score === 5));
if (allFives) console.warn('Warning: every score is 5. A 5 means a senior designer would ship it untouched. Re-check each one.');

const lows = [];
for (const s of screens) for (const d of DIMS) if (s[d].score < MIN) lows.push(`${path.basename(s.screenshot)} · ${d} ${s[d].score}/5: ${s[d].evidence}`);
const judgePass = lows.length === 0;
const verdict = latest.automated.pass && judgePass ? 'PASS' : 'FAIL';
const avg = d => Math.round((screens.reduce((a, s) => a + s[d].score, 0) / screens.length) * 10) / 10;

latest.judge = { pass: judgePass, min: MIN, averages: Object.fromEntries(DIMS.map(d => [d, avg(d)])), lows, screens };
latest.verdict = verdict;

const runDir = path.resolve(latest.run);
fs.writeFileSync(latestPath, JSON.stringify(latest, null, 2));
if (fs.existsSync(runDir)) fs.writeFileSync(path.join(runDir, 'report.json'), JSON.stringify(latest, null, 2));

const md = [
  '',
  '## Visual judge',
  '',
  `| Dimension | Average | Minimum to pass |`,
  `|---|---|---|`,
  ...DIMS.map(d => `| ${d} | ${avg(d)} | ${MIN} on every screen |`),
  '',
  ...(lows.length ? ['Below the bar:', ...lows.map(l => `- ${l}`), ''] : ['Every screen scored 4 or higher on every dimension.', '']),
  `**Final verdict: ${verdict}**`,
];
for (const f of [path.join(OUT, 'latest.md'), path.join(runDir, 'report.md')]) {
  if (!fs.existsSync(f)) continue;
  const body = fs.readFileSync(f, 'utf8').replace('Verdict: **NEEDS_JUDGE**', `Verdict: **${verdict}**`);
  fs.writeFileSync(f, body + md.join('\n') + '\n');
}
console.log(md.join('\n'));
process.exit(verdict === 'PASS' ? 0 : 1);
