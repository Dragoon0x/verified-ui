# Worked example: ui-number-motion

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-number-motion/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-number-motion/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-number-motion).

## The request

> animate the balance when money comes in

## What the engine caught on the before page (13/17)

| Check | Rule | First finding |
|---|---|---|
| contrast | Body text ≥ 4.5:1, large text ≥ 3:1 | .chip |
| spacing | Padding, gaps and vertical margins on the 4 px grid | 10px × 12: html > body > div.b > div.row-b (rowGap); html > body > div.b > div.row-b (columnGap); body > div.b > div.row-b > span.chip:nth-of-type(2) (paddingRight) |
| raw-color | No raw color literals outside token files | index.html:12 `#dcfce7` |
| motion | Durations 100 to 400 ms, no layout properties animated, no transition: all | /: span#a: transition: all (animates layout by accident) (all) |

## What the skill changed

| What | Before | After |
|---|---|---|
| What moves | Counts up from $0 to $48,210 over 2.5 s on every load | Only the change animates: $46,970 to $48,210 in one 240 ms tick |
| Digits | Proportional at 44 px, 800 weight: the number and its neighbors shift each frame | Tabular figures in a 7ch box: digits change in place |
| Transition | transition: all 1s | A 240 ms opacity and 4 px rise |
| Screen readers | Hear nothing, or every intermediate value | aria-live="polite" announces the final amount once |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,22 +1,27 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Balance</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .b { max-width: 640px; margin: 0 auto; padding: 24px 16px; }
-  .amt { display: inline-block; font-size: 44px; font-weight: 800; transition: all 1s; }
-  .row-b { display: flex; align-items: baseline; gap: 10px; }
-  .chip { padding: 4px 10px; border-radius: 999px; background: #dcfce7; color: #16a34a; font-size: 13px; }
+  .amount { font-size: var(--fs-xl); font-weight: 600; font-variant-numeric: tabular-nums; min-width: 7ch; }
+  .amount.tick { animation: tick 240ms var(--out); }
+  @keyframes tick { from { opacity: 0.4; transform: translateY(4px); } }
 </style>
 </head>
 <body>
-  <div class="b"><h1>Balance</h1><div class="row-b"><span class="amt" id="a">$0</span><span class="chip">+$1,240 today</span></div></div>
+  <main class="page stack" style="max-width: 640px">
+    <h1>Balance</h1>
+    <div class="row-l"><span class="amount" id="a" aria-live="polite">$46,970</span><span class="badge badge-pass">Up $1,240 today</span></div>
+    <p><button class="btn" type="button" id="pay">Record a $1,240 payment</button></p>
+  </main>
   <script>
-    const el = document.getElementById('a'), end = 48210, t0 = performance.now();
-    (function f(t) { const p = Math.min(1, (t - t0) / 2500); el.textContent = '$' + Math.round(end * p).toLocaleString(); if (p < 1) requestAnimationFrame(f); })(t0);
+    let v = 46970; const a = document.getElementById('a');
+    const show = () => { a.textContent = '$' + v.toLocaleString('en-US'); a.classList.remove('tick'); void a.offsetWidth; a.classList.add('tick'); };
+    document.getElementById('pay').addEventListener('click', () => { v += 1240; show(); });
+    setTimeout(() => { v += 1240; show(); }, 600);
   </script>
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
node site/stories/measure.mjs --only ui-number-motion
```
