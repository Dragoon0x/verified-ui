# Worst-case content catalog

Every value below has broken a real interface. Use it to build the stress fixture in SKILL.md step 1, or generate rows with `scripts/stress-data.mjs`. For each field type: the values, what each one breaks, and the fix that holds.

## Names

| Value | Breaks | Holds with |
|---|---|---|
| `Wolfeschlegelsteinhausenbergerdorff` | One unbreakable word: overflows cards, table cells, chips, avatars with names | `overflow-wrap: anywhere` in body text; ellipsis plus `title` in single-line slots |
| `Ana` | Layouts tuned for medium names leave a lonely word; initials logic assumes two words | Left alignment; initials from one word fall back to the first two letters |
| `李` | One character: initials, sorting and search by "first letter" | Initials use the first grapheme; sort with `Intl.Collator` |
| `Nguyễn Thị Minh Khai` | Combining diacritics clipped by tight line height; four-word names in two-name fields | Line height ≥ 1.4 on names; one full-name field |
| `María José Carreño Quiñones` | Two given names and two family names split wrongly | Never split names to display them |
| `O'Brien-Smythe` | Apostrophes and hyphens rejected by validation or escaped as `&#39;` | Allow them; escape at render, not at storage |
| `Dr. Jean-Baptiste Emmanuel Zorg III` | Prefixes and suffixes push past the slot | Truncate the display name; full name in the profile |
| `👩🏽‍💻 Priya` | Emoji count as several characters; `slice(0, 1)` cuts a surrogate pair | `Intl.Segmenter` for graphemes, or `Array.from` |
| Empty | `undefined`, `null` or a blank gap on screen | "No name" in the muted style, plus the email as a fallback |
| Same name twice | Two "Alex Kim" in a list with no way to tell them apart | Secondary line with email or role |

## Contact details and identifiers

| Value | Breaks | Holds with |
|---|---|---|
| `firstname.middlename.lastname+invoices@subdomain.company-name.co.uk` (68 chars) | Fields and table cells sized for 24 characters | `overflow-wrap: anywhere` or middle ellipsis for display |
| `a@b.co` | Validation that requires 2+ letters before the at sign | Validate shape, not length |
| A 200-character URL with query params | Link text overflowing and pushing layout | Show the domain and path start; full URL in `title` |
| UUIDs and long IDs (`3f2b8c1e-9d4a-4c7b-a1e2-6f0d9b8c7a51`) | Monospace columns too narrow; copy buttons missing | Middle ellipsis (`3f2b8c…7a51`) with copy |
| IDs with leading zeros (`000412`) | `Number()` drops zeros; `type="number"` too | Keep as strings |

## Free text

| Value | Breaks | Holds with |
|---|---|---|
| 1 character | Buttons and chips shrink below 44 px | `min-width` on interactive elements |
| 140 characters with no spaces | Everything: single-line labels, wrapped headings, chips | `overflow-wrap: anywhere`; `line-clamp` for multi-line |
| 3 paragraphs where one line was expected | Cards grow uneven; grids misalign | `-webkit-line-clamp: 3` with a "Show more" |
| German compound (`Rechnungsübermittlungsbestätigung`) | Buttons and tabs overflow | `hyphens: auto` with `lang="de"`; flexible widths |
| Japanese with no spaces (`請求書の送信確認が完了しました`) | No break opportunities for `word-break: normal` in some contexts | `line-break: strict`, `overflow-wrap: anywhere` |
| Arabic (`فاتورة متأخرة السداد`) with `dir="rtl"` | Icons, padding and alignment stay left-to-right | Logical properties; mirror directional icons |
| Mixed direction (`Order #1042 للعميل`) | Numbers and punctuation jump | `<bdi>` around user content |
| Leading and trailing spaces, newlines | Misaligned text; layout jumps on trim | Trim on save; `white-space: normal` on display |
| `<script>alert(1)</script>` | Script injection if rendered as HTML | Render as text; sanitize any allowed HTML |
| `**bold**`, `<b>bold</b>` | Raw markup shown, or worse, interpreted | Decide per field: plain text or sanitized rich text |

## Numbers, money and percentages

| Value | Breaks | Holds with |
|---|---|---|
| 0 | Empty-looking charts, division by zero in percentages, "0 items" grammar | Guard divisions; plural rules with `Intl.PluralRules` |
| −1, −1,234.56 | Colors and arrows that assume growth; minus sign width | Sign and color together; true minus sign (U+2212) with tabular figures |
| 999,999,999 | Fixed-width cells and KPI cards overflow | Compact notation (`Intl.NumberFormat({ notation: 'compact' })`) with exact value in `title` |
| 0.0001 | Rounds to 0.00 and looks empty | Significant digits for small values |
| null, NaN | `NaN` on screen | A dash with an accessible label "No value" |
| $1,234,567.89 | Price columns and pricing cards | Right alignment, tabular figures, reserved width |
| ¥1,234,567 (no decimals) | `toFixed(2)` adds fake decimals | `Intl.NumberFormat` with the currency |
| 1.234.567,89 € (German format) | Parsers expecting dots for decimals | Parse with the locale; store minor units |
| CHF 12'345.00 | Apostrophe thousands separator | `Intl.NumberFormat('de-CH', …)` |
| 100%+ (e.g. 340%) | Progress bars past their track | Clamp the bar; show the real value in text |

