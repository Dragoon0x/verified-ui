# Worked example: ui-icons

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-icons/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-icons/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-icons).

## The request

> add icons to the invoice toolbar

## What the engine caught on the before page (12/17)

| Check | Rule | First finding |
|---|---|---|
| accessibility | 0 serious or critical axe violations | button-name (critical): Buttons must have discernible text → button:nth-child(4) |
| tap | Tap targets ≥ 44×44 px at 375 px | /: html > body > div.bar:nth-of-type(1) > button:nth-of-type(1) is 32×32 |
| spacing | Padding, gaps and vertical margins on the 4 px grid | 6px × 24: html > body > div.bar:nth-of-type(1) > button:nth-of-type(1) (paddingRight); html > body > div.bar:nth-of-type(1) > button:nth-of-type(1) (paddingLeft); html > body > di… |
| raw-color | No raw color literals outside token files | index.html:9 `#e5e5e5` |
| ai-tells | 0 blocklist hits | /: emoji used as icon at html > body > div.bar:nth-of-type(1) > button:nth-of-type(1) "⬅️" |

## What the skill changed

| What | Before | After |
|---|---|---|
| Icons | Three emoji and one hand-drawn SVG, four visual styles | One outline set: 20 px, 1.75 stroke, round caps |
| Names | None: a screen reader hears "button" four times | aria-label on each icon-only button; Back keeps its visible label |
| Size | 32 × 32 px buttons | 44 × 44 px buttons |
| Back | An emoji arrow | A link with a chevron and the word Invoices |
| Grouping | Destructive Delete next to Share | Back on the left; actions on the right with Delete last |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,23 +1,23 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Invoice</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .bar { display: flex; gap: 4px; padding: 8px; border-bottom: 1px solid #e5e5e5; }
-  .bar button { width: 32px; height: 32px; border: 0; background: none; font-size: 18px; }
-  .doc { max-width: 640px; margin: 0 auto; padding: 24px 16px; }
+  .toolbar { display: flex; flex-wrap: wrap; gap: 4px; padding: 8px; border-bottom: 1px solid var(--border); background: var(--paper); }
+  .toolbar .spacer { flex: 1; }
 </style>
 </head>
 <body>
-  <div class="bar">
-    <button type="button">⬅️</button>
-    <button type="button">🖨️</button>
-    <button type="button">📤</button>
-    <button type="button"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 7h12M9 7V5h6v2M8 7l1 12h6l1-12"/></svg></button>
-  </div>
-  <div class="doc"><h1>INV-1042</h1><p>Northbill Ltd · $1,240.00 · due 12 March</p></div>
+  <nav class="toolbar" aria-label="Invoice actions">
+    <a class="btn btn-ghost" href="#invoices"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>Invoices</a>
+    <span class="spacer"></span>
+    <button class="btn btn-ghost icon-btn" type="button" aria-label="Print"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9V4h10v5M7 17H5a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2M7 14h10v6H7z"/></svg></button>
+    <button class="btn btn-ghost icon-btn" type="button" aria-label="Share"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4m0 0L8 8m4-4l4 4M5 13v6h14v-6"/></svg></button>
+    <button class="btn btn-ghost icon-btn" type="button" aria-label="Delete invoice"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/></svg></button>
+  </nav>
+  <main class="page stack-s" style="max-width: 640px"><h1>INV-1042</h1><p>Northbill Ltd · $1,240.00 · due 12 March</p></main>
 </body>
 </html>
```

## Result

Automated checks: **12/17 → 17/17**.

## Reproduce

The numbers above come from one command in the Verified UI repo. It copies each page into its own folder with the shared stylesheet and runs the same engine you use.

```bash
git clone https://github.com/Dragoon0x/verified-ui && cd verified-ui
npm i -D playwright axe-core && npx playwright install chromium
node site/stories/measure.mjs --only ui-icons
```
