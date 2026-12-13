# Worked example: ui-profile

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-profile/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-profile/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-profile).

## The request

> add a team page that matches our design system

## What the engine caught on the before page (15/17)

| Check | Rule | First finding |
|---|---|---|
| spacing | Padding, gaps and vertical margins on the 4 px grid | 14px × 45: html > body > div.t (paddingRight); html > body > div.t (paddingLeft); html > body > div.t > h1 (marginBottom) |
| raw-color | No raw color literals outside token files | index.html:11 `#ffffff` |

## What the skill changed

| What | Before | After |
|---|---|---|
| Colors | Hex values typed in: #e5e7eb, #6b7280, #dbeafe and more | --border, --muted and --surface from design.md |
| Radius | 14 px cards, 6 px badges, 50% avatars | --r-md cards, --r-full badges and avatars |
| Spacing | 10, 14, 18 and 26 px | 8, 16 and 24 px on the 4 px grid |
| Avatar | 38 px | 40 px, a step on the grid |
| Structure | Divs | A list of members; long emails truncate instead of wrapping |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,24 +1,26 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Team</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .t { max-width: 640px; margin: 0 auto; padding: 26px 14px; }
-  .t h1 { font-size: 26px; margin-bottom: 14px; }
-  .m { display: flex; align-items: center; gap: 14px; padding: 14px 18px; margin-bottom: 10px; background: #ffffff; border: 1px solid #e5e7eb; border-radius: 14px; }
-  .av { width: 38px; height: 38px; border-radius: 50%; background: #dbeafe; color: #1d4ed8; display: grid; place-items: center; font-weight: 600; }
-  .role { margin-left: auto; padding: 3px 9px; border-radius: 6px; font-size: 13px; background: #f3f4f6; color: #374151; }
+  .member { display: flex; align-items: center; gap: 16px; }
+  .avatar { width: 40px; height: 40px; flex: none; border-radius: var(--r-full); background: var(--surface); display: grid; place-items: center; font-size: var(--fs-m); font-weight: 600; }
+  .who { min-width: 0; }
+  .who p { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
+  .member .badge { margin-left: auto; }
 </style>
 </head>
 <body>
-  <div class="t">
+  <main class="page stack" style="max-width: 640px">
     <h1>Team</h1>
-    <div class="m"><div class="av">MC</div><div><strong>Maya Chen</strong><div style="color:#6b7280;font-size:14px">maya@northbill.app</div></div><span class="role">Owner</span></div>
-    <div class="m"><div class="av">JO</div><div><strong>Jonas Okafor</strong><div style="color:#6b7280;font-size:14px">jonas@northbill.app</div></div><span class="role">Admin</span></div>
-    <div class="m"><div class="av">AL</div><div><strong>Ana Lima</strong><div style="color:#6b7280;font-size:14px">ana@northbill.app</div></div><span class="role">Member</span></div>
-  </div>
+    <ul class="stack-s" style="list-style:none;padding:0">
+      <li class="card-s member"><span class="avatar" aria-hidden="true">MC</span><div class="who"><p><strong>Maya Chen</strong></p><p class="small muted">maya@northbill.app</p></div><span class="badge">Owner</span></li>
+      <li class="card-s member"><span class="avatar" aria-hidden="true">JO</span><div class="who"><p><strong>Jonas Okafor</strong></p><p class="small muted">jonas@northbill.app</p></div><span class="badge">Admin</span></li>
+      <li class="card-s member"><span class="avatar" aria-hidden="true">AL</span><div class="who"><p><strong>Ana Lima</strong></p><p class="small muted">ana@northbill.app</p></div><span class="badge">Member</span></li>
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
node site/stories/measure.mjs --only ui-profile
```
