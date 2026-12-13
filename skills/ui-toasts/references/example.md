# Worked example: ui-toasts

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-toasts/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-toasts/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-toasts).

## The request

> confirm when a reminder is sent

## What the engine caught on the before page (12/17)

| Check | Rule | First finding |
|---|---|---|
| contrast | Body text ≥ 4.5:1, large text ≥ 3:1 | .msg |
| tap | Tap targets ≥ 44×44 px at 375 px | /: div#p > p:nth-of-type(3) > button is 127×30 |
| spacing | Padding, gaps and vertical margins on the 4 px grid | 14px × 15: div#p > div.msg (paddingTop); div#p > div.msg (paddingRight); div#p > div.msg (paddingBottom) |
| raw-color | No raw color literals outside token files | index.html:10 `#dcfce7` |
| ai-tells | 0 blocklist hits | /: emoji used as icon at div#p > div.msg "✅ Saved successfully!" |

## What the skill changed

| What | Before | After |
|---|---|---|
| Placement | Prepended to the page 0.9 s later, pushing everything down | A fixed region at the bottom: nothing moves |
| Message | ✅ Saved successfully! | Reminder sent to ap@acme.studio |
| Recovery | None | Undo, inside the toast |
| Screen readers | Silent | role="status" with aria-live="polite" |
| Color | #16a34a on #dcfce7 (3.0:1) | --on-ink on --ink (16.3:1) |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,17 +1,20 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Invoice</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .p { max-width: 640px; margin: 0 auto; padding: 24px 16px; }
-  .msg { padding: 14px; margin-bottom: 14px; border-radius: 8px; background: #dcfce7; color: #16a34a; }
+  .toasts { position: fixed; left: 16px; right: 16px; bottom: 16px; display: grid; justify-items: center; pointer-events: none; }
+  .toast { pointer-events: auto; display: flex; align-items: center; gap: 12px; max-width: 440px; padding: 8px 8px 8px 16px; border-radius: var(--r-md); background: var(--ink); color: var(--on-ink); font-size: var(--fs-m); box-shadow: var(--shadow-3); animation: up 200ms var(--out); }
+  .toast .btn { color: var(--on-ink); border-color: transparent; background: transparent; }
+  @keyframes up { from { opacity: 0; transform: translateY(8px); } }
 </style>
 </head>
 <body>
-  <div class="p" id="p"><h1>INV-1042</h1><p>Acme Studio · $1,240.00 · due 12 March</p><p>Payment link sent to ap@acme.studio.</p><p><button type="button">Send reminder</button></p></div>
-  <script>setTimeout(() => { const m = document.createElement('div'); m.className = 'msg'; m.textContent = '✅ Saved successfully!'; document.getElementById('p').prepend(m); }, 900);</script>
+  <main class="page stack-s" style="max-width: 640px"><h1>INV-1042</h1><p>Acme Studio · $1,240.00 · due 12 March</p><p>Payment link sent to ap@acme.studio.</p><p><button class="btn" type="button">Send reminder</button></p></main>
+  <div class="toasts" role="status" aria-live="polite" id="toasts"></div>
+  <script>setTimeout(() => { document.getElementById('toasts').innerHTML = '<div class="toast">Reminder sent to ap@acme.studio<button class="btn" type="button">Undo</button></div>'; }, 900);</script>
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
node site/stories/measure.mjs --only ui-toasts
```
