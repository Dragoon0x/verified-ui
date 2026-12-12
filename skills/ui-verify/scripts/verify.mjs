#!/usr/bin/env node
// Verified UI · verify engine v1.1
// Renders routes in a real browser, screenshots them at 375 / 768 / 1440 px,
// runs the Verified UI standard (17 measured checks), and writes a scorecard
// with the fixes ranked by impact.
//
// Usage:
//   node verify.mjs --url http://localhost:3000 --routes /,/pricing
//   node verify.mjs --url http://localhost:3000 --routes auto
//   node verify.mjs --file ./index.html
// Options:
//   --url <base>          Base URL of a running app (default http://localhost:3000)
//   --file <path>         Verify a static HTML file instead of a URL
//   --routes <list|auto>  Comma-separated routes, or "auto" to discover file-based routes (default /)
//   --src <dir>           Source directory for the static scan (default .)
//   --no-src              Skip the source scan
//   --design <path>       design.md path (default ./design.md)
//   --out <dir>           Output directory (default .verified-ui)
//   --pass <n>            Fix-loop pass number, used in the report (default 1)
//   --color-scheme <v>    light or dark: emulates prefers-color-scheme (default light)
//   --html-attr <k=v>     Attribute set on <html> before load, e.g. class=dark or data-theme=dark
//   --wait <ms>           Extra settle time after load (default 400)
//   --max-tabs <n>        Tab presses for the focus check per route (default 25)
// Exit codes: 0 all automated checks pass, 1 at least one fails, 2 setup problem.

import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// ---------- args ----------
const argv = process.argv.slice(2);
const args = {};
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (!a.startsWith('--')) continue;
  const key = a.slice(2);
  const next = argv[i + 1];
  if (next === undefined || next.startsWith('--')) args[key] = true;
  else { args[key] = next; i++; }
}
const BASE = args.url || 'http://localhost:3000';
const FILE = args.file ? path.resolve(args.file) : null;
const SRC = path.resolve(args.src && args.src !== true ? args.src : '.');
const DESIGN = path.resolve(args.design || 'design.md');
const OUT = path.resolve(args.out || '.verified-ui');
const PASS = Number(args.pass || 1);
const WAIT = Number(args.wait || 400);
const SKIP_SRC = Boolean(args['no-src']);
const SCHEME = args['color-scheme'] === 'dark' ? 'dark' : 'light';
const HTML_ATTR = typeof args['html-attr'] === 'string' && args['html-attr'].includes('=') ? args['html-attr'].split('=') : null;
const MAX_TABS = Number(args['max-tabs'] || 25);
const WIDTHS = [375, 768, 1440];

// ---------- route discovery ----------
function discoverRoutes(root) {
  const found = new Set(); const skipped = [];
  const walk = (dir, fn) => { let es = []; try { es = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; } for (const e of es) { if (e.name === 'node_modules' || e.name.startsWith('.')) continue; const p = path.join(dir, e.name); e.isDirectory() ? walk(p, fn) : fn(p); } };
  const add = (segs) => {
    const clean = segs.filter(s => !/^\(.*\)$/.test(s) && !s.startsWith('@') && s !== 'index');
    if (clean.some(s => /^\[.*\]$/.test(s) || s.startsWith('_') || s === 'api')) { skipped.push('/' + clean.join('/')); return; }
    found.add('/' + clean.join('/'));
  };
  for (const base of ['app', 'src/app']) {
    const b = path.join(root, base);
    walk(b, f => { if (/(^|[\\/])page\.(tsx|jsx|ts|js|mdx)$/.test(f)) add(path.relative(b, path.dirname(f)).split(path.sep).filter(Boolean)); });
  }
  for (const base of ['pages', 'src/pages']) {
    const b = path.join(root, base);
    walk(b, f => { const m = f.match(/\.(tsx|jsx|ts|js|mdx|md|astro)$/); if (!m) return; const rel = path.relative(b, f).replace(/\.[^.]+$/, '').split(path.sep); if (/^_/.test(rel[rel.length - 1])) return; add(rel); });
  }
  walk(path.join(root, 'src/routes'), f => { if (/\+page\.svelte$/.test(f)) add(path.relative(path.join(root, 'src/routes'), path.dirname(f)).split(path.sep).filter(Boolean)); });
  return { routes: [...found].sort((a, b) => a.length - b.length || a.localeCompare(b)).slice(0, 25), skipped };
}
let ROUTES = String(args.routes || '/').split(',').map(s => s.trim()).filter(Boolean);
let DISCOVERY = null;
if (ROUTES.length === 1 && ROUTES[0] === 'auto') {
  DISCOVERY = discoverRoutes(SRC);
  ROUTES = DISCOVERY.routes.length ? DISCOVERY.routes : ['/'];
  console.log(`Discovered ${ROUTES.length} route(s): ${ROUTES.join(', ')}`);
  if (DISCOVERY.skipped.length) console.log(`Skipped dynamic or private routes (pass them explicitly with real values): ${DISCOVERY.skipped.slice(0, 10).join(', ')}`);
}

