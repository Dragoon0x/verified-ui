#!/usr/bin/env node
// Verified UI · design profile
// Reads the design system that already lives in the codebase and writes design.md.
// No references, no questions. If the project has no system yet, pick a preset.
//
// Usage:
//   node profile.mjs                    scan the current project
//   node profile.mjs --preset editorial write design.md from a preset (keeps detected stack)
//   node profile.mjs --list             list presets
// Options:
//   --root <dir>   project root (default .)
//   --out <file>   output path (default ./design.md)
//   --force        overwrite an existing design.md

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const argv = process.argv.slice(2);
const flag = n => argv.includes(`--${n}`);
const opt = n => { const i = argv.indexOf(`--${n}`); return i > -1 ? argv[i + 1] : undefined; };
const ROOT = path.resolve(opt('root') || '.');
const OUT = path.resolve(opt('out') || path.join(ROOT, 'design.md'));
const HERE = path.dirname(fileURLToPath(import.meta.url));
const PRESETS = JSON.parse(fs.readFileSync(path.join(HERE, '..', 'references', 'presets.json'), 'utf8'));

if (flag('list')) {
  for (const [k, v] of Object.entries(PRESETS)) console.log(`${k.padEnd(16)} ${v.description}`);
  process.exit(0);
}
if (fs.existsSync(OUT) && !flag('force')) {
  console.error(`${path.relative(process.cwd(), OUT)} already exists. Re-run with --force to regenerate it.`);
  process.exit(4);
}

// ---------- file walk ----------
const SKIP = new Set(['node_modules', '.git', '.next', 'dist', 'build', 'out', 'coverage', '.verified-ui', '.agents', '.claude', '.turbo', '.vercel', '.svelte-kit', '.cache']);
function walk(dir, acc = []) {
  let es = [];
  try { es = fs.readdirSync(dir, { withFileTypes: true }); } catch { return acc; }
  for (const e of es) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (!e.name.startsWith('.')) walk(p, acc); }
    else if (acc.length < 5000) acc.push(p);
  }
  return acc;
}
const files = walk(ROOT);
const read = f => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };
const rel = f => path.relative(ROOT, f);
const byExt = (...exts) => files.filter(f => exts.includes(path.extname(f)));

// ---------- stack ----------
const pkg = (() => { try { return JSON.parse(read(path.join(ROOT, 'package.json'))); } catch { return {}; } })();
const deps = { ...pkg.dependencies, ...pkg.devDependencies };
const has = n => Object.prototype.hasOwnProperty.call(deps, n);
const stack = {
  framework: has('next') ? 'next' : has('astro') ? 'astro' : has('@sveltejs/kit') ? 'sveltekit' : has('nuxt') ? 'nuxt' : has('expo') ? 'expo' : has('react-native') ? 'react-native' : has('vite') ? 'vite' : has('react') ? 'react' : 'unknown',
  tailwind: has('tailwindcss') ? (String(deps.tailwindcss).replace(/[^\d.]/g, '').startsWith('4') ? 4 : 3) : null,
  motion: has('motion') ? 'motion' : has('framer-motion') ? 'framer-motion' : has('react-native-reanimated') ? 'reanimated' : null,
  radix: Object.keys(deps).some(d => d.startsWith('@radix-ui/')) || has('radix-ui'),
  shadcn: fs.existsSync(path.join(ROOT, 'components.json')),
  icons: has('lucide-react') ? 'lucide-react' : has('@phosphor-icons/react') ? 'phosphor' : has('@heroicons/react') ? 'heroicons' : has('@tabler/icons-react') ? 'tabler' : null,
};

// ---------- kinetiq registry ----------
let kinetiq = null;
if (stack.shadcn) {
  try {
    const cj = JSON.parse(read(path.join(ROOT, 'components.json')));
    for (const [name, val] of Object.entries(cj.registries || {})) {
      const url = typeof val === 'string' ? val : val?.url;
      if (url && /kinetiq/i.test(url + name)) kinetiq = { namespace: name, url };
    }
  } catch {}
}

