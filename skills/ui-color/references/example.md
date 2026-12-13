# Worked example: ui-color

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-color/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-color/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-color).

## The request

> color the invoice status badges

## What the engine caught on the before page (15/17)

| Check | Rule | First finding |
|---|---|---|
| contrast | Body text ≥ 4.5:1, large text ≥ 3:1 | .r:nth-child(2) > div > small |
| raw-color | No raw color literals outside token files | index.html:10 `#eeeeee` |

## What the skill changed

| What | Before | After |
|---|---|---|
| Paid | #22c55e on #f0fdf4 (2.2:1) | --pass on --pass-tint (4.7:1) with a check icon |
| Overdue | #ef4444 on #fef2f2 (3.4:1) | --fail on --fail-tint (4.5:1) with an alert icon |
| Open | #f59e0b on #fffbeb (2.1:1) | Body text on --warn-tint (15.2:1) with a clock icon |
| Due dates | #aaaaaa (2.3:1) | --muted (6.9:1) |
| Meaning | Color only | Color, icon and word: readable in grayscale and with color blindness |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,26 +1,24 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Invoices</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .l { max-width: 640px; margin: 0 auto; padding: 24px 16px; }
-  .r { display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid #eeeeee; }
-  .r small { color: #aaaaaa; }
-  .st { padding: 2px 8px; border-radius: 4px; font-size: 12px; }
-  .paid { color: #22c55e; background: #f0fdf4; }
-  .late { color: #ef4444; background: #fef2f2; }
-  .open { color: #f59e0b; background: #fffbeb; }
+  .inv { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 12px 0; border-bottom: 1px solid var(--border); }
+  .badge-open { background: var(--warn-tint); color: var(--text); }
+  .badge .icon { width: 14px; height: 14px; }
 </style>
 </head>
 <body>
-  <div class="l">
+  <main class="page stack" style="max-width: 640px">
     <h1>Invoices</h1>
-    <div class="r"><div>INV-1042<br><small>Due 12 March</small></div><span class="st paid">Paid</span></div>
-    <div class="r"><div>INV-1041<br><small>Due 2 March</small></div><span class="st late">Overdue</span></div>
-    <div class="r"><div>INV-1040<br><small>Due 28 March</small></div><span class="st open">Open</span></div>
-  </div>
+    <ul style="list-style:none;padding:0">
+      <li class="inv"><div><p>INV-1042</p><p class="small muted">Due 12 March</p></div><span class="badge badge-pass"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-9"/></svg>Paid</span></li>
+      <li class="inv"><div><p>INV-1041</p><p class="small muted">Due 2 March</p></div><span class="badge badge-fail"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8v5m0 3v.5"/><circle cx="12" cy="12" r="9"/></svg>Overdue</span></li>
+      <li class="inv"><div><p>INV-1040</p><p class="small muted">Due 28 March</p></div><span class="badge badge-open"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>Open</span></li>
+    </ul>
+  </main>
 </body>
 </html>
```

## Result

Automated checks: **15/17 → 17/17**.

## Reproduce

The numbers above come from one command in the Verified UI repo. It copies each page into its own folder with the shared stylesheet and runs the same engine you use.

```bash
git clone https://github.com/Dragoon0x/verified-ui && cd verified-ui
npm i -D playwright axe-core && npx playwright install chromium
node site/stories/measure.mjs --only ui-color
```