## Lists and counts

| Count | Breaks | Holds with |
|---|---|---|
| 0 | Missing empty state | /ui-empty-states |
| 1 | Plural labels ("1 items"), grids that look broken with one card | Plural rules; a single card at its normal width |
| 2 | Layouts tuned for 3 columns | `auto-fit` grids with a sensible minimum |
| 7 | Tabs and chips wrap or overflow | Overflow into "More"; scrollable chip rows |
| 50 | Dropdowns without search | Search inside the select above 10 options |
| 1,000 | Slow render, frozen scroll, giant DOM | Pagination or virtualization |
| 100,000 | Client-side filtering and sorting | Server-side queries |

## Dates and times

| Value | Breaks | Holds with |
|---|---|---|
| Now | "0 seconds ago" | "Just now" under 1 minute |
| 3 years ago | Relative dates that read "1096 days ago" | Absolute dates after 7 days |
| Next year | "in 365 days"; overdue logic | Absolute date; future-aware labels |
| Invalid (`2024-02-30`) | `Invalid Date` on screen | Validate; show "No date" |
| Time zones (UTC vs local around midnight) | Items on the wrong day | Store UTC, display in the user's zone, label the zone when it matters |
| Durations (90 minutes, 26 hours) | "90 min" vs "1 h 30 min" inconsistently | `Intl.DurationFormat` where available, or one shared formatter |

## Images

| Value | Breaks | Holds with |
|---|---|---|
| Missing | Broken image icon, collapsed layout | Initials avatar or neutral placeholder at the same aspect ratio |
| Broken URL (404) | Alt text spilling into the layout | `onError` swap to the placeholder |
| 4000 × 300 (very wide) | Stretched or cropped faces | `object-fit: cover` with `object-position` |
| 300 × 4000 (very tall) | Cards growing to the floor | Fixed aspect ratio box |
| Transparent PNG logo | Invisible on dark backgrounds | A neutral backdrop behind logos |
| 12 MB photo | Slow load, layout shift | Width and height set; responsive sizes; lazy below the fold |

## App states

| State | Breaks | Holds with |
|---|---|---|
| Loading for 8 s | Spinners forever, no context | Skeleton plus status after 4 s |
| Error mid-list | One failed item blanks the whole page | Scope errors to the failing widget |
| Read-only viewer | Edit buttons that fail on click | Hide or disable with the reason |
| Offline | Silent failures | A banner and queued changes |
| Partially filled profile | Half-empty cards | Fallbacks per field |

## Device and settings

| Setting | Breaks | Holds with |
|---|---|---|
| 320 px width | Fixed widths, wide tables, long buttons | Verify overflow check; scroll regions |
| 200 percent zoom | Sticky headers covering half the screen | Shorter sticky areas; no fixed heights |
| Large text (OS font size 130 percent) | Fixed-height buttons clip text | `min-height` instead of `height` |
| slow-3g with 4× CPU | Late content shoves the page | /ui-layout-shift |
| Dark mode | Hard-coded colors invisible | Tokens; dark pass |
| Forced colors | Borders and focus disappear | `outline` focus, borders on controls |
| Reduced motion | Loops and long animations | /ui-reduced-motion |
| Touch only | Hover-only actions unreachable | Visible actions or a menu |

## Component checklists

Use these to know which values to point at which component.

| Component | Must survive |
|---|---|
| Table row | Longest name, longest email, 999,999,999, negative money, missing avatar, 1,000 rows, 320 px |
| Card | 140-character title, 3-paragraph description, missing image, 1 and 7 tags |
| Button and tab | 1 character, German compound, 7 tabs at 375 px |
| Avatar and initials | One-word name, CJK name, emoji name, missing image |
| KPI tile | 0, −1,234.56, 999,999,999, null, 340% |
| Form field | 68-character email, pasted leading spaces, RTL text, invalid date |
| Toast and banner | 140 characters, 3 at once, offline |
| Chart | All zeros, one point, a gap in the middle, one huge outlier |

## Report shape

```
Stress run · /invoices?stress=1 · 320 to 1440 px · slow-3g 4× CPU · light and dark
Broke (6)
  Customer cell · 56-char name · 375 px · row overflows, page 412 px wide → min-width: 0 + ellipsis + title
  Amount column · 999,999,999 · 768 px · wraps to two lines → tabular figures, compact notation
  Status chip · German "Überfällig seit 30 Tagen" · 375 px · clips → max-width with ellipsis
  ...
Held (9)
  Empty customer → "No customer" fallback
  1,000 rows → paginated at 50
```

Fix the cause in the component, never by shortening the fixture.