// ---------- deps (resolved from the project first, then from here) ----------
function load(name) {
  for (const b of [path.join(process.cwd(), 'package.json'), import.meta.url]) { try { return createRequire(b)(name); } catch {} }
  return null;
}
const pw = load('playwright');
const axeSrcPath = (() => { for (const b of [path.join(process.cwd(), 'package.json'), import.meta.url]) { try { return createRequire(b).resolve('axe-core/axe.min.js'); } catch {} } return null; })();
if (!pw || !axeSrcPath) {
  console.error('\nVerified UI needs two dev dependencies in this project:\n');
  console.error('  npm i -D playwright axe-core && npx playwright install chromium\n');
  process.exit(2);
}
const AXE = fs.readFileSync(axeSrcPath, 'utf8');

// ---------- design tokens ----------
function readTokens() {
  if (!fs.existsSync(DESIGN)) return null;
  const m = fs.readFileSync(DESIGN, 'utf8').match(/```json\s+tokens\s*\n([\s\S]*?)```/);
  if (!m) return null;
  try { return JSON.parse(m[1]); } catch { console.error('design.md tokens block is not valid JSON; using defaults.'); return null; }
}
const TOKENS = readTokens();
const SPACING = TOKENS?.spacing?.length ? TOKENS.spacing.map(Number) : null;

// ---------- the standard ----------
const STD = {
  clsMax: 0.1, tapMin: 44, maxFamilies: 2, maxMonoFamilies: 1, maxSizes: 6,
  lineHeight: [1.4, 1.6], lineHeightTol: 0.02,
  lineLength: [40, 80], lineLengthMinWidth: 400,
  durationMs: [100, 400],
  layoutProps: ['width', 'height', 'top', 'left', 'right', 'bottom', 'margin', 'marginTop', 'marginBottom', 'marginLeft', 'marginRight', 'padding', 'paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight', 'inset', 'maxHeight', 'maxWidth', 'minHeight', 'minWidth', 'fontSize', 'borderWidth'],
};
const FILLER = [
  'unlock (the|your) (power|potential)', 'supercharge', 'revolutioni[sz]e', 'seamless(ly)?', 'cutting[- ]edge', 'elevate your',
  'game[- ]?changer', 'next[- ]generation', 'to the next level', "in today's (fast[- ]paced|digital)", 'harness the power',
  'effortless(ly)?', 'all[- ]in[- ]one (platform|solution)', 'leverag(e|ing) (the|our)', 'empower(s|ing)? (you|your|teams)',
  'transform (the way|your)', 'robust', 'state[- ]of[- ]the[- ]art', 'world[- ]class', 'best[- ]in[- ]class', 'unleash',
];

