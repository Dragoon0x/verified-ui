---
name: ui-stress
description: Stress test screens with extreme and real-world content such as long names, huge numbers, empty fields, many items, slow networks, RTL text and zoom, then fix what breaks. Use when the user asks to stress test, edge cases, break the UI, test with real data, long text handling, or says the UI breaks with real content.
---

# ui-stress

Designs are tested with perfect content. Users bring the rest: a 35-letter surname, a $1,234,567.89 invoice, a list of 1,000 rows, an empty profile, a German translation 40 percent longer than English, and a phone on a slow connection. Break the UI here before they do.

## Gather first

1. Read `design.md`. Missing → run /ui-profile.
2. **The screens in scope** and the data each one shows: fields, types, limits from the schema (max lengths, nullable fields).
3. **How data gets in:** a mock layer (MSW, fixtures, seed scripts, Storybook) you can point at stress values, or a `?stress=1` switch you add.

## 1. Build the stress set

Keep it as a fixture in the repo so it runs again later. Generate one from the field kinds:

```bash
node "$VUI/ui-stress/scripts/stress-data.mjs" --fields customer:person,email:email,amount:money,due:date,status:status --rows 1000 --out fixtures/stress.json
```

The first rows cycle through every worst case; the rest are ordinary values so pagination and virtualization get exercised too. `references/worst-case.md` lists every value, what it breaks and the fix that holds, plus a checklist per component.


| Field type | Stress values |
|---|---|
| Person name | `Wolfeschlegelsteinhausenbergerdorff`, `Ana`, `李`, `Nguyễn Thị Minh Khai`, empty |
| Email | `a@b.co`, `firstname.middlename.lastname+filters@subdomain.company-name.co.uk` |
| Title or label | 1 character; 140 characters with no spaces; a sentence with emoji 🎉 |
| Number | 0, 1, −1, 999,999,999, 0.0001, null |
| Money | $0.00, $1,234,567.89, other currencies (¥1,234,567, 1.234.567,89 €, CHF 12'345.00) |
| Date | Today, 3 years ago, next year, invalid |
| Lists | 0 items, 1 item, 7 items, 1,000 items |
| Images | Missing, broken URL, very tall, very wide, transparent PNG |
| Text direction | Arabic or Hebrew strings on a test route with `dir="rtl"` |
| User-generated HTML | `<script>alert(1)</script>`, `<b>bold</b>` (both must render as text) |

```ts
// fixtures/stress.ts
export const stressInvoices = [
  { id: 'INV-1', customer: 'Wolfeschlegelsteinhausenbergerdorff Holdings International', amount: 1234567.89, currency: 'USD', due: '2023-01-31', status: 'overdue' },
  { id: 'INV-2', customer: '', amount: 0, currency: 'EUR', due: null, status: 'draft' },
  { id: 'INV-3', customer: 'Nguyễn Thị Minh Khai', amount: 0.01, currency: 'JPY', due: '2030-12-31', status: 'paid' },
  ...Array.from({ length: 997 }, (_, i) => ({ id: `INV-${i + 4}`, customer: `Customer ${i + 4}`, amount: i * 13.37, currency: 'USD', due: '2024-06-01', status: 'sent' })),
];
```

## 2. Environments

For translated UI, `references/locales.md` covers text growth by length, a pseudo-localization function, plural categories per language, number and date formats per locale, right-to-left checks, scripts without spaces and font fallbacks.

| Dimension | Values |
|---|---|
| Width | 320, 375, 768, 1440 px, and 200 percent zoom at 1440 |
| Network | slow-4g and slow-3g throttling, then offline |
| Locale | German (long words), Japanese (no spaces), Arabic (RTL) |
| Role | A read-only viewer, and a user with no data yet |
| Theme | Light and dark |

`$VERIFY` and `$VUI` are set as in /ui-verify step 0.

```bash
$VERIFY --url http://localhost:3000 --routes "/invoices?stress=1" --throttle slow-3g
node "$VUI/ui-layout-shift/scripts/shift.mjs" --url http://localhost:3000 --routes "/invoices?stress=1" --network slow-3g
```

## 3. Run and record

For each screen, run /ui-verify on the stress route and look at every width yourself. Record each break:

| Screen | Value | Width | Symptom | Fix |
|---|---|---|---|---|
| Invoices | 56-character customer | 375 | Row overflows, page scrolls sideways | `min-width: 0` + ellipsis + title |

Symptoms: overflow, clipped, overlapping, wrapped badly, layout shift, crash, unescaped HTML, `undefined` or `NaN` on screen.

## 4. Fix patterns

| Symptom | Fix |
|---|---|
| A long word overflows | `overflow-wrap: anywhere` on user content; `min-width: 0` on flex and grid children |
| A single-line field clips | Ellipsis with the full value in `title` or a tooltip |
| Huge numbers break layout | Abbreviate (`$1.2M`) with the exact value on hover; tabular figures; reserved width |
| Empty values show `undefined` | Fallback text ("No name") in the muted style |
| Many items | Pagination or virtualization; "+12 more" on chip lists |
| Missing images | An initials avatar; a neutral placeholder at the media's aspect ratio |
| RTL broken | Logical properties (`margin-inline-start`, `inset-inline-end`, `text-align: start`); mirror directional icons |
| Unescaped HTML | Render as text; never `dangerouslySetInnerHTML` with user content |
| Dates show `Invalid Date` | Validate and show "No date" |
| Currency formatting | `Intl.NumberFormat(locale, { style: 'currency', currency })` per value |

```css
.cell-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.user-content { overflow-wrap: anywhere; }
.flex-row > * { min-width: 0; }
```

## Traps

| Trap | Why it fails | Do instead |
|---|---|---|
| Testing with "John Doe" | Hides every overflow | The stress set |
| `word-break: break-all` everywhere | Breaks normal words mid-letter | `overflow-wrap: anywhere` on user content only |
| Truncating without the full value | Information lost | `title` or a tooltip |
| `toFixed(2)` for money | Wrong for JPY and locales | `Intl.NumberFormat` |
| Left and right properties | RTL layouts mirror wrong | Logical properties |
| Fixing by shortening the fixture | The bug ships | Fix the component |

## Must pass before done

1. Every screen passes /ui-verify with the stress fixture, including the throttled shift pass.
2. The break table is recorded with every row fixed.
3. The stress fixture is kept in the repo for future checks.

## Hand off

- /ui-tables, /ui-forms and /ui-empty-states for the components that broke.
- /ui-layout-shift for shifts that only appear with real content.
- /ui-a11y for zoom and RTL accessibility.

Worked example with the measured before and after, the changes and the code diff: `references/example.md`.
