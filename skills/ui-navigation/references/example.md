# Worked example: ui-navigation

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-navigation/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-navigation/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-navigation).

## The request

> build the app navigation

## What the engine caught on the before page (13/17)

| Check | Rule | First finding |
|---|---|---|
| accessibility | 0 serious or critical axe violations | link-name (serious): Links must have discernible text → .on, a[href$="#invoices"], a[href$="#customers"], a[href$="#settings"] |
| tap | Tap targets ≥ 44×44 px at 375 px | /: html > body > nav.side > a.on:nth-of-type(1) is 36×36 |
| spacing | Padding, gaps and vertical margins on the 4 px grid | 6px × 6: html > body > nav.side (rowGap); html > body > nav.side (columnGap); html > body > nav.side (rowGap) |
| raw-color | No raw color literals outside token files | index.html:9 `#1f2937` |

## What the skill changed

| What | Before | After |
|---|---|---|
| Labels | Icons only, links with no accessible name | Icon plus word on every link |
| Current page | A white icon among #6b7280 on #1f2937 (3.0:1) icons | aria-current="page", a filled row and 600 weight |
| Targets | 36 × 36 px | 44 px tall rows |
| Phone layout | A fixed 56 px rail that takes width from the content | A scrollable top bar under 768 px, a 220 px sidebar above |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,25 +1,31 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
-<title>Northbill</title>
+<title>Home · Northbill</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .side { position: fixed; top: 0; bottom: 0; left: 0; width: 56px; padding-top: 12px; background: #1f2937; display: flex; flex-direction: column; align-items: center; gap: 6px; }
-  .side a { width: 36px; height: 36px; display: grid; place-items: center; border-radius: 8px; color: #6b7280; }
-  .side a.on { color: #ffffff; }
-  .side svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 2; }
-  .main { margin-left: 56px; padding: 24px 16px; }
+  .shell { display: grid; grid-template-columns: 1fr; min-height: 100vh; }
+  .nav { display: flex; gap: 4px; padding: 8px; border-bottom: 1px solid var(--border); background: var(--paper); overflow-x: auto; }
+  .nav a { display: flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 12px; border-radius: var(--r-md); color: var(--muted); text-decoration: none; font-size: var(--fs-m); white-space: nowrap; }
+  .nav a:hover { background: var(--surface); color: var(--text); }
+  .nav a[aria-current="page"] { background: var(--surface); color: var(--text); font-weight: 600; }
+  @media (min-width: 768px) {
+    .shell { grid-template-columns: 220px 1fr; }
+    .nav { flex-direction: column; border-bottom: 0; border-right: 1px solid var(--border); padding: 16px 8px; }
+  }
 </style>
 </head>
 <body>
-  <nav class="side">
-    <a class="on" href="#home"><svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg></a>
-    <a href="#invoices"><svg viewBox="0 0 24 24"><path d="M7 3h8l4 4v14H7zM15 3v4h4M10 12h6M10 16h6"/></svg></a>
-    <a href="#customers"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg></a>
-    <a href="#settings"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/></svg></a>
-  </nav>
-  <div class="main"><h1>Home</h1><p>Three invoices are waiting for payment.</p></div>
+  <div class="shell">
+    <nav class="nav" aria-label="Main">
+      <a href="#home" aria-current="page"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg>Home</a>
+      <a href="#invoices"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h8l4 4v14H7zM15 3v4h4M10 12h6M10 16h6"/></svg>Invoices</a>
+      <a href="#customers"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>Customers</a>
+      <a href="#settings"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/></svg>Settings</a>
+    </nav>
+    <main class="page stack-s"><h1>Home</h1><p>Three invoices are waiting for payment.</p></main>
+  </div>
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
node site/stories/measure.mjs --only ui-navigation
```
