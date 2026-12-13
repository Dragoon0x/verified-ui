# Worked example: ui-settings

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-settings/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-settings/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-settings).

## The request

> build notification settings

## What the engine caught on the before page (13/17)

| Check | Rule | First finding |
|---|---|---|
| accessibility | 0 serious or critical axe violations | label (critical): Form elements must have labels → .r:nth-child(2) > input, .r:nth-child(3) > input, .r:nth-child(4) > input, .r:nth-child(5) > input |
| tap | Tap targets ≥ 44×44 px at 375 px | /: body > div.s > div.r:nth-of-type(1) > input is 18×18 |
| spacing | Padding, gaps and vertical margins on the 4 px grid | 10px × 30: html > body > div.s > div.r:nth-of-type(1) (paddingTop); html > body > div.s > div.r:nth-of-type(1) (paddingBottom); html > body > div.s > div.r:nth-of-type(2) (padding… |
| raw-color | No raw color literals outside token files | index.html:10 `#f0f0f0` |

## What the skill changed

| What | Before | After |
|---|---|---|
| Toggles | 18 × 18 px checkboxes with no label tied to them | 44 × 28 px switches with role="switch", each labelled by its row |
| Rows | One-word names | Name plus what it sends and when: "The day after the due date, once per invoice." |
| Groups | One flat list | Invoices, then Summaries and news, each with a heading |
| Saving | A floating black Save pill over the content | Saves on change, confirmed in a status line |
| Context | None | Where the emails go: ap@northbill.app |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,26 +1,34 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Notifications</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .s { max-width: 640px; margin: 0 auto; padding: 24px 16px; }
-  .r { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #f0f0f0; }
-  .r span { font-size: 15px; }
-  .r input { width: 18px; height: 18px; }
-  .fab { position: fixed; right: 20px; bottom: 20px; padding: 10px 18px; border: 0; border-radius: 999px; background: #111111; color: #ffffff; }
+  .setting { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 64px; padding: 12px 0; border-bottom: 1px solid var(--border); }
+  .setting label { display: grid; gap: 4px; cursor: pointer; }
+  .switch { appearance: none; position: relative; flex: none; width: 44px; height: 28px; margin: 0; border-radius: var(--r-full); background: var(--surface-2); cursor: pointer; transition: background-color var(--fast) var(--out); }
+  .switch::after { content: ""; position: absolute; top: 4px; left: 4px; width: 20px; height: 20px; border-radius: var(--r-full); background: var(--paper); box-shadow: var(--shadow-1); transition: transform var(--fast) var(--out); }
+  .switch:checked { background: var(--accent); }
+  .switch:checked::after { transform: translateX(16px); }
+  .switch:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
 </style>
 </head>
 <body>
-  <div class="s">
-    <h1>Notifications</h1>
-    <div class="r"><span>Invoice paid</span><input type="checkbox" checked></div>
-    <div class="r"><span>Invoice overdue</span><input type="checkbox" checked></div>
-    <div class="r"><span>Weekly summary</span><input type="checkbox"></div>
-    <div class="r"><span>Product news</span><input type="checkbox"></div>
-  </div>
-  <button class="fab" type="button">Save</button>
+  <main class="page stack" style="max-width: 640px">
+    <div class="stack-s"><h1>Notifications</h1><p class="lede">Emails go to ap@northbill.app. Changes save as you make them.</p></div>
+    <section aria-labelledby="h-inv" class="stack-s">
+      <h2 id="h-inv">Invoices</h2>
+      <div class="setting"><label for="n1"><span>Invoice paid</span><span class="small muted">When a customer pays, with the amount and method.</span></label><input class="switch" id="n1" type="checkbox" role="switch" checked></div>
+      <div class="setting"><label for="n2"><span>Invoice overdue</span><span class="small muted">The day after the due date, once per invoice.</span></label><input class="switch" id="n2" type="checkbox" role="switch" checked></div>
+    </section>
+    <section aria-labelledby="h-sum" class="stack-s">
+      <h2 id="h-sum">Summaries and news</h2>
+      <div class="setting"><label for="n3"><span>Weekly summary</span><span class="small muted">Monday mornings: paid, outstanding and overdue.</span></label><input class="switch" id="n3" type="checkbox" role="switch"></div>
+      <div class="setting"><label for="n4"><span>Product news</span><span class="small muted">About one email a month.</span></label><input class="switch" id="n4" type="checkbox" role="switch"></div>
+    </section>
+    <p class="small muted" role="status">All changes saved.</p>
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
node site/stories/measure.mjs --only ui-settings
```
