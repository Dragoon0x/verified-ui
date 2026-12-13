# Worked example: ui-dark-mode

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-dark-mode/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-dark-mode/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-dark-mode).

## The request

> add a dark theme to the dashboard

## What the engine caught on the before page (14/17)

| Check | Rule | First finding |
|---|---|---|
| contrast | Body text ≥ 4.5:1, large text ≥ 3:1 | .c:nth-child(2) > .lbl |
| tap | Tap targets ≥ 44×44 px at 375 px | /: body > div.d > div.c:nth-of-type(2) > a is 119×20 |
| raw-color | No raw color literals outside token files | index.html:9 `#000000` |

## What the skill changed

| What | Before | After |
|---|---|---|
| Page | #000000 with #ffffff text: maximum glare | --bg #111110 with --text #ededed |
| Cards | #111111 on black, barely lifted | --paper #191918 with a #2a2a28 border |
| Labels | #555555 on #111111 (2.5:1) | #bfbfbf on #191918 (9.6:1) |
| Trend | #16a34a: the light theme green reused | #71d083, the dark step of the same green |
| Link | #2563eb: the light theme blue reused | #3b9eff, readable on dark |
| Reminder link | Inline text link, 20 px tall | 44 px button-link |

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
 <title>Dashboard</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  body { background: #000000; color: #ffffff; }
-  .d { max-width: 640px; margin: 0 auto; padding: 24px 16px; }
-  .d h1 { color: #ffffff; }
-  .c { margin-top: 16px; padding: 16px; background: #111111; border: 1px solid #222222; border-radius: 12px; }
-  .c .lbl { color: #555555; font-size: 14px; }
-  .c .val { font-size: 24px; font-weight: 600; }
-  .c .up { color: #16a34a; font-size: 14px; }
-  .c a { color: #2563eb; }
+  :root {
+    color-scheme: dark;
+    --bg: #111110; --paper: #191918; --surface: #222221; --border: #2a2a28; --border-strong: #494844;
+    --text: #ededed; --heading: #ffffff; --muted: #bfbfbf; --accent-text: #3b9eff; --focus: #3b9eff; --pass: #71d083;
+  }
+  .kpi strong { display: block; font-size: var(--fs-h); font-variant-numeric: tabular-nums; }
 </style>
 </head>
 <body>
-  <div class="d">
+  <main class="page stack" style="max-width: 640px">
     <h1>Dashboard</h1>
-    <div class="c"><div class="lbl">Revenue this month</div><div class="val">$48,210</div><div class="up">+12% vs February</div></div>
-    <div class="c"><div class="lbl">Overdue invoices</div><div class="val">4</div><a href="#overdue">Send reminders</a></div>
-  </div>
+    <section class="card-s kpi stack-s"><span class="small muted">Revenue this month</span><strong>$48,210</strong><span class="small" style="color: var(--pass)">Up 12% from February</span></section>
+    <section class="card-s kpi stack-s"><span class="small muted">Overdue invoices</span><strong>4</strong><p><a class="btn" href="#overdue">Send reminders</a></p></section>
+  </main>
 </body>
 </html>
```

## Result

Automated checks: **14/17 → 17/17**.

## Reproduce

The numbers above come from one command in the Verified UI repo. It copies each page into its own folder with the shared stylesheet and runs the same engine you use.

```bash
git clone https://github.com/Dragoon0x/verified-ui && cd verified-ui
npm i -D playwright axe-core && npx playwright install chromium
node site/stories/measure.mjs --only ui-dark-mode
```