// ---------- CSS variables and Tailwind v4 @theme ----------
const cssFiles = byExt('.css', '.scss');
const vars = {};
const tokenFiles = new Set();
for (const f of cssFiles) {
  const src = read(f);
  let found = false;
  for (const m of src.matchAll(/(--[\w-]+)\s*:\s*([^;{}]+);/g)) {
    const [, k, v] = m;
    if (!(k in vars)) vars[k] = v.trim();
    found = true;
  }
  if (found && /:root|@theme|\.dark|\[data-theme/.test(src)) tokenFiles.add(rel(f));
}
const isColor = v => /^(#[0-9a-f]{3,8}|rgba?\(|hsla?\(|oklch\(|oklab\(|lab\(|lch\(|color-mix\(|var\(--color)|^\d+(\.\d+)?\s+\d+(\.\d+)?%\s+\d+(\.\d+)?%$/i.test(v);
const colorVars = Object.fromEntries(Object.entries(vars).filter(([k, v]) => isColor(v) && !/shadow|ring-offset-width/.test(k)));
const radiusVars = Object.fromEntries(Object.entries(vars).filter(([k]) => /radius/.test(k)));
const fontVars = Object.fromEntries(Object.entries(vars).filter(([k]) => /^--font(-family)?-/.test(k) && !/weight|size/.test(k)));
const durationVars = Object.fromEntries(Object.entries(vars).filter(([k, v]) => /duration|speed/.test(k) || /^\d+m?s$/.test(v)));
const easeVars = Object.fromEntries(Object.entries(vars).filter(([k, v]) => /ease|easing/.test(k) || /cubic-bezier/.test(v)));
const spacingBase = vars['--spacing'] || null;
const textVars = Object.fromEntries(Object.entries(vars).filter(([k]) => /^--text-[\w-]+$/.test(k) && !/line-height|letter|weight/.test(k)));

// ---------- Tailwind v3 config ----------
const twConfig = files.find(f => /(^|[\\/])tailwind\.config\.(js|cjs|mjs|ts)$/.test(f) && path.dirname(f) === ROOT);
let twFonts = [];
if (twConfig) {
  tokenFiles.add(rel(twConfig));
  const src = read(twConfig);
  const fam = src.match(/fontFamily\s*:\s*{([\s\S]*?)}\s*,?\s*\n/);
  if (fam) twFonts = [...fam[1].matchAll(/['"]([A-Z][\w ]+)['"]/g)].map(m => m[1]);
}

// ---------- fonts ----------
const fonts = new Set();
for (const f of byExt('.tsx', '.jsx', '.ts', '.js')) {
  const src = read(f);
  for (const m of src.matchAll(/import\s*{([^}]+)}\s*from\s*['"]next\/font\/google['"]/g)) m[1].split(',').map(s => s.trim().split(/\s+as\s+/)[0].replace(/_/g, ' ')).filter(Boolean).forEach(x => fonts.add(x));
  for (const m of src.matchAll(/from\s*['"]geist\/font\/(sans|mono)['"]/g)) fonts.add(m[1] === 'mono' ? 'Geist Mono' : 'Geist');
  for (const m of src.matchAll(/fontFamily\s*:\s*['"]([^'",]+)/g)) fonts.add(m[1].trim());
}
for (const f of [...cssFiles, ...byExt('.html')]) {
  const src = read(f);
  for (const m of src.matchAll(/@font-face\s*{[^}]*font-family\s*:\s*['"]?([^;'"]+)/g)) fonts.add(m[1].trim());
  for (const m of src.matchAll(/fonts\.googleapis\.com\/css2?\?([^"')\s]+)/g)) for (const fm of m[1].matchAll(/family=([^:&]+)/g)) fonts.add(decodeURIComponent(fm[1]).replace(/\+/g, ' '));
}
twFonts.forEach(x => fonts.add(x));
for (const v of Object.values(fontVars)) { const first = v.split(',')[0].replace(/['"]/g, '').trim(); if (first && !first.startsWith('var(')) fonts.add(first); }

// ---------- class usage ----------
const TW_TEXT = { xs: 12, sm: 14, base: 16, lg: 18, xl: 20, '2xl': 24, '3xl': 30, '4xl': 36, '5xl': 48, '6xl': 60, '7xl': 72, '8xl': 96, '9xl': 128 };
const TW_RADIUS = { none: 0, xs: 2, sm: 4, '': 4, md: 6, lg: 8, xl: 12, '2xl': 16, '3xl': 24, full: 9999 };
const count = { text: {}, radius: {}, space: {}, duration: {}, ease: {}, shadow: {}, arbitrary: 0 };
const inc = (o, k) => { o[k] = (o[k] || 0) + 1; };
const markup = byExt('.tsx', '.jsx', '.vue', '.svelte', '.astro', '.html');
for (const f of markup) {
  const src = read(f);
  for (const m of src.matchAll(/\btext-(xs|sm|base|lg|xl|[2-9]xl)\b/g)) inc(count.text, m[1]);
  for (const m of src.matchAll(/\brounded(?:-(?:t|b|l|r|tl|tr|bl|br|s|e))?(?:-(none|xs|sm|md|lg|xl|2xl|3xl|full))?\b(?!-\[)/g)) inc(count.radius, m[1] || '');
  for (const m of src.matchAll(/\b(?:p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|gap|gap-x|gap-y|space-y|space-x)-(\d+(?:\.5)?)\b/g)) inc(count.space, m[1]);
  for (const m of src.matchAll(/\bduration-(\d+)\b/g)) inc(count.duration, m[1]);
  for (const m of src.matchAll(/\bease-(linear|in|out|in-out)\b/g)) inc(count.ease, m[1]);
  for (const m of src.matchAll(/\bshadow(?:-(xs|sm|md|lg|xl|2xl|none))?\b/g)) inc(count.shadow, m[1] || 'base');
  count.arbitrary += (src.match(/\b[a-z-]+-\[[^\]]+\]/g) || []).length;
}
const sortCount = o => Object.entries(o).sort((a, b) => b[1] - a[1]);

// ---------- components ----------
const uiDirs = ['components/ui', 'src/components/ui', 'app/components/ui', 'packages/ui/src'];
const components = [];
for (const d of uiDirs) {
  const full = path.join(ROOT, d);
  if (fs.existsSync(full)) for (const f of fs.readdirSync(full)) if (/\.(tsx|jsx|vue|svelte)$/.test(f)) components.push(`${d}/${f}`);
}

// ---------- decide ----------
const signals = Object.keys(colorVars).length + fonts.size + sortCount(count.text).length + (twConfig ? 2 : 0) + components.length;
const presetName = opt('preset');
if (!presetName && signals < 4) {
  console.log('No design system found in this project yet. Pick a preset and run again with --preset <name>:\n');
  for (const [k, v] of Object.entries(PRESETS)) console.log(`  ${k.padEnd(16)} ${v.description}`);
  process.exit(3);
}
if (presetName && !PRESETS[presetName]) { console.error(`Unknown preset "${presetName}". Run with --list.`); process.exit(2); }

// ---------- build tokens ----------
let tokens;
const gaps = [];
if (presetName) {
  const p = PRESETS[presetName];
  tokens = {
    source: `preset:${presetName}`,
    stack, kinetiq,
    fonts: p.fonts, typeScale: p.typeScale, lineHeight: p.lineHeight, tracking: p.tracking,
    spacing: p.spacing, radius: p.radius, colors: p.colors, motion: p.motion,
    density: p.density, containerMax: p.containerMax, ...(p.numbers ? { numbers: p.numbers } : {}),
    tokenFiles: [...tokenFiles],
    components,
  };
} else {
  const typeUsed = sortCount(count.text).map(([k]) => TW_TEXT[k]).filter(Boolean);
  const typeFromVars = Object.values(textVars).map(v => /rem$/.test(v) ? parseFloat(v) * 16 : parseFloat(v)).filter(n => n > 0);
  const typeScale = [...new Set([...typeFromVars, ...typeUsed])].sort((a, b) => a - b);
  const radiusUsed = sortCount(count.radius);
  const radius = Object.keys(radiusVars).length
    ? radiusVars
    : Object.fromEntries(radiusUsed.slice(0, 3).map(([k]) => [k || 'default', TW_RADIUS[k] ?? 4]));
  const durationsUsed = sortCount(count.duration).map(([k]) => Number(k));
  const motion = {
    durations: Object.keys(durationVars).length ? durationVars : durationsUsed.length ? Object.fromEntries(durationsUsed.slice(0, 3).sort((a, b) => a - b).map((d, i) => [['fast', 'base', 'slow'][i], d])) : null,
    easing: Object.keys(easeVars).length ? easeVars : null,
  };
  const fontList = [...fonts];
  tokens = {
    source: 'scanned',
    stack, kinetiq,
    fonts: fontList.length ? { detected: fontList } : null,
    typeScale: typeScale.length ? typeScale : null,
    spacing: null,
    spacingBase,
    radius: Object.keys(radius).length ? radius : null,
    colors: Object.keys(colorVars).length ? colorVars : null,
    motion,
    tokenFiles: [...tokenFiles],
    components,
  };
  if (!tokens.fonts) gaps.push('No fonts detected. Use the system stack or pick fonts once, then load them in the root layout.');
  else if (fontList.length > 2) gaps.push(`${fontList.length} font families detected (${fontList.join(', ')}). The standard allows 2 text families plus 1 code family. Choose which stay.`);
  if (!tokens.typeScale) gaps.push('No type scale detected. Define one before building screens.');
  else if (typeScale.length > 6) gaps.push(`Type scale has ${typeScale.length} sizes in use (${typeScale.join(', ')}px). Any single screen may use 6 at most.`);
  if (!tokens.colors) gaps.push('No color tokens found. Add CSS variables for bg, surface, border, text, textMuted, accent, onAccent, danger, success, warning.');
  if (!motion.durations) gaps.push('No motion durations defined. Use fast 120ms, base 180ms, slow 260ms until the project sets its own.');
  if (!motion.easing) gaps.push('No easing tokens. Use cubic-bezier(0.22, 1, 0.36, 1) for enter and cubic-bezier(0.65, 0, 0.35, 1) for move.');
  if (count.arbitrary > 0) gaps.push(`${count.arbitrary} arbitrary Tailwind values found in markup. Replace them with scale values where they encode spacing, size, type, radius or color.`);
}
if (!kinetiq) gaps.push('Kinetiq registry not configured. Before installing motion components run: npx shadcn@latest registry add @kinetiq=https://www.kinetiqui.com/r/{name}.json');

// ---------- write design.md ----------
const lines = [];
lines.push('# Design profile');
lines.push('');
lines.push(`Generated by Verified UI on ${new Date().toISOString().slice(0, 10)} from ${tokens.source === 'scanned' ? 'a scan of this codebase' : `the \`${presetName}\` preset`}. Every Verified UI skill reads this file before writing UI, and the verify engine checks rendered pages against it.`);
lines.push('');
lines.push('Edit the JSON below to change the system. Keep it valid JSON.');
lines.push('');
lines.push('```json tokens');
lines.push(JSON.stringify(tokens, null, 2));
lines.push('```');
lines.push('');
lines.push('## Rules for every screen');
lines.push('');
lines.push('1. Use only the colors, radii, type sizes and durations above. No new literals in components.');
lines.push(`2. Spacing: ${tokens.spacing ? `only these values: ${tokens.spacing.join(', ')}px.` : 'stay on the 4 px grid (2 px allowed for hairline adjustments).'}`);
lines.push('3. At most 6 font sizes on one screen, 2 text families, 1 code family.');
lines.push('4. Body text: line height 1.4 to 1.6, line length 45 to 75 characters.');
lines.push('5. Animate transform and opacity. Never width, height, top, left, margin or padding.');
lines.push('6. Every interactive element is at least 44 × 44 px on touch screens.');
lines.push('7. Respect prefers-reduced-motion: no loops, no movement over 200 ms.');
if (tokens.numbers) lines.push(`8. Numbers in tables and stats use \`${tokens.numbers}\`.`);
lines.push('');
if (tokens.source === 'scanned') {
  lines.push('## What the scan found');
  lines.push('');
  lines.push(`- Stack: ${stack.framework}${stack.tailwind ? `, Tailwind v${stack.tailwind}` : ''}${stack.shadcn ? ', shadcn/ui' : ''}${stack.radix ? ', Radix' : ''}${stack.motion ? `, ${stack.motion}` : ''}${stack.icons ? `, ${stack.icons}` : ''}`);
  lines.push(`- Token files: ${tokens.tokenFiles.length ? tokens.tokenFiles.join(', ') : 'none'}`);
  lines.push(`- Text sizes in use: ${sortCount(count.text).map(([k, n]) => `text-${k} ×${n}`).join(', ') || 'none'}`);
  lines.push(`- Radius in use: ${sortCount(count.radius).map(([k, n]) => `rounded${k ? '-' + k : ''} ×${n}`).join(', ') || 'none'}`);
  lines.push(`- Spacing steps in use: ${sortCount(count.space).slice(0, 12).map(([k, n]) => `${k} ×${n}`).join(', ') || 'none'}`);
  lines.push(`- Durations in use: ${sortCount(count.duration).map(([k, n]) => `${k}ms ×${n}`).join(', ') || 'none'}`);
  lines.push(`- UI components: ${components.length ? components.map(c => path.basename(c).replace(/\.\w+$/, '')).join(', ') : 'none found'}`);
  lines.push('');
}
if (gaps.length) {
  lines.push('## Gaps to close');
  lines.push('');
  gaps.forEach(g => lines.push(`- ${g}`));
  lines.push('');
}
// House rules are the user's own decisions (written by /ui-learn): a regenerate never drops them
if (fs.existsSync(OUT)) {
  const prev = fs.readFileSync(OUT, 'utf8');
  const m = prev.match(/^## House rules[ \t]*\n[\s\S]*?(?=^## |(?![\s\S]))/m);
  if (m && !lines.some(l => /^## House rules/.test(l))) lines.push('', m[0].trimEnd());
}
fs.writeFileSync(OUT, lines.join('\n'));
console.log(lines.join('\n'));
console.log(`\nWrote ${path.relative(process.cwd(), OUT)}`);
