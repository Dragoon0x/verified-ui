# Worked example: ui-start

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-start/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-start/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-start).

## The request

> build the billing settings page

## What the engine caught on the before page (13/17)

| Check | Rule | First finding |
|---|---|---|
| type-families | ≤ 2 text families, ≤ 1 code family | text: georgia, courier new, system-ui |
| spacing | Padding, gaps and vertical margins on the 4 px grid | 18px × 21: html > body > div.wrap (paddingRight); html > body > div.wrap (paddingLeft); html > body > div.wrap > label.lab:nth-of-type(1) (marginTop) |
| raw-color | No raw color literals outside token files | index.html:10 `#1e1b4b` |
| ai-tells | 0 blocklist hits | /: emoji used as icon at html > body > div.wrap > h1 "💳 Billing Settings" |

## What the skill changed

| What | Before | After |
|---|---|---|
| Order of work | Straight to code | /ui-profile reads the project, /ui-settings builds the page, /ui-verify checks it |
| Type | Three families: Georgia, system-ui and Courier New | One family from design.md |
| Color | Hex values typed into the stylesheet | Tokens only |
| Spacing | 6, 9, 11, 13, 18 and 22 px | 4, 8, 16 and 24 px from the 4 px grid |
| Save | Violet gradient pill, "Save changes ✨" | One primary button that names the action, plus Cancel |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,25 +1,23 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Billing settings</title>
 <link rel="stylesheet" href="../story.css">
-<style>
-  .wrap { max-width: 560px; margin: 0 auto; padding: 22px 18px; }
-  .wrap h1 { font-family: Georgia, serif; font-size: 30px; color: #1e1b4b; margin-bottom: 13px; }
-  .lab { display: block; font-family: "Courier New", monospace; font-size: 13px; color: #6b7280; margin: 18px 0 6px; }
-  .in { width: 100%; padding: 9px 11px; border: 1px solid #d1d5db; border-radius: 10px; }
-  .save { margin-top: 22px; padding: 12px 18px; border: 0; border-radius: 999px; color: #ffffff; background: linear-gradient(90deg, #8b5cf6, #6366f1); }
-</style>
 </head>
 <body>
-  <div class="wrap">
-    <h1>💳 Billing Settings</h1>
-    <label class="lab" for="co">Company name</label><input class="in" id="co" value="Northbill Ltd">
-    <label class="lab" for="vat">VAT number</label><input class="in" id="vat" value="GB 123 4567 89">
-    <label class="lab" for="em">Billing email</label><input class="in" id="em" value="ap@northbill.app">
-    <button class="save" type="button">Save changes ✨</button>
-  </div>
+  <main class="page stack-l" style="max-width: 560px">
+    <div class="stack-s">
+      <h1>Billing details</h1>
+      <p class="lede">Shown on every invoice you send.</p>
+    </div>
+    <form class="stack">
+      <div class="field"><label class="label" for="co">Company name</label><input class="input" id="co" value="Northbill Ltd" autocomplete="organization"></div>
+      <div class="field"><label class="label" for="vat">VAT number</label><input class="input" id="vat" value="GB 123 4567 89" aria-describedby="vat-hint"><p class="hint" id="vat-hint">Printed under your address.</p></div>
+      <div class="field"><label class="label" for="em">Billing email</label><input class="input" id="em" type="email" value="ap@northbill.app" autocomplete="email"></div>
+      <div class="row"><button class="btn btn-primary" type="submit">Save billing details</button><button class="btn btn-ghost" type="reset">Cancel</button></div>
+    </form>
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
node site/stories/measure.mjs --only ui-start
```
