#!/usr/bin/env node
// Copies the Verified UI skills into a project so coding agents can load them.
// Usage: npx verified-ui [--dir <path>] [--claude] [--force] [--list]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'skills');
const args = process.argv.slice(2);
const has = f => args.includes(f);
const val = f => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };

if (has('-h') || has('--help')) {
  console.log(`verified-ui: install 46 UI skills that check their own work

  npx verified-ui              copy skills to ./.agents/skills
  npx verified-ui --claude     copy skills to ./.claude/skills
  npx verified-ui --dir <path> copy skills to <path>
  npx verified-ui --force      overwrite skills that already exist
  npx verified-ui --list       list the skills and exit`);
  process.exit(0);
}

const skills = fs.readdirSync(SRC).filter(d => fs.existsSync(path.join(SRC, d, 'SKILL.md'))).sort();
if (has('--list')) { console.log(skills.join('\n')); process.exit(0); }

const dest = path.resolve(val('--dir') || (has('--claude') ? '.claude/skills' : '.agents/skills'));
fs.mkdirSync(dest, { recursive: true });
let copied = 0, skipped = [];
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
