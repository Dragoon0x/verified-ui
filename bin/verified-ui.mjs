#!/usr/bin/env node
// Verified UI command line.
// Installs the skills into a project, and runs the engines the skills use, from npm, with no
// skills installed. Engines resolve playwright and axe-core from the project you run them in.
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PKG_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(PKG_DIR, 'skills');
const VERSION = JSON.parse(fs.readFileSync(path.join(PKG_DIR, 'package.json'), 'utf8')).version;
const skills = fs.readdirSync(SRC).filter((d) => fs.existsSync(path.join(SRC, d, 'SKILL.md'))).sort();

const ENGINES = {
  verify: ['ui-verify/scripts/verify.mjs', 'Render routes at 375, 768 and 1440 px and score them against the 17 checks'],
  judge: ['ui-verify/scripts/judge.mjs', 'Validate the visual judge scores and evidence in .verified-ui/judge.json'],
  shift: ['ui-layout-shift/scripts/shift.mjs', 'Record layout shifts on a throttled phone with video, culprits and before/after compare'],
  frames: ['ui-motion-perf/scripts/frames.mjs', 'Measure dropped frames during an interaction at 4× CPU slowdown'],
  profile: ['ui-profile/scripts/profile.mjs', 'Scan the codebase and write design.md'],
  'stress-data': ['ui-stress/scripts/stress-data.mjs', 'Generate a worst-case content fixture for the fields you name'],
};

const HELP = `verified-ui ${VERSION}: ${skills.length} UI skills for coding agents that check their own work

Install the skills
  npx verified-ui                   copy the skills to ./.agents/skills
  npx verified-ui --claude          copy them to ./.claude/skills
  npx verified-ui --dir <path>      copy them to <path>
  npx verified-ui --force           overwrite skills that already exist
  npx verified-ui list              list the skills

Run the engines (no install needed; pass --help to any of them for options)
${Object.entries(ENGINES).map(([k, [, d]]) => `  npx verified-ui ${k.padEnd(17)} ${d}`).join('\n')}
  npx verified-ui doctor            check that this project can run the engines

Examples
  npx verified-ui verify --url http://localhost:3000 --routes /,/pricing
  npx verified-ui shift --url http://localhost:3000 --routes /pricing --label before
  npx verified-ui frames --url http://localhost:3000 --route /board --steps drag.json

Docs: https://verified-ui.vercel.app/`;

const argv = process.argv.slice(2);
const cmd = argv[0] && !argv[0].startsWith('-') ? argv[0] : 'install';
const rest = cmd === 'install' && argv[0] !== 'install' ? argv : argv.slice(1);
const has = (f) => rest.includes(f);
const val = (f) => { const i = rest.indexOf(f); return i >= 0 ? rest[i + 1] : undefined; };

if (cmd === 'help' || (cmd === 'install' && (has('-h') || has('--help')))) { console.log(HELP); process.exit(0); }
if (argv[0] === '--version' || argv[0] === '-v' || cmd === 'version') { console.log(VERSION); process.exit(0); }
if (cmd === 'list' || (cmd === 'install' && has('--list'))) { console.log(skills.join('\n')); process.exit(0); }

if (ENGINES[cmd]) {
  const script = path.join(SRC, ENGINES[cmd][0]);
  if (has('--help') || has('-h')) {
    const head = fs.readFileSync(script, 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.replace(/^\/\/ ?/, ''));
    console.log(head.join('\n'));
    process.exit(0);
  }
  const r = spawnSync(process.execPath, [script, ...rest], { stdio: 'inherit', cwd: process.cwd() });
  process.exit(r.status ?? 2);
}

if (cmd === 'doctor') {
  const checks = [];
  const add = (name, ok, fix = '') => checks.push({ name, ok, fix });
  const major = Number(process.versions.node.split('.')[0]);
  add(`Node ${process.versions.node}`, major >= 18, 'Install Node 18 or newer');
  const req = createRequire(path.join(process.cwd(), 'package.json'));
  const resolves = (m) => { try { req.resolve(m); return true; } catch { return false; } };
  const hasPw = resolves('playwright'), hasAxe = resolves('axe-core/axe.min.js');
  add('playwright in this project', hasPw, 'npm i -D playwright');
  add('axe-core in this project', hasAxe, 'npm i -D axe-core');
  if (hasPw) {
    const probe = spawnSync(process.execPath, ['--input-type=module', '-e',
      `import { createRequire } from 'node:module'; const pw = createRequire(process.cwd() + '/package.json')('playwright');
       let b; try { b = await pw.chromium.launch(); } catch { b = await pw.chromium.launch({ channel: 'chrome' }); } await b.close();`], { cwd: process.cwd(), encoding: 'utf8', timeout: 60000 });
    add('Chromium starts', probe.status === 0, 'npx playwright install chromium');
  }
  const ff = spawnSync('ffmpeg', ['-version'], { encoding: 'utf8' });
  add('ffmpeg (for shift videos)', ff.status === 0, 'Optional: install ffmpeg to get mp4 videos; raw frames are kept without it');
  const where = ['.agents/skills', '.claude/skills', '.cursor/skills', '.codex/skills', '.gemini/skills'].filter((d) => fs.existsSync(path.join(process.cwd(), d, 'ui-verify', 'SKILL.md')));
  add(`Skills installed${where.length ? ': ' + where.join(', ') : ''}`, where.length > 0, 'npx skills add Dragoon0x/verified-ui  (or npx verified-ui)');
  add('design.md', fs.existsSync(path.join(process.cwd(), 'design.md')), 'Ask your agent: /ui-profile  (or npx verified-ui profile)');
  for (const c of checks) console.log(`${c.ok ? 'ok  ' : 'fix '} ${c.name}${c.ok ? '' : `  → ${c.fix}`}`);
  const blocking = checks.filter((c) => !c.ok && !/ffmpeg|Skills installed|design\.md/.test(c.name));
  console.log(blocking.length ? `\n${blocking.length} problem(s) stop the engines from running.` : '\nThe engines can run here.');
  process.exit(blocking.length ? 2 : 0);
}

if (cmd !== 'install') { console.error(`Unknown command "${cmd}".\n\n${HELP}`); process.exit(2); }

const dest = path.resolve(val('--dir') || (has('--claude') ? '.claude/skills' : '.agents/skills'));
fs.mkdirSync(dest, { recursive: true });
let copied = 0;
const skipped = [];
for (const s of skills) {
  const to = path.join(dest, s);
  if (fs.existsSync(to) && !has('--force')) { skipped.push(s); continue; }
  fs.rmSync(to, { recursive: true, force: true });
  fs.cpSync(path.join(SRC, s), to, { recursive: true });
  copied++;
}
console.log(`Installed ${copied} skills to ${path.relative(process.cwd(), dest) || '.'}`);
if (skipped.length) console.log(`Skipped ${skipped.length} that already exist (use --force to overwrite)`);
console.log(`\nNext: npm i -D playwright axe-core && npx playwright install chromium\nThen ask your agent: /ui-start build our pricing page`);
