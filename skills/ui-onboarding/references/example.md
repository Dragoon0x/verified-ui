# Worked example: ui-onboarding

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-onboarding/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-onboarding/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-onboarding).

## The request

> build onboarding for new accounts

## What the engine caught on the before page (12/17)

| Check | Rule | First finding |
|---|---|---|
| contrast | Body text ≥ 4.5:1, large text ≥ 3:1 | button |
| tap | Tap targets ≥ 44×44 px at 375 px | /: html > body > div.m > a.skip is 51×15 |
| spacing | Padding, gaps and vertical margins on the 4 px grid | 6px × 6: html > body > div.m > div.dots:nth-of-type(2) (rowGap); html > body > div.m > div.dots:nth-of-type(2) (columnGap); html > body > div.m > div.dots:nth-of-type(2) (rowGap) |
| raw-color | No raw color literals outside token files | index.html:9 `rgba(0` |
| ai-tells | 0 blocklist hits | /: emoji used as icon at html > body > div.m > div.ill:nth-of-type(1) "🎉" |

## What the skill changed

| What | Before | After |
|---|---|---|
| Format | Five-slide welcome tour in a modal | A checklist of the three steps that lead to the first paid invoice |
| Progress | Five 8 px dots | A labelled progress bar and "1 of 3 done" |
| Copy | Welcome aboard! We're so excited… | Send your first invoice. Three steps, about four minutes. |
| Exit | 12 px #aaaaaa "Skip tour" link (2.3:1 on white) | 44 px "Finish later" button |
| Next action | Next, five times | One primary action on the current step: Connect bank |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,28 +1,31 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
-<title>Welcome</title>
+<title>Get set up</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .m { max-width: 420px; margin: 40px auto; padding: 32px; text-align: center; border-radius: 20px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15); }
-  .m .ill { font-size: 56px; }
-  .dots { display: flex; justify-content: center; gap: 6px; margin: 20px 0; }
-  .dots span { width: 8px; height: 8px; border-radius: 50%; background: #dddddd; }
-  .dots span.on { background: #6366f1; }
-  .skip { font-size: 12px; color: #aaaaaa; }
-  .next { display: block; width: 100%; margin-top: 12px; padding: 12px; border: 0; border-radius: 10px; background: #6366f1; color: #ffffff; }
+  .progress { height: 8px; border-radius: var(--r-full); background: var(--surface); overflow: hidden; }
+  .progress span { display: block; height: 100%; width: 33%; background: var(--accent); }
+  .step { display: flex; gap: 12px; align-items: flex-start; }
+  .step .mark { width: 24px; height: 24px; flex: none; border-radius: var(--r-full); border: 2px solid var(--border-strong); display: grid; place-items: center; }
+  .step.done .mark { border-color: var(--pass); background: var(--pass-tint); color: var(--pass); }
+  .step .mark .icon { width: 14px; height: 14px; }
+  .step.done h2 { color: var(--muted); }
+  .step h2 { font-size: var(--fs-b); }
 </style>
 </head>
 <body>
-  <div class="m">
-    <div class="ill">🎉</div>
-    <h1>Welcome aboard!</h1>
-    <p>We're so excited to have you here. Let's take a quick tour of all the amazing features!</p>
-    <div class="dots"><span class="on"></span><span></span><span></span><span></span><span></span></div>
-    <button class="next" type="button">Next</button>
-    <a class="skip" href="#skip">Skip tour</a>
-  </div>
+  <main class="page stack" style="max-width: 560px">
+    <div class="stack-s"><h1>Send your first invoice</h1><p class="lede">Three steps, about four minutes.</p></div>
+    <div class="stack-s"><div class="progress" role="progressbar" aria-label="Setup progress" aria-valuenow="1" aria-valuemin="0" aria-valuemax="3"><span></span></div><p class="small muted">1 of 3 done</p></div>
+    <ol class="stack" style="list-style:none;padding:0">
+      <li class="card-s step done"><span class="mark" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24"><path d="M5 12l5 5 9-9"/></svg></span><div class="stack-s"><h2>Add your business details</h2><p class="small muted">Done. They appear on every invoice.</p></div></li>
+      <li class="card-s step"><span class="mark" aria-hidden="true"></span><div class="stack-s"><h2>Connect a bank account for payouts</h2><p class="small muted">Takes about two minutes. You need your account and sort code.</p><p><a class="btn btn-primary" href="#bank">Connect bank</a></p></div></li>
+      <li class="card-s step"><span class="mark" aria-hidden="true"></span><div class="stack-s"><h2>Send a test invoice to yourself</h2><p class="small muted">See exactly what your customers get.</p></div></li>
+    </ol>
+    <p><a class="btn btn-ghost" href="#later">Finish later</a></p>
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
node site/stories/measure.mjs --only ui-onboarding
```
