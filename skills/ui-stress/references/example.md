# Worked example: ui-stress

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-stress/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-stress/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-stress).

## The request

> stress test the member list

## What the engine caught on the before page (15/17)

| Check | Rule | First finding |
|---|---|---|
| overflow | No horizontal overflow at 320 px | /: page is 773px wide at 320px |
| raw-color | No raw color literals outside token files | index.html:10 `#eeeeee` |

## What the skill changed

| What | Before | After |
|---|---|---|
| Long name and email | white-space: nowrap with no min-width: the row is wider than the phone | min-width: 0 on the text column, ellipsis, the full value in title |
| Huge amount | $1,234,567,890.12 pushes everything else off screen | $1.23B, exact value in title, flex: none so it never shrinks |
| Short values | Ana and a@b.co: fine | Still fine: the same row works at both extremes |
| Proof | Looked right with demo data | Checked at 320 px with the stress values, kept as a fixture |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,21 +1,25 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Members</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .m { max-width: 640px; margin: 0 auto; padding: 24px 16px; }
-  .p { display: flex; align-items: center; gap: 12px; padding: 12px 0; border-bottom: 1px solid #eeeeee; white-space: nowrap; }
-  .av { width: 40px; height: 40px; border-radius: 50%; background: #e0e7ff; display: grid; place-items: center; }
-  .amt { margin-left: auto; font-weight: 600; }
+  .person { display: flex; align-items: center; gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--border); }
+  .avatar { width: 40px; height: 40px; flex: none; border-radius: var(--r-full); background: var(--surface); display: grid; place-items: center; font-size: var(--fs-m); font-weight: 600; }
+  .who { flex: 1; min-width: 0; }
+  .who p { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
+  .amt { flex: none; font-weight: 600; font-variant-numeric: tabular-nums; }
 </style>
 </head>
 <body>
-  <div class="m"><h1>Members</h1>
-    <div class="p"><div class="av">WN</div><div><strong>Wolfeschlegelsteinhausenbergerdorff Nguyễn</strong><br>firstname.middlename.lastname+billing@subdomain.company-name.co.uk</div><span class="amt">$1,234,567,890.12</span></div>
-    <div class="p"><div class="av">A</div><div><strong>Ana</strong><br>a@b.co</div><span class="amt">$0.00</span></div>
-  </div>
+  <main class="page stack" style="max-width: 640px">
+    <h1>Members</h1>
+    <ul style="list-style:none;padding:0">
+      <li class="person"><span class="avatar" aria-hidden="true">WN</span><div class="who"><p title="Wolfeschlegelsteinhausenbergerdorff Nguyễn"><strong>Wolfeschlegelsteinhausenbergerdorff Nguyễn</strong></p><p class="small muted" title="firstname.middlename.lastname+billing@subdomain.company-name.co.uk">firstname.middlename.lastname+billing@subdomain.company-name.co.uk</p></div><span class="amt" title="$1,234,567,890.12">$1.23B</span></li>
+      <li class="person"><span class="avatar" aria-hidden="true">A</span><div class="who"><p><strong>Ana</strong></p><p class="small muted">a@b.co</p></div><span class="amt">$0.00</span></li>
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
node site/stories/measure.mjs --only ui-stress
```