// ---------- in-page collector ----------
function collect(opts) {
  const out = { tap: [], type: { families: {}, mono: {}, sizes: {} }, lh: [], ll: [], spacing: [], motion: [], tells: [], warns: [] };
  const vw = window.innerWidth;
  const visible = el => {
    if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    const s = getComputedStyle(el);
    return !(s.visibility === 'hidden' || s.display === 'none' || Number(s.opacity) === 0);
  };
  const sel = el => {
    const parts = []; let e = el;
    for (let d = 0; e && e.nodeType === 1 && d < 4; d++) {
      let p = e.tagName.toLowerCase();
      if (e.id) { parts.unshift(p + '#' + e.id); break; }
      const cls = [...e.classList].slice(0, 2).join('.'); if (cls) p += '.' + cls;
      const sib = e.parentElement ? [...e.parentElement.children].filter(c => c.tagName === e.tagName) : [];
      if (sib.length > 1) p += `:nth-of-type(${sib.indexOf(e) + 1})`;
      parts.unshift(p); e = e.parentElement;
    }
    return parts.join(' > ');
  };
  const ownText = el => [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();
  const inCode = el => !!el.closest('code, pre, kbd, samp');
  const all = [...document.body.querySelectorAll('*')].slice(0, 6000);

  if (opts.tap) {
    for (const el of document.querySelectorAll('a[href], button, input:not([type=hidden]), select, textarea, [role=button], [role=tab], [role=menuitem], [role=checkbox], [role=switch]')) {
      if (!visible(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.right < 0 || r.left > vw) continue;
      if (el.tagName === 'A') {
        const p = el.parentElement;
        if (p && /^(P|LI|SPAN|TD|DD|BLOCKQUOTE|FIGCAPTION|LABEL|SMALL)$/.test(p.tagName) && (p.textContent || '').trim().length > (el.textContent || '').trim().length + 10) continue;
      }
      if (el.tagName === 'INPUT' && /checkbox|radio/.test(el.type)) {
        const lab = el.closest('label') || (el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`));
        if (lab) { const lr = lab.getBoundingClientRect(); if (lr.height >= opts.tapMin && lr.width >= opts.tapMin) continue; }
      }
      if (r.width < opts.tapMin || r.height < opts.tapMin) out.tap.push({ sel: sel(el), w: Math.round(r.width), h: Math.round(r.height) });
    }
  }

  for (const el of all) {
    if (!visible(el)) continue;
    const s = getComputedStyle(el);
    const t = ownText(el);
    const code = inCode(el);

    if (t && !el.closest('svg')) {
      const fam = s.fontFamily.split(',')[0].replace(/["']/g, '').trim().toLowerCase();
      const size = Math.round(parseFloat(s.fontSize) * 2) / 2;
      if (code) out.type.mono[fam] = (out.type.mono[fam] || 0) + 1;
      else { out.type.families[fam] = (out.type.families[fam] || 0) + 1; out.type.sizes[size] = (out.type.sizes[size] || 0) + 1; }
    }
    if (/^(P|LI|DD|BLOCKQUOTE)$/.test(el.tagName) && !code && !el.querySelector('p, div, h1, h2, h3, h4, h5, h6, ul, ol, dl, table, pre, section, article')) {
      const txt = (el.textContent || '').trim();
      const fs_ = parseFloat(s.fontSize);
      if (txt.length >= 80 && fs_ <= 20) {
        const lhPx = s.lineHeight === 'normal' ? fs_ * 1.2 : parseFloat(s.lineHeight);
        const ratio = lhPx / fs_;
        if (ratio < opts.lineHeight[0] - opts.lineHeightTol || ratio > opts.lineHeight[1] + opts.lineHeightTol) out.lh.push({ sel: sel(el), ratio: Math.round(ratio * 100) / 100 });
        if (opts.lineLength) {
          const r = el.getBoundingClientRect();
          const lines = Math.round(r.height / lhPx);
          if (lines >= 2) {
            const cpl = Math.round(txt.length / lines);
            if (cpl > opts.lineLength[1] || (cpl < opts.lineLength[0] && r.width >= opts.lineLengthMinWidth)) out.ll.push({ sel: sel(el), cpl });
          }
        }
      }
    }

    for (const p of ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'rowGap', 'columnGap', 'marginTop', 'marginBottom']) {
      const v = s[p];
      if (!v || v === 'normal' || v === 'auto' || v.endsWith('%')) continue;
      const n = parseFloat(v);
      if (!(n > 0)) continue;
      const ok = opts.spacing ? opts.spacing.some(x => Math.abs(x - n) <= 0.5) : (n <= 2 || Math.abs(n / 4 - Math.round(n / 4)) * 4 <= 0.5);
      if (!ok) out.spacing.push({ sel: sel(el), prop: p, px: Math.round(n * 100) / 100 });
    }

    if (s.transitionDuration && s.transitionDuration !== '0s') {
      const durs = s.transitionDuration.split(',').map(x => parseFloat(x) * (x.includes('ms') ? 1 : 1000));
      s.transitionProperty.split(',').map(x => x.trim()).forEach((p, i) => {
        const d = durs[i % durs.length];
        if (!(d > 0)) return;
        if (p === 'all') out.motion.push({ sel: sel(el), issue: 'transition: all (animates layout by accident)', value: p });
        const camel = p.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
        if (opts.layoutProps.includes(camel)) out.motion.push({ sel: sel(el), issue: 'layout property transitioned', value: p });
        if (d < opts.durationMs[0] || d > opts.durationMs[1]) out.motion.push({ sel: sel(el), issue: 'duration out of range', value: `${p} ${Math.round(d)}ms` });
      });
    }

    const bg = s.backgroundImage || '';
    if (bg.includes('gradient')) {
      const hsl = [...bg.matchAll(/rgba?\(([^)]+)\)/g)].map(m => m[1].split(/[ ,/]+/).filter(Boolean).map(Number)).map(([r, g, b]) => {
        r /= 255; g /= 255; b /= 255;
        const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2;
        const sat = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
        let h = 0; if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
        return { h: (h * 60 + 360) % 360, s: sat };
      });
      const cool = hsl.filter(c => c.s >= 0.35 && c.h >= 220 && c.h <= 300);
      if (cool.length >= 2 && cool.some(c => c.h >= 255)) out.tells.push({ sel: sel(el), tell: 'violet-blue gradient' });
      if ((s.webkitBackgroundClip || s.backgroundClip) === 'text') out.tells.push({ sel: sel(el), tell: 'gradient text' });
    }
    if (s.backdropFilter && s.backdropFilter.includes('blur')) out.warns.push({ sel: sel(el), warn: 'backdrop blur' });
    if (!code && t) {
      if (/^(BUTTON|A|H1|H2|H3|H4|LI|DT|SPAN|DIV)$/.test(el.tagName) && /^\p{Extended_Pictographic}/u.test(t) && !/^[©®™]/.test(t)) out.tells.push({ sel: sel(el), tell: 'emoji used as icon', text: t.slice(0, 40) });
      if (/^(H1|H2|H3|BUTTON|A|P|SPAN)$/.test(el.tagName)) {
        if (opts.filler.some(rx => new RegExp(rx, 'i').test(t))) out.tells.push({ sel: sel(el), tell: 'filler copy', text: t.slice(0, 60) });
        if (/lorem ipsum|john doe|jane doe|acme (inc|corp)|example\.com|\bfoo ?bar\b/i.test(t)) out.tells.push({ sel: sel(el), tell: 'placeholder content', text: t.slice(0, 60) });
      }
    }
    if (el.tagName === 'P' && s.textAlign === 'center' && (el.textContent || '').trim().length > 160) out.tells.push({ sel: sel(el), tell: 'long centered paragraph' });
    if (el.tagName === 'A' && s.color === 'rgb(0, 0, 238)') out.tells.push({ sel: sel(el), tell: 'unstyled default link color' });

    if ((s.display === 'grid' || s.display === 'flex') && el.children.length >= 3 && el.children.length <= 6) {
      const kids = [...el.children].filter(visible);
      if (kids.length >= 3) {
        const r0 = kids[0].getBoundingClientRect();
        const same = kids.every(k => { const r = k.getBoundingClientRect(); return Math.abs(r.width - r0.width) < 2 && Math.abs(r.height - r0.height) < 2; });
        const iconCards = kids.every(k => k.querySelector('svg, img') && k.querySelector('h2, h3, h4, strong'));
        if (same && iconCards && r0.width < vw * 0.5) out.warns.push({ sel: sel(el), warn: `identical icon-card grid (${kids.length} cards)` });
      }
    }
  }

  for (const a of document.getAnimations()) {
    try {
      const keys = new Set(a.effect.getKeyframes().flatMap(k => Object.keys(k)));
      const bad = [...keys].filter(k => opts.layoutProps.includes(k));
      const target = a.effect.target ? sel(a.effect.target) : '(animation)';
      if (bad.length) out.motion.push({ sel: target, issue: 'layout property animated', value: bad.join(', ') });
      const tm = a.effect.getTiming(); const dur = tm.duration;
      if (typeof dur === 'number' && dur > 0 && tm.iterations !== Infinity && !(a instanceof CSSTransition) && (dur < opts.durationMs[0] || dur > opts.durationMs[1])) out.motion.push({ sel: target, issue: 'animation duration out of range', value: `${Math.round(dur)}ms` });
    } catch {}
  }
  return out;
}

// ---------- focus visibility (runs per Tab press) ----------
function focusBaseline() {
  const sig = el => { const s = getComputedStyle(el); return [s.outlineStyle, s.outlineWidth, s.outlineColor, s.boxShadow, s.borderColor, s.backgroundColor, s.textDecorationLine, s.color].join('|'); };
  window.__vuiSig = sig;
  window.__vuiBase = new Map([...document.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex]')].map(el => [el, sig(el)]));
}
function focusProbe() {
  const el = document.activeElement;
  if (!el || el === document.body || el === document.documentElement) return { none: true };
  const s = getComputedStyle(el);
  const outline = s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 1 && !/rgba\(\d+, \d+, \d+, 0\)|transparent/.test(s.outlineColor);
  const base = window.__vuiBase.get(el);
  const changed = base !== undefined && base !== window.__vuiSig(el);
  const r = el.getBoundingClientRect();
  let name = el.tagName.toLowerCase(); if (el.id) name += '#' + el.id; else if (el.classList.length) name += '.' + [...el.classList].slice(0, 2).join('.');
  const label = (el.getAttribute('aria-label') || el.textContent || el.getAttribute('placeholder') || '').trim().replace(/\s+/g, ' ').slice(0, 40);
  return { id: name + (label ? ` "${label}"` : ''), visible: outline || changed, onscreen: r.width > 0 && r.height > 0 };
}

// ---------- static source scan ----------
const SKIP_DIRS = new Set(['node_modules', '.git', '.next', 'dist', 'build', 'out', 'coverage', '.verified-ui', '.agents', '.claude', '.turbo', '.vercel', '.svelte-kit', '.cache', 'public']);
const EXTS = new Set(['.tsx', '.jsx', '.ts', '.js', '.mjs', '.css', '.scss', '.vue', '.svelte', '.astro', '.html']);
function walk(dir, acc = []) {
  let entries = [];
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return acc; }
  for (const e of entries) {
    if (e.name.startsWith('.') || SKIP_DIRS.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, acc);
    else if (EXTS.has(path.extname(e.name)) && acc.length < 3000) acc.push(p);
  }
  return acc;
}
function scanSource() {
  const tokenFiles = new Set((TOKENS?.tokenFiles || []).map(f => path.resolve(SRC, f)));
  const isTokenFile = f => tokenFiles.has(f) || /(^|[\\/])(tailwind\.config|tokens?|theme)\.[a-z]+$/i.test(f);
  const hex = '#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})(?![0-9a-zA-Z_-])';
  const cssColor = new RegExp(`${hex}|\\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\\(\\s*[\\d.]`);
  // in scripts and markup only flag colors in a color position, never "Invoice #1042" in text
  const jsColor = new RegExp(`["'\`]\\s*${hex}\\s*["'\`]|(?:color|background|border|fill|stroke|shadow|outline|stop-?color)[\\w-]*\\s*[:=]\\s*["'\`{]?\\s*(?:${hex}|(?:rgba?|hsla?|oklch)\\(\\s*[\\d.])|["'\`]\\s*(?:rgba?|hsla?|oklch)\\(\\s*[\\d.]`, 'i');
  const arbColor = /\b(bg|text|border|fill|stroke|from|via|to|ring|outline|shadow|decoration)-\[(#[0-9a-fA-F]{3,8}|(rgb|hsl|oklch)a?\([^\]]*\))\]/;
  const arbSpace = /\b-?(p|px|py|pt|pr|pb|pl|m|mx|my|mt|mr|mb|ml|gap|gap-x|gap-y|space-x|space-y|top|left|right|bottom|inset|w|h)-\[\d+(\.\d+)?px\]/;
  const arbType = /\b(text|leading|tracking)-\[\d+(\.\d+)?(px|rem|em)\]|\brounded(-[a-z]+)?-\[\d+(\.\d+)?px\]/;
  const findings = { color: [], arbitrary: [] };
  for (const f of walk(SRC)) {
    if (/[\\/]skills[\\/]ui-[\w-]+[\\/]/.test(f)) continue;
    const rel = path.relative(SRC, f);
    const isCss = /\.(css|scss)$/.test(f);
    const isHtml = /\.html$/.test(f);
    let inStyle = false;
    fs.readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
      const l = line.trim();
      if (isHtml) { if (/<style/i.test(l)) inStyle = true; if (/<\/style>/i.test(l)) { inStyle = false; return; } }
      if (!l || l.startsWith('//') || l.startsWith('*') || l.startsWith('/*')) return;
      if (!isTokenFile(f)) {
        // custom property definitions are tokens; check whatever else the line holds
        const rest = l.replace(/--[\w-]+\s*:[^;]*;?/g, '').replace(/\b(fill|stroke|stopColor|stop-color)=["']#[0-9a-fA-F]{3,8}["']/g, '');
        const rx = (isCss || inStyle) ? cssColor : jsColor;
        const m = rest.match(arbColor) || rest.match(rx);
        if (m && !/url\(|href=|src=|&#\d/.test(m[0])) findings.color.push({ at: `${rel}:${i + 1}`, hit: m[0].trim().slice(0, 40), code: l.slice(0, 90) });
      }
      const a = l.match(arbSpace) || l.match(arbType);
      if (a) findings.arbitrary.push({ at: `${rel}:${i + 1}`, hit: a[0], code: l.slice(0, 90) });
    });
  }
  return findings;
}

// ---------- fix hints (from references/standard.md) ----------
const HINT = {
  runtime: 'Fix the error first: a page that throws is not judged.',
  accessibility: 'Name icon-only controls, label every input, use native elements before ARIA.',
  'focus-visible': 'Add a :focus-visible outline of 2 px with 2 px offset in a color with 3:1 contrast. Never outline: none without a replacement.',
  contrast: 'Move text to a darker or lighter token; text-muted must still reach 4.5:1.',
  overflow: 'Remove fixed widths, add minmax(0, 1fr) and min-width: 0, wrap long strings, put tables in a scroll container.',
  tap: 'Raise padding to reach 44 px or extend the hit area with a pseudo-element.',
  cls: 'Reserve space: width and height on media, matching skeleton heights, size-adjusted font fallbacks.',
  'ai-tells': 'See blocklist.md: replace each tell with the listed alternative.',
  motion: 'Animate transform and opacity only, name exact properties, use design.md durations.',
  'reduced-motion': 'Wrap motion in prefers-reduced-motion: no-preference and stop loops under reduce.',
  'type-families': 'Remove the extra family; one family can do headings and body.',
  'type-sizes': 'Snap sizes to the type scale and merge levels; use weight for extra contrast.',
  'line-height': 'Set body line height to 1.4 to 1.6.',
  'line-length': 'Constrain text to max-width: 60ch; step to 55ch if still long.',
  spacing: 'Replace each listed value with the nearest scale step; reset browser heading margins.',
  'raw-color': 'Replace literals with tokens; add new colors to the token file first.',
  'arbitrary-values': 'Use scale classes; add a theme step if the design truly needs one.',
};
const PRIORITY = ['runtime', 'accessibility', 'focus-visible', 'contrast', 'overflow', 'tap', 'cls', 'ai-tells', 'motion', 'reduced-motion', 'type-families', 'type-sizes', 'line-height', 'line-length', 'spacing', 'raw-color', 'arbitrary-values'];

// ---------- run ----------
const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const RUN = path.join(OUT, 'runs', `${stamp}-pass${PASS}${SCHEME === 'dark' ? '-dark' : ''}`);
fs.mkdirSync(RUN, { recursive: true });

async function launch() {
  const { chromium } = pw;
  try { return await chromium.launch(); }
  catch (e) {
    try { return await chromium.launch({ channel: 'chrome' }); }
    catch { console.error('Could not start a browser. Run: npx playwright install chromium'); throw e; }
  }
}
const routeUrl = r => FILE ? pathToFileURL(FILE).href : new URL(r, BASE).href;
const routes = FILE ? ['/'] : ROUTES;
const slug = r => (r === '/' ? 'home' : r.replace(/^\/|\/$/g, '').replace(/^#/, '').replace(/[^\w-]+/g, '-').replace(/^-+|-+$/g, '') || 'home');
const CLS_INIT = `window.__vuiCLS = 0; try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__vuiCLS += e.value; }).observe({ type: 'layout-shift', buffered: true }); } catch {}`;
const ATTR_INIT = HTML_ATTR ? `(() => { const [k, v] = ${JSON.stringify(HTML_ATTR)}; const apply = () => { const h = document.documentElement; if (k === 'class') h.classList.add(...v.split(' ')); else h.setAttribute(k, v); }; apply(); document.addEventListener('DOMContentLoaded', apply); })();` : '';
const ctxOpts = (extra) => ({ colorScheme: SCHEME, deviceScaleFactor: 1, ...extra });

async function settle(page) {
  try { await page.waitForLoadState('networkidle', { timeout: 15000 }); } catch {}
  await page.evaluate(async () => { try { await document.fonts.ready; } catch {} });
  await page.waitForTimeout(WAIT);
}
async function scrollThrough(page) {
  await page.evaluate(async () => {
    const h = document.documentElement.scrollHeight;
    for (let y = 0; y < h; y += Math.max(300, innerHeight * 0.8)) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); }
    scrollTo(0, 0); await new Promise(r => setTimeout(r, 200));
  });
}
async function prep(page) { await page.addInitScript(CLS_INIT); if (ATTR_INIT) await page.addInitScript(ATTR_INIT); }

const raw = { axe: [], cls: [], overflow: [], tap: [], families: {}, mono: {}, sizes: {}, lh: [], ll: [], spacing: [], motion: [], tells: [], warns: [], reduced: [], focus: [], screenshots: [], errors: [] };
const browser = await launch();
try {
  for (const r of routes) {
    const url = routeUrl(r);
    for (const w of WIDTHS) {
      const ctx = await browser.newContext(ctxOpts({ viewport: { width: w, height: w < 800 ? 812 : 900 } }));
      const page = await ctx.newPage();
      page.on('pageerror', e => raw.errors.push({ route: r, width: w, error: String(e.message).slice(0, 200) }));
      await prep(page);
      try {
        const resp = await page.goto(url, { waitUntil: 'load', timeout: 45000 });
        if (resp && resp.status() >= 400) raw.errors.push({ route: r, width: w, error: `HTTP ${resp.status()}` });
      } catch (e) { raw.errors.push({ route: r, width: w, error: `Could not load ${url}: ${e.message.split('\n')[0]}` }); await ctx.close(); continue; }
      await settle(page);
      await scrollThrough(page);

      const shot = path.join(RUN, `${slug(r)}-${w}.png`);
      await page.screenshot({ path: shot, fullPage: true });
      raw.screenshots.push(path.relative(process.cwd(), shot));

      if (w === 375 || w === 1440) {
        raw.cls.push({ route: r, width: w, value: Math.round((await page.evaluate(() => window.__vuiCLS || 0)) * 1000) / 1000 });
        await page.addScriptTag({ content: AXE });
        const axe = await page.evaluate(async () => {
          const res = await window.axe.run(document, { resultTypes: ['violations'] });
          return res.violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => ({ id: v.id, impact: v.impact, help: v.help, targets: v.nodes.slice(0, 5).map(n => n.target.join(' ')), count: v.nodes.length }));
        });
        axe.forEach(v => raw.axe.push({ route: r, width: w, ...v }));
      }

      const c = await page.evaluate(collect, {
        tap: w === 375, tapMin: STD.tapMin, lineHeight: STD.lineHeight, lineHeightTol: STD.lineHeightTol,
        lineLength: w === 1440 ? STD.lineLength : null, lineLengthMinWidth: STD.lineLengthMinWidth, spacing: SPACING,
        durationMs: STD.durationMs, layoutProps: STD.layoutProps, filler: FILLER,
      });
      const tag = x => ({ route: r, width: w, ...x });
      raw.tap.push(...c.tap.map(tag));
      for (const [k, v] of Object.entries(c.type.families)) raw.families[k] = (raw.families[k] || 0) + v;
      for (const [k, v] of Object.entries(c.type.mono)) raw.mono[k] = (raw.mono[k] || 0) + v;
      raw.sizes[`${slug(r)}@${w}`] = c.type.sizes;
      raw.lh.push(...c.lh.map(tag)); raw.ll.push(...c.ll.map(tag));
      raw.spacing.push(...c.spacing.map(tag)); raw.motion.push(...c.motion.map(tag));
      raw.tells.push(...c.tells.map(tag)); raw.warns.push(...c.warns.map(tag));

      if (w === 1440) {
        // keyboard focus: Tab through the page and require a visible indicator on every stop
        await page.evaluate(() => { scrollTo(0, 0); document.activeElement && document.activeElement.blur && document.activeElement.blur(); });
        await page.evaluate(focusBaseline);
        const seen = new Set();
        for (let i = 0; i < MAX_TABS; i++) {
          await page.keyboard.press('Tab');
          const f = await page.evaluate(focusProbe);
          if (f.none) { if (i === 0) continue; break; }
          if (seen.has(f.id)) break;
          seen.add(f.id);
          if (f.onscreen && !f.visible) raw.focus.push({ route: r, el: f.id });
        }
      }
      await ctx.close();
    }

    {
      const ctx = await browser.newContext(ctxOpts({ viewport: { width: 320, height: 720 } }));
      const page = await ctx.newPage(); await prep(page);
      try {
        await page.goto(url, { waitUntil: 'load', timeout: 45000 }); await settle(page);
        const o = await page.evaluate(() => {
          const de = document.documentElement; const over = de.scrollWidth > de.clientWidth + 1; const offenders = [];
          if (over) for (const el of document.body.querySelectorAll('*')) {
            const r = el.getBoundingClientRect();
            const clipped = (() => { for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) { const ox = getComputedStyle(a).overflowX; if (ox !== 'visible' && a.getBoundingClientRect().right <= de.clientWidth + 1) return true; } return false; })();
            if (!clipped && r.right > de.clientWidth + 1 && r.width > 0 && getComputedStyle(el).position !== 'fixed') {
              const parentOver = el.parentElement && el.parentElement.getBoundingClientRect().right > de.clientWidth + 1;
              if (!parentOver || el.parentElement === document.body) offenders.push(el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '') + ` (right edge ${Math.round(r.right)}px)`);
              if (offenders.length >= 8) break;
            }
          }
          return { over, scrollWidth: de.scrollWidth, offenders };
        });
        if (o.over) raw.overflow.push({ route: r, ...o });
      } catch {}
      await ctx.close();
    }

    {
      const ctx = await browser.newContext(ctxOpts({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }));
      const page = await ctx.newPage(); await prep(page);
      try {
        await page.goto(url, { waitUntil: 'load', timeout: 45000 }); await settle(page); await page.waitForTimeout(600);
        const still = await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').map(a => {
          const t = a.effect.getTiming(); const tg = a.effect.target;
          return { target: tg ? tg.tagName.toLowerCase() + (typeof tg.className === 'string' && tg.className.trim() ? '.' + tg.className.trim().split(/\s+/)[0] : '') : '(animation)', duration: t.duration, infinite: t.iterations === Infinity };
        }).filter(a => a.infinite || (typeof a.duration === 'number' && a.duration > 200)));
        still.forEach(a => raw.reduced.push({ route: r, ...a }));
      } catch {}
      await ctx.close();
    }
  }
} finally {
  await browser.close();
}

const SRC_SKIPPED = SKIP_SRC || (FILE && !args.src);
const src = SRC_SKIPPED ? { color: [], arbitrary: [] } : scanSource();

// ---------- scoring ----------
const top = (arr, n = 10) => arr.slice(0, n);
const uniq = (arr, key) => { const s = new Set(); return arr.filter(x => { const k = key(x); if (s.has(k)) return false; s.add(k); return true; }); };
const families = Object.keys(raw.families);
const monos = Object.keys(raw.mono);
const sizeViolations = Object.entries(raw.sizes).filter(([, m]) => Object.keys(m).length > STD.maxSizes).map(([k, m]) => ({ at: k, sizes: Object.keys(m).map(Number).sort((a, b) => a - b) }));
const spacingGrouped = Object.values(raw.spacing.reduce((acc, s) => { (acc[s.px] ||= { px: s.px, count: 0, examples: [] }).count++; if (acc[s.px].examples.length < 3) acc[s.px].examples.push(`${s.sel} (${s.prop})`); return acc; }, {})).sort((a, b) => b.count - a.count);
const nonContrast = raw.axe.filter(v => v.id !== 'color-contrast');

const checks = [
  { id: 'accessibility', area: 'Accessibility', rule: '0 serious or critical axe violations', pass: nonContrast.length === 0, findings: top(uniq(nonContrast, v => v.id + v.targets[0]).map(v => `${v.id} (${v.impact}): ${v.help} → ${v.targets.join(', ')}`)) },
  { id: 'focus-visible', area: 'Keyboard', rule: 'Every keyboard focus stop shows a visible indicator', pass: raw.focus.length === 0, findings: top(uniq(raw.focus, f => f.el).map(f => `${f.route}: ${f.el}`)) },
  { id: 'contrast', area: 'Contrast', rule: 'Body text ≥ 4.5:1, large text ≥ 3:1', pass: raw.axe.every(v => v.id !== 'color-contrast'), findings: top(uniq(raw.axe.filter(v => v.id === 'color-contrast'), v => v.targets[0]).flatMap(v => v.targets)) },
  { id: 'cls', area: 'Layout', rule: `Cumulative layout shift < ${STD.clsMax}`, pass: raw.cls.every(c => c.value < STD.clsMax), findings: raw.cls.filter(c => c.value >= STD.clsMax).map(c => `${c.route} @${c.width}px: ${c.value}`) },
  { id: 'overflow', area: 'Layout', rule: 'No horizontal overflow at 320 px', pass: raw.overflow.length === 0, findings: raw.overflow.flatMap(o => [`${o.route}: page is ${o.scrollWidth}px wide at 320px`, ...o.offenders]) },
  { id: 'tap', area: 'Touch', rule: `Tap targets ≥ ${STD.tapMin}×${STD.tapMin} px at 375 px`, pass: raw.tap.length === 0, findings: top(uniq(raw.tap, t => t.sel).map(t => `${t.route}: ${t.sel} is ${t.w}×${t.h}`)) },
  { id: 'type-families', area: 'Type', rule: `≤ ${STD.maxFamilies} text families, ≤ ${STD.maxMonoFamilies} code family`, pass: families.length <= STD.maxFamilies && monos.length <= STD.maxMonoFamilies, findings: (families.length > STD.maxFamilies || monos.length > STD.maxMonoFamilies) ? [`text: ${families.join(', ')}`, `code: ${monos.join(', ') || 'none'}`] : [] },
  { id: 'type-sizes', area: 'Type', rule: `≤ ${STD.maxSizes} font sizes per screen`, pass: sizeViolations.length === 0, findings: sizeViolations.map(v => `${v.at}: ${v.sizes.length} sizes (${v.sizes.join(', ')}px)`) },
  { id: 'line-height', area: 'Type', rule: 'Body line height 1.4 to 1.6', pass: raw.lh.length === 0, findings: top(uniq(raw.lh, x => x.sel).map(x => `${x.route}: ${x.sel} is ${x.ratio}`)) },
  { id: 'line-length', area: 'Type', rule: 'Body line length 45 to 75 characters at 1440 px (±5 tolerance)', pass: raw.ll.length === 0, findings: top(uniq(raw.ll, x => x.sel).map(x => `${x.route}: ${x.sel} runs ~${x.cpl} characters per line`)) },
  { id: 'spacing', area: 'Spacing', rule: SPACING ? `Padding, gaps and vertical margins on the design.md scale (${SPACING.join(', ')} px)` : 'Padding, gaps and vertical margins on the 4 px grid', pass: raw.spacing.length === 0, findings: top(spacingGrouped.map(g => `${g.px}px × ${g.count}: ${g.examples.join('; ')}`)) },
  { id: 'raw-color', area: 'Color', rule: 'No raw color literals outside token files', pass: src.color.length === 0, findings: top(src.color.map(f => `${f.at} \`${f.hit}\``), 12), skipped: SRC_SKIPPED },
  { id: 'arbitrary-values', area: 'Tokens', rule: 'No arbitrary Tailwind px values for spacing, size, type or radius', pass: src.arbitrary.length === 0, findings: top(src.arbitrary.map(f => `${f.at} \`${f.hit}\``), 12), skipped: SRC_SKIPPED },
  { id: 'motion', area: 'Motion', rule: 'Durations 100 to 400 ms, no layout properties animated, no transition: all', pass: raw.motion.length === 0, findings: top(uniq(raw.motion, m => m.sel + m.issue).map(m => `${m.route}: ${m.sel}: ${m.issue} (${m.value})`)) },
  { id: 'reduced-motion', area: 'Motion', rule: 'prefers-reduced-motion stops loops and long animations', pass: raw.reduced.length === 0, findings: top(uniq(raw.reduced, a => a.target).map(a => `${a.route}: ${a.target} ${a.infinite ? 'loops forever' : 'runs ' + Math.round(a.duration) + 'ms'}`)) },
  { id: 'ai-tells', area: 'AI tells', rule: '0 blocklist hits', pass: raw.tells.length === 0, findings: top(uniq(raw.tells, t => t.sel + t.tell).map(t => `${t.route}: ${t.tell} at ${t.sel}${t.text ? ` "${t.text}"` : ''}`), 15) },
  { id: 'runtime', area: 'Runtime', rule: 'Page loads with no errors', pass: raw.errors.length === 0, findings: top(uniq(raw.errors, e => e.error).map(e => `${e.route} @${e.width}px: ${e.error}`)) },
];

const scored = checks.filter(c => !c.skipped);
const automatedPass = scored.every(c => c.pass);
const failing = scored.filter(c => !c.pass).sort((a, b) => PRIORITY.indexOf(a.id) - PRIORITY.indexOf(b.id));
const report = {
  tool: 'verified-ui', version: '1.1.0', pass: PASS, createdAt: new Date().toISOString(),
  target: FILE ? path.relative(process.cwd(), FILE) : BASE, routes, widths: WIDTHS, colorScheme: SCHEME, htmlAttr: HTML_ATTR ? HTML_ATTR.join('=') : null,
  discovery: DISCOVERY,
  designProfile: TOKENS ? path.relative(process.cwd(), DESIGN) : null,
  automated: { pass: automatedPass, passed: scored.filter(c => c.pass).length, total: scored.length, skipped: checks.length - scored.length },
  fixOrder: failing.map(c => ({ id: c.id, findings: c.findings.length, hint: HINT[c.id] })),
  checks,
  warnings: top(uniq(raw.warns, w => w.sel + w.warn).map(w => `${w.route}: ${w.warn} at ${w.sel}`), 10),
  screenshots: raw.screenshots,
  judge: null,
  verdict: automatedPass ? 'NEEDS_JUDGE' : 'FAIL',
};

// ---------- write ----------
const md = [];
md.push(`# Verified UI scorecard · pass ${PASS}${SCHEME === 'dark' ? ' · dark' : ''}`);
md.push('');
md.push(`Target: \`${report.target}\` · Routes: ${routes.join(', ')} · Widths: ${WIDTHS.join(' / ')} px · Color scheme: ${SCHEME}${report.htmlAttr ? ` · html ${report.htmlAttr}` : ''}`);
md.push(`Design profile: ${report.designProfile ? '`' + report.designProfile + '`' : 'none (4 px grid defaults)'}`);
md.push('');
md.push(`**Automated: ${report.automated.passed}/${report.automated.total} passed**${report.automated.skipped ? ` (${report.automated.skipped} source checks skipped)` : ''} · Verdict: **${report.verdict}**`);
md.push('');
if (failing.length) {
  md.push('## Fix in this order');
  md.push('');
  failing.forEach((c, i) => md.push(`${i + 1}. **${c.area}: ${c.rule}** (${c.findings.length} finding${c.findings.length === 1 ? '' : 's'}). ${HINT[c.id]}`));
  md.push('');
}
md.push('| Area | Check | Result |');
md.push('|---|---|---|');
for (const c of checks) md.push(`| ${c.area} | ${c.rule} | ${c.skipped ? 'skipped' : c.pass ? 'PASS' : 'FAIL'} |`);
md.push('');
for (const c of failing) {
  md.push(`## FAIL · ${c.area}: ${c.rule}`);
  c.findings.forEach(f => md.push(`- ${f}`));
  md.push('');
}
if (report.warnings.length) { md.push('## Warnings for the visual judge'); report.warnings.forEach(w => md.push(`- ${w}`)); md.push(''); }
md.push('## Screenshots');
raw.screenshots.forEach(s => md.push(`- ${s}`));
md.push('');
md.push(automatedPass ? 'Next: open every screenshot and score it with `references/judge.md`, then run `judge.mjs`.' : `Next: fix in the order above, then re-run verify with \`--pass ${PASS + 1}\`.`);

fs.writeFileSync(path.join(RUN, 'report.json'), JSON.stringify(report, null, 2));
fs.writeFileSync(path.join(RUN, 'report.md'), md.join('\n'));
fs.writeFileSync(path.join(OUT, 'latest.json'), JSON.stringify({ ...report, run: path.relative(process.cwd(), RUN) }, null, 2));
fs.writeFileSync(path.join(OUT, 'latest.md'), md.join('\n'));
console.log(md.join('\n'));
console.log(`\nReport: ${path.relative(process.cwd(), path.join(RUN, 'report.md'))}`);
process.exit(automatedPass ? 0 : 1);
