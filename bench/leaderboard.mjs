#!/usr/bin/env node
// Verified UI Bench · leaderboard
// Usage: node bench/leaderboard.mjs <results-dir>
// Expects <results-dir>/<condition>/<prompt>-run<n>/latest.json (written by verify.mjs --out)

import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(process.argv[2] || 'bench-results');
if (!fs.existsSync(root)) { console.error(`No results at ${root}`); process.exit(2); }

const rows = [];
for (const cond of fs.readdirSync(root, { withFileTypes: true }).filter(d => d.isDirectory())) {
  for (const run of fs.readdirSync(path.join(root, cond.name), { withFileTypes: true }).filter(d => d.isDirectory())) {
    const f = path.join(root, cond.name, run.name, 'latest.json');
    if (!fs.existsSync(f)) continue;
    const r = JSON.parse(fs.readFileSync(f, 'utf8'));
    const prompt = (run.name.match(/^(P\d+)/) || [run.name])[0];
    rows.push({ condition: cond.name, prompt, run: run.name, passed: r.automated.passed, total: r.automated.total, full: r.automated.pass, failing: r.checks.filter(c => !c.pass && !c.skipped).map(c => c.id) });
  }
}
if (!rows.length) { console.error('No latest.json files found.'); process.exit(2); }

const blindPath = path.join(root, 'blind.json');
const blind = fs.existsSync(blindPath) ? JSON.parse(fs.readFileSync(blindPath, 'utf8')) : null;

const conds = [...new Set(rows.map(r => r.condition))].sort();
const prompts = [...new Set(rows.map(r => r.prompt))].sort();
const avg = a => a.length ? Math.round((a.reduce((x, y) => x + y, 0) / a.length) * 10) / 10 : null;

const summary = conds.map(c => {
  const rs = rows.filter(r => r.condition === c);
  const fails = {};
  rs.forEach(r => r.failing.forEach(id => { fails[id] = (fails[id] || 0) + 1; }));
  let wins = null;
  if (blind) {
    let won = 0, total = 0;
    for (const p of Object.keys(blind)) {
      const votes = blind[p]; const sum = Object.values(votes).reduce((a, b) => a + b, 0);
      if (!sum) continue; total++;
      const best = Math.max(...Object.values(votes));
      if (votes[c] === best) won++;
    }
    wins = total ? Math.round((won / total) * 100) : null;
  }
  return {
    condition: c,
    runs: rs.length,
    avgPassed: avg(rs.map(r => r.passed)),
    total: rs[0]?.total,
    fullPassRate: Math.round((rs.filter(r => r.full).length / rs.length) * 100),
    blindWinRate: wins,
    topFailures: Object.entries(fails).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${k} (${v})`),
  };
}).sort((a, b) => (b.avgPassed ?? 0) - (a.avgPassed ?? 0));

const byPrompt = prompts.map(p => ({ prompt: p, ...Object.fromEntries(conds.map(c => [c, avg(rows.filter(r => r.prompt === p && r.condition === c).map(r => r.passed))])) }));

const md = [
  `# Verified UI Bench leaderboard`,
  '',
  `Generated ${new Date().toISOString().slice(0, 10)} · ${rows.length} runs · ${prompts.length} prompts · ${conds.length} conditions`,
  '',
  '| Condition | Runs | Avg checks passed | Full-pass rate | Blind-pick win rate | Most common failures |',
  '|---|---|---|---|---|---|',
  ...summary.map(s => `| ${s.condition} | ${s.runs} | ${s.avgPassed}/${s.total} | ${s.fullPassRate}% | ${s.blindWinRate === null ? 'n/a' : s.blindWinRate + '%'} | ${s.topFailures.join(', ') || 'none'} |`),
  '',
  '## By prompt (avg automated checks passed)',
  '',
  `| Prompt | ${conds.join(' | ')} |`,
  `|---|${conds.map(() => '---').join('|')}|`,
  ...byPrompt.map(r => `| ${r.prompt} | ${conds.map(c => r[c] ?? '–').join(' | ')} |`),
];
fs.writeFileSync(path.join(root, 'leaderboard.md'), md.join('\n'));
fs.writeFileSync(path.join(root, 'leaderboard.json'), JSON.stringify({ generatedAt: new Date().toISOString(), summary, byPrompt, rows }, null, 2));
console.log(md.join('\n'));
