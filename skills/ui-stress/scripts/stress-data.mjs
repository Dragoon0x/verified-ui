#!/usr/bin/env node
// Verified UI · stress data generator
// Builds a JSON fixture of worst-case rows for the fields you name, so a screen can be
// rendered with real-world extremes instead of tidy sample data.
//
// Usage:
//   node stress-data.mjs --fields name:person,email:email,amount:money,due:date,status:status --rows 200
//   node stress-data.mjs --fields title:text,count:number,avatar:image --rows 50 --out fixtures/stress.json
//   node stress-data.mjs --list                      (print the field kinds and their values)
// Options:
//   --fields <list>   key:kind pairs. Kinds: person, email, url, id, text, label, number, money, percent,
//                     date, status, image, tags, html
//   --rows <n>        Number of rows (default 100). The first rows cycle through every worst case;
//                     the rest are ordinary values so pagination and virtualization get tested too
//   --currency <c>    Currency for money values without one (default USD)
//   --seed <n>        Seed for the ordinary rows (default 1), so fixtures are stable between runs
//   --out <file>      Write to a file instead of stdout
// Exit codes: 0 written, 2 bad arguments.

import fs from 'node:fs';
import path from 'node:path';

const args = {};
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (!a.startsWith('--')) continue;
  const next = argv[i + 1];
  if (next === undefined || next.startsWith('--')) args[a.slice(2)] = true;
  else { args[a.slice(2)] = next; i++; }
}

const WORST = {
  person: ['Wolfeschlegelsteinhausenbergerdorff', 'Ana', '李', 'Nguyễn Thị Minh Khai', 'María José Carreño Quiñones',
    "O'Brien-Smythe", 'Dr. Jean-Baptiste Emmanuel Zorg III', '👩🏽‍💻 Priya', '', 'محمد عبد الرحمن'],
  email: ['firstname.middlename.lastname+invoices@subdomain.company-name.co.uk', 'a@b.co', 'ÉLODIE@exemple.fr', '', 'x@' + 'y'.repeat(60) + '.io'],
  url: ['https://example.com/' + 'segment/'.repeat(12) + '?utm_source=newsletter&utm_medium=email&utm_campaign=q4', 'https://a.co', ''],
  id: ['3f2b8c1e-9d4a-4c7b-a1e2-6f0d9b8c7a51', '000412', 'INV-2026-000000001042', 'x'],
  text: ['A', 'Rechnungsübermittlungsbestätigung', '請求書の送信確認が完了しました', 'فاتورة متأخرة السداد',
    'Supercalifragilisticexpialidocious'.repeat(4), 'Order #1042 للعميل', '  leading and trailing spaces  ',
    'Line one\nLine two\nLine three', 'A sentence with emoji 🎉 in the middle', ''],
  label: ['A', 'Überfällig seit 30 Tagen', 'Needs review by finance before the end of the quarter', '7'],
  number: [0, 1, -1, 999999999, 0.0001, null, 1234567.891],
  money: [0, 0.01, -1234.56, 1234567.89, null, { amount: 1234567, currency: 'JPY' }, { amount: 1234567.89, currency: 'EUR', locale: 'de-DE' }, { amount: 12345, currency: 'CHF', locale: 'de-CH' }],
  percent: [0, 0.5, 100, 340, -12.5, null],
  date: ['now', 'past-3y', 'future-1y', '2024-02-30', null, 'midnight-utc'],
  status: ['draft', 'sent', 'overdue', 'paid', 'void', 'unknown-status-from-a-newer-api'],
  image: [null, 'https://example.invalid/404.png', 'wide:4000x300', 'tall:300x4000', 'transparent-logo'],
  tags: [[], ['one'], ['Rechnungsübermittlung', 'finance', 'q4', 'urgent', 'needs-review', 'eu', 'vat'], Array.from({ length: 23 }, (_, i) => `tag-${i + 1}`)],
  html: ['<script>alert(1)</script>', '<b>bold</b>', '<img src=x onerror=alert(1)>', '**markdown**', 'Plain text'],
};

