# Worked example: ui-a11y

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-a11y/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-a11y/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-a11y).

## The request

> make the checkout accessible

## What the engine caught on the before page (12/17)

| Check | Rule | First finding |
|---|---|---|
| accessibility | 0 serious or critical axe violations | button-name (critical): Buttons must have discernible text → .x |
| focus-visible | Every keyboard focus stop shows a visible indicator | /: button.x |
| tap | Tap targets ≥ 44×44 px at 375 px | /: html > body > div.c > button.x:nth-of-type(1) is 28×18 |
| spacing | Padding, gaps and vertical margins on the 4 px grid | 10px × 9: html > body > div.c > input.err:nth-of-type(1) (marginTop); html > body > div.c > input:nth-of-type(2) (marginTop); html > body > div.c > input:nth-of-type(3) (marginTop) |
| raw-color | No raw color literals outside token files | index.html:11 `#dddddd` |

## What the skill changed

| What | Before | After |
|---|---|---|
| Focus | *:focus { outline: none }: keyboard users cannot see where they are | 2 px --focus outline with 2 px offset on every control |
| Fields | Placeholders only | Labels, numeric keyboards and cc-number, cc-exp, cc-csc autofill |
| Error | A red border, nothing else | aria-invalid plus "Card number is 16 digits. You entered 12." linked to the field |
| Close | An unnamed SVG button | "Back to the invoice" link, 44 × 44 px |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,27 +1,25 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
-<title>Checkout</title>
+<title>Pay INV-1042</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  *:focus { outline: none; }
-  .c { max-width: 440px; margin: 0 auto; padding: 24px 16px; }
-  .c input { width: 100%; padding: 12px; margin-top: 10px; border: 1px solid #dddddd; border-radius: 6px; }
-  .c .err { border-color: #ef4444; }
-  .pay { width: 100%; margin-top: 16px; padding: 12px; border: 0; border-radius: 6px; background: #111111; color: #ffffff; }
-  .x { float: right; border: 0; background: none; }
+  .pair { display: grid; gap: 16px; grid-template-columns: 1fr 1fr; }
 </style>
 </head>
 <body>
-  <div class="c">
-    <button class="x" type="button"><svg width="16" height="16" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="#111111" stroke-width="2"/></svg></button>
-    <h1>Pay INV-1042</h1>
-    <input placeholder="Card number" class="err" value="4242 4242 4242">
-    <input placeholder="MM / YY">
-    <input placeholder="CVC">
-    <button class="pay" type="button">Pay $1,240.00</button>
-  </div>
+  <main class="page stack" style="max-width: 440px">
+    <div class="row between"><h1>Pay INV-1042</h1><a class="btn btn-ghost icon-btn" href="#invoice" aria-label="Back to the invoice"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></a></div>
+    <form class="stack" novalidate>
+      <div class="field"><label class="label" for="cc">Card number</label><input class="input" id="cc" inputmode="numeric" autocomplete="cc-number" value="4242 4242 4242" aria-invalid="true" aria-describedby="cc-err"><p class="error" id="cc-err">Card number is 16 digits. You entered 12.</p></div>
+      <div class="pair">
+        <div class="field"><label class="label" for="exp">Expiry</label><input class="input" id="exp" inputmode="numeric" autocomplete="cc-exp" placeholder="MM / YY"></div>
+        <div class="field"><label class="label" for="cvc">Security code</label><input class="input" id="cvc" inputmode="numeric" autocomplete="cc-csc"></div>
+      </div>
+      <button class="btn btn-primary btn-block" type="submit">Pay $1,240.00</button>
+    </form>
+  </main>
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
node site/stories/measure.mjs --only ui-a11y
```
