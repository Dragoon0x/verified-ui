# Worked example: ui-motion-audit

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-motion-audit/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-motion-audit/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-motion-audit).

## The request

> audit the motion on the dashboard

## What the engine caught on the before page (13/17)

| Check | Rule | First finding |
|---|---|---|
| raw-color | No raw color literals outside token files | index.html:12 `#fee2e2` |
| motion | Durations 100 to 400 ms, no layout properties animated, no transition: all | /: html > body > div.d > div.card-m:nth-of-type(1): transition: all (animates layout by accident) (all) |
| reduced-motion | prefers-reduced-motion stops loops and long animations | /: span.logo loops forever |
| ai-tells | 0 blocklist hits | /: emoji used as icon at body > div.d > h1 > span.bell:nth-of-type(2) "🔔" |

## What the skill changed

| What | Before | After |
|---|---|---|
| Spinning logo | 6 s rotation forever: decoration | Cut |
| Ringing bell | 1 s swing forever | Cut: "3 new payments" says it in words |
| Blinking badge | 800 ms blink forever, unreadable half the time | Cut: a steady button |
| Card hover | transition: all 700ms with a 1° tilt and 5% zoom | A 120 ms background step; the cards are links |
| Verdict per animation | None recorded | Each one kept or cut by the job it does and how often it is seen |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,23 +1,20 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Dashboard</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .d { max-width: 640px; margin: 0 auto; padding: 24px 16px; }
-  .bell { display: inline-block; animation: ring 1s ease-in-out infinite; }
-  @keyframes ring { 25% { transform: rotate(15deg); } 75% { transform: rotate(-15deg); } }
-  .new { padding: 2px 8px; border-radius: 999px; background: #fee2e2; color: #b91c1c; animation: blink 800ms step-end infinite; }
-  @keyframes blink { 50% { opacity: 0; } }
-  .card-m { margin-top: 12px; padding: 16px; border: 1px solid #eeeeee; border-radius: 10px; transition: all 700ms; }
-  .card-m:hover { transform: rotate(1deg) scale(1.05); }
-  .logo { display: inline-block; animation: spin 6s linear infinite; }
-  @keyframes spin { to { transform: rotate(360deg); } }
+  .tile { transition: background-color var(--fast) var(--out); }
+  .tile:hover { background: var(--surface); }
+  .tile strong { display: block; font-size: var(--fs-l); font-variant-numeric: tabular-nums; }
 </style>
 </head>
 <body>
-  <div class="d"><h1><span class="logo">◎</span> Dashboard <span class="bell">🔔</span> <span class="new">3 new</span></h1><div class="card-m">Revenue $48,210</div><div class="card-m">Overdue 4</div></div>
+  <main class="page stack" style="max-width: 640px">
+    <div class="row between"><h1>Dashboard</h1><a class="btn" href="#activity">3 new payments</a></div>
+    <div class="grid-2"><a class="card-s tile" href="#revenue" style="color:inherit;text-decoration:none"><span class="small muted">Revenue</span><strong>$48,210</strong></a><a class="card-s tile" href="#overdue" style="color:inherit;text-decoration:none"><span class="small muted">Overdue</span><strong>4</strong></a></div>
+  </main>
 </body>
 </html>
```

## Result

Automated checks: **13/17 → 17/17**.

## Reproduce

The numbers above come from one command in the Verified UI repo. It copies each page into its own folder with the shared stylesheet and runs the same engine you use.

```bash
git clone https://github.com/Dragoon0x/verified-ui && cd verified-ui
npm i -D playwright axe-core && npx playwright install chromium
node site/stories/measure.mjs --only ui-motion-audit
```
