# Worked example: ui-forms

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-forms/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-forms/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-forms).

## The request

> build the signup form

## What the engine caught on the before page (11/17)

| Check | Rule | First finding |
|---|---|---|
| contrast | Body text ≥ 4.5:1, large text ≥ 3:1 | label |
| tap | Tap targets ≥ 44×44 px at 375 px | /: body > form.f > label.terms > input is 13×13 |
| spacing | Padding, gaps and vertical margins on the 4 px grid | 10px × 57: html > body > form.f > input:nth-of-type(1) (paddingTop); html > body > form.f > input:nth-of-type(1) (paddingRight); html > body > form.f > input:nth-of-type(1) (paddi… |
| raw-color | No raw color literals outside token files | index.html:11 `#dddddd` |
| motion | Durations 100 to 400 ms, no layout properties animated, no transition: all | /: html > body > form.f > button: transition: all (animates layout by accident) (all) |
| ai-tells | 0 blocklist hits | /: filler copy at html > body > form.f > h1 "Unlock your potential 🚀" |

## What the skill changed

| What | Before | After |
|---|---|---|
| Field names | Placeholder only, gone once you type | Visible label above every field |
| Autofill | None | autocomplete name, email, new-password |
| Password rule | Not shown | "At least 12 characters." under the field, linked with aria-describedby |
| Terms row | 12 px #aaaaaa text (2.3:1) and a 13 × 13 px checkbox | 14 px body text (16:1), the whole 44 px row toggles the checkbox |
| Submit | Violet gradient, "Sign up", transition: all 300ms | Solid accent, "Create account", transitions on background and transform only |
| Heading | Unlock your potential 🚀 | Create your account, with the trial terms under it |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,26 +1,36 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
-<title>Sign up</title>
+<title>Create your account</title>
 <link rel="stylesheet" href="../story.css">
-<style>
-  .f { max-width: 400px; margin: 40px auto; padding: 24px; }
-  .f h1 { margin-bottom: 18px; }
-  .f input[type=text], .f input[type=email], .f input[type=password] { width: 100%; padding: 10px; margin-bottom: 10px; border: 1px solid #dddddd; border-radius: 6px; }
-  .f .terms { display: block; margin: 6px 0 14px; font-size: 12px; color: #aaaaaa; }
-  .f button { width: 100%; padding: 10px; border: 0; border-radius: 6px; color: #ffffff; background: linear-gradient(90deg, #7c3aed, #4f46e5); transition: all 300ms; }
-</style>
 </head>
 <body>
-  <form class="f" onsubmit="return false">
-    <h1>Unlock your potential 🚀</h1>
-    <input type="text" placeholder="Full name">
-    <input type="email" placeholder="Email">
-    <input type="password" placeholder="Password">
-    <label class="terms"><input type="checkbox"> I agree to the terms</label>
-    <button type="submit">Sign up</button>
-  </form>
+  <main class="page" style="max-width: 440px">
+    <form class="stack" novalidate>
+      <div class="stack-s">
+        <h1>Create your account</h1>
+        <p class="lede">Free for 14 days. No card needed.</p>
+      </div>
+      <div class="field">
+        <label class="label" for="name">Full name</label>
+        <input class="input" id="name" name="name" type="text" autocomplete="name" required>
+      </div>
+      <div class="field">
+        <label class="label" for="email">Work email</label>
+        <input class="input" id="email" name="email" type="email" autocomplete="email" inputmode="email" required aria-describedby="email-hint">
+        <p class="hint" id="email-hint">We send the sign-in link here.</p>
+      </div>
+      <div class="field">
+        <label class="label" for="password">Password</label>
+        <input class="input" id="password" name="password" type="password" autocomplete="new-password" minlength="12" required aria-describedby="pw-hint">
+        <p class="hint" id="pw-hint">At least 12 characters.</p>
+      </div>
+      <label class="check"><input type="checkbox" name="terms" required> I agree to the <a href="#terms">terms of service</a></label>
+      <button class="btn btn-primary btn-block" type="submit">Create account</button>
+      <p class="small muted">Already have an account? <a href="#signin">Sign in</a></p>
+    </form>
+  </main>
 </body>
 </html>
```

## Result

Automated checks: **11/17 → 17/17**.

## Reproduce

The numbers above come from one command in the Verified UI repo. It copies each page into its own folder with the shared stylesheet and runs the same engine you use.

```bash
git clone https://github.com/Dragoon0x/verified-ui && cd verified-ui
npm i -D playwright axe-core && npx playwright install chromium
node site/stories/measure.mjs --only ui-forms
```
