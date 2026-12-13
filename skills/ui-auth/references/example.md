# Worked example: ui-auth

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-auth/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-auth/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-auth).

## The request

> build the sign-in page

## What the engine caught on the before page (12/17)

| Check | Rule | First finding |
|---|---|---|
| contrast | Body text ≥ 4.5:1, large text ≥ 3:1 | a |
| tap | Tap targets ≥ 44×44 px at 375 px | /: html > body > div.a > a.f is 296×18 |
| spacing | Padding, gaps and vertical margins on the 4 px grid | 6px × 3: html > body > div.a > a.f (marginTop); html > body > div.a > a.f (marginTop); html > body > div.a > a.f (marginTop) |
| raw-color | No raw color literals outside token files | index.html:9 `rgba(0` |
| ai-tells | 0 blocklist hits | /: violet-blue gradient at html > body > div.a > button |

## What the skill changed

| What | Before | After |
|---|---|---|
| Fields | Placeholders "Email or username" and "Password" | Labels, type="email", autocomplete username and current-password so managers fill them |
| Password | No way to check what you typed | A Show button tied to the field with aria-controls |
| Reset link | 12 px #9ca3af "Forgot password?" (2.5:1 on white) | A 44 px "Reset password" link beside the label |
| Button | "Login" on a violet gradient | "Sign in", matching the page title |
| Heading | Welcome back 👋 | Sign in to Northbill |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,24 +1,28 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
-<title>Login</title>
+<title>Sign in to Northbill</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .a { max-width: 360px; margin: 60px auto; padding: 32px; border-radius: 16px; box-shadow: 0 10px 40px rgba(0, 0, 0, 0.12); text-align: center; }
-  .a input { display: block; width: 100%; margin-top: 12px; padding: 12px; border: 1px solid #e5e5e5; border-radius: 8px; }
-  .a .f { display: block; text-align: right; margin-top: 6px; font-size: 12px; color: #9ca3af; }
-  .a button { width: 100%; margin-top: 18px; padding: 12px; border: 0; border-radius: 8px; color: #ffffff; background: linear-gradient(90deg, #6366f1, #8b5cf6); }
+  .pw { position: relative; }
+  .pw .input { padding-right: 88px; }
+  .pw .btn { position: absolute; top: 0; right: 0; }
 </style>
 </head>
 <body>
-  <div class="a">
-    <h1>Welcome back 👋</h1>
-    <input type="text" placeholder="Email or username">
-    <input type="password" placeholder="Password">
-    <a class="f" href="#forgot">Forgot password?</a>
-    <button type="button">Login</button>
-  </div>
+  <main class="page stack" style="max-width: 400px">
+    <h1>Sign in to Northbill</h1>
+    <form class="stack" action="#">
+      <div class="field"><label class="label" for="email">Email</label><input class="input" id="email" type="email" autocomplete="username" inputmode="email" required></div>
+      <div class="field">
+        <div class="row between"><label class="label" for="pw">Password</label><a class="btn btn-ghost" href="#reset">Reset password</a></div>
+        <div class="pw"><input class="input" id="pw" type="password" autocomplete="current-password" required><button class="btn btn-ghost" type="button" aria-controls="pw" aria-pressed="false">Show</button></div>
+      </div>
+      <button class="btn btn-primary btn-block" type="submit">Sign in</button>
+    </form>
+    <p class="small muted">New to Northbill? <a href="#signup">Create an account</a></p>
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
node site/stories/measure.mjs --only ui-auth
```
