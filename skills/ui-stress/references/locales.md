# Locale stress

Translations are the most common real-world content change, and the least tested. A screen that fits in English can overflow in German, lose its line breaks in Japanese and mirror wrong in Arabic. Run the stress pass in at least one long language, one language without spaces and one right-to-left language.

## How much text grows

Translated UI text is usually longer than English, and short strings grow the most in proportion.

| English length | Typical growth | Plan for |
|---|---|---|
| 1 to 10 characters (buttons, tabs, labels) | Up to 200 to 300 percent | "Save" → "Speichern", "Sent" → "Gesendet", "Edit" → "Bearbeiten" |
| 11 to 20 characters | Up to 80 to 100 percent | Menu items, column headers |
| 21 to 70 characters | 40 to 60 percent | Descriptions, helper text |
| Over 70 characters | 30 percent | Paragraphs |

Languages that run long: German, Finnish, Dutch, Russian, Polish, Portuguese, French. Languages that run short in characters but tall in glyphs: Chinese, Japanese, Korean. Languages with tall diacritics that clip under tight line height: Vietnamese, Thai, Hindi.

## Pseudo-localization

Before real translations exist, transform the English strings so every problem shows up in one pass:

```ts
const MAP: Record<string, string> = { a: 'á', e: 'é', i: 'í', o: 'ö', u: 'ü', A: 'Å', E: 'É', O: 'Ö', c: 'ç', n: 'ñ', s: 'š', y: 'ý' };
export function pseudo(s: string, grow = 0.4) {
  const accented = s.replace(/[a-zA-Z]/g, (ch) => MAP[ch] ?? ch);
  const pad = '·'.repeat(Math.ceil(s.length * grow));
  return `[${accented}${pad}]`;                     // brackets show where strings are cut or concatenated
}
// "Save changes" → "[Šávé çháñgéš·····]"
```

| What it exposes | How |
|---|---|
| Overflow and truncation | Strings 40 percent longer |
| Clipped accents | Accented capitals and descenders |
| Hard-coded strings | Anything that stays plain English was not translated |
| Concatenation bugs | Brackets split in the middle of a sentence |

Wire it to a query flag (`?locale=pseudo`) so the stress route can load it.

## Plurals and grammar

Never build sentences by concatenation or with `count === 1 ? '' : 's'`:

```ts
const rules = new Intl.PluralRules(locale);
const msg = { one: '{n} invoice overdue', other: '{n} invoices overdue' };     // translation files carry every category
const text = msg[rules.select(n)].replace('{n}', new Intl.NumberFormat(locale).format(n));
```

| Language | Plural categories |
|---|---|
| English, German, Spanish | one, other |
| French | one (0 and 1), many, other |
| Russian, Polish, Ukrainian | one, few, many, other |
| Arabic | zero, one, two, few, many, other |
| Japanese, Chinese, Korean | other only |

Test with 0, 1, 2, 5, 21 and 1,000,000: those land in different categories across these languages.

## Numbers, dates and money

| Locale | Number | Money | Date |
|---|---|---|---|
| en-US | 1,234,567.89 | $1,234,567.89 | 12/13/2026 |
| de-DE | 1.234.567,89 | 1.234.567,89 € | 13.12.2026 |
| fr-FR | 1 234 567,89 (narrow no-break spaces) | 1 234 567,89 € | 13/12/2026 |
| de-CH | 1'234'567.89 (the apostrophe character varies by runtime) | CHF 1'234'567.89 | 13.12.2026 |
| ja-JP | 1,234,567.89 | ￥1,234,568 (no decimals) | 2026/12/13 |
| ar-EG | ١٬٢٣٤٬٥٦٧٫٨٩ (Arabic-Indic digits) | depends on currency | ١٣‏/١٢‏/٢٠٢٦ |

- Always format with `Intl.NumberFormat` and `Intl.DateTimeFormat`, never with string templates.
- Columns of numbers in fr-FR and de-CH contain spaces and apostrophes: right-align with tabular figures and never split on spaces.
- Money is stored in minor units with its currency; decimals come from the currency (JPY has none, some have three).

## Right-to-left

| Check | Pass |
|---|---|
| `dir="rtl"` on `<html>` for Arabic, Hebrew, Persian, Urdu | Layout mirrors |
| Spacing uses logical properties | `margin-inline-start`, `padding-inline-end`, `inset-inline-start`, `text-align: start` |
| Directional icons mirror | Back, forward, chevrons, send: `transform: scaleX(-1)` under `[dir='rtl']`; clocks, checkmarks, media play buttons do not |
| Mixed content | User text wrapped in `<bdi>`; numbers and Latin product names stay readable |
| Animations | Slides use the inline direction: forward moves content toward the start edge |
| Tables | Column order mirrors; numeric columns stay end-aligned |

```css
[dir='rtl'] .icon-directional { transform: scaleX(-1); }
.card { padding-inline: 16px 24px; border-inline-start: 3px solid var(--color-accent); }
```

## Scripts without spaces

Japanese, Chinese and Thai have no spaces between words, so the browser breaks lines by character or by dictionary.

- Keep `overflow-wrap: anywhere` on user content; it does not hurt these scripts.
- Avoid `white-space: nowrap` on labels that will be translated.
- Japanese line breaking: `line-break: strict` avoids starting lines with small kana and closing punctuation.
- Line height 1.6 or more for CJK body text; the glyphs are full-height squares.

## Fonts

- The brand font may not cover the script. Define fallbacks per script so the text never renders as boxes: `font-family: 'Inter', 'Noto Sans JP', 'Noto Sans Arabic', system-ui, sans-serif`.
- Fallback fonts have different metrics: re-run /ui-layout-shift on the localized routes.
- The verify type-families check counts rendered families; a script fallback is expected, but keep one per script.

## Locale stress run

```bash
$VERIFY --url http://localhost:3000 --routes "/invoices?locale=de,/invoices?locale=ja,/invoices?locale=ar,/invoices?locale=pseudo"
```

Record breaks in the same table as SKILL.md step 3 with the locale in the Value column.