if (args.list) {
  for (const [k, v] of Object.entries(WORST)) console.log(`${k.padEnd(8)} ${v.map((x) => JSON.stringify(x)).join('  ')}`);
  process.exit(0);
}

if (typeof args.fields !== 'string') {
  console.error('Pass --fields key:kind,… (run with --list to see the kinds).');
  process.exit(2);
}
const fields = args.fields.split(',').map((p) => p.trim()).filter(Boolean).map((p) => {
  const [key, kind = 'text'] = p.split(':');
  if (!WORST[kind]) { console.error(`Unknown kind "${kind}" for ${key}. Kinds: ${Object.keys(WORST).join(', ')}`); process.exit(2); }
  return { key, kind };
});
const ROWS = Math.max(1, Number(args.rows || 100));
const CURRENCY = String(args.currency || 'USD');
let seed = Number(args.seed || 1) >>> 0 || 1;
const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);

const now = new Date();
const iso = (d) => d.toISOString();
function dateValue(v) {
  if (v === 'now') return iso(now);
  if (v === 'past-3y') return iso(new Date(now.getTime() - 3 * 365 * 864e5));
  if (v === 'future-1y') return iso(new Date(now.getTime() + 365 * 864e5));
  if (v === 'midnight-utc') { const d = new Date(now); d.setUTCHours(23, 59, 30, 0); return iso(d); }
  return v;                                                  // invalid strings and null pass through on purpose
}
function moneyValue(v) {
  if (v === null) return null;
  if (typeof v === 'object') return { amount: v.amount, currency: v.currency, ...(v.locale ? { locale: v.locale } : {}) };
  return { amount: v, currency: CURRENCY };
}
function worst(kind, i) {
  const list = WORST[kind];
  const v = list[i % list.length];
  if (kind === 'date') return dateValue(v);
  if (kind === 'money') return moneyValue(v);
  return v;
}
function ordinary(kind, i) {
  const n = i + 1;
  switch (kind) {
    case 'person': return ['Avery Chen', 'Jordan Patel', 'Sam Okafor', 'Riley Novak', 'Kai Moreno'][i % 5];
    case 'email': return `user${n}@example.com`;
    case 'url': return `https://example.com/items/${n}`;
    case 'id': return `INV-${String(1000 + n)}`;
    case 'text': return `Item ${n}`;
    case 'label': return ['Active', 'Pending', 'Archived'][i % 3];
    case 'number': return Math.round(rand() * 1000);
    case 'money': return { amount: Math.round(rand() * 500000) / 100, currency: CURRENCY };
    case 'percent': return Math.round(rand() * 1000) / 10;
    case 'date': return iso(new Date(now.getTime() - Math.round(rand() * 90) * 864e5));
    case 'status': return ['draft', 'sent', 'paid'][i % 3];
    case 'image': return `https://picsum.photos/seed/${n}/96/96`;
    case 'tags': return ['finance', 'q4'].slice(0, 1 + (i % 2));
    case 'html': return `Note ${n}`;
    default: return null;
  }
}

const span = Math.max(...fields.map((f) => WORST[f.kind].length));
const rows = Array.from({ length: ROWS }, (_, i) => {
  const row = { _row: i + 1, _case: i < span ? 'worst' : 'ordinary' };
  for (const f of fields) row[f.key] = i < span ? worst(f.kind, i) : ordinary(f.kind, i);
  return row;
});

const json = JSON.stringify(rows, null, 2);
if (typeof args.out === 'string') {
  fs.mkdirSync(path.dirname(path.resolve(args.out)), { recursive: true });
  fs.writeFileSync(args.out, json + '\n');
  console.error(`Wrote ${rows.length} rows (${Math.min(span, rows.length)} worst-case) to ${args.out}`);
} else process.stdout.write(json + '\n');
