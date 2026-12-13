# Worked example: ui-empty-states

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-empty-states/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-empty-states/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-empty-states).

## The request

> design the empty projects page

## What the engine caught on the before page (14/17)

| Check | Rule | First finding |
|---|---|---|
| contrast | Body text ≥ 4.5:1, large text ≥ 3:1 | p |
| raw-color | No raw color literals outside token files | index.html:11 `#b0b0b0` |
| ai-tells | 0 blocklist hits | /: emoji used as icon at html > body > div.e > div.big "📭" |

## What the skill changed

| What | Before | After |
|---|---|---|
| Message | "No data" in 14 px #b0b0b0 (2.2:1 on white) | A heading that says what projects are for, and one sentence on why |
| Image | A 72 px 📭 emoji | One 32 px outline icon in --muted |
| Next step | None | "Create a project" and "Import from a spreadsheet" |
| Shape | Centered in an 80 px padded void | A dashed panel aligned with the page content |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,21 +1,23 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Projects</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .e { max-width: 640px; margin: 0 auto; padding: 80px 16px; text-align: center; }
-  .e .big { font-size: 72px; }
-  .e p { margin: 8px auto; color: #b0b0b0; font-size: 14px; }
+  .empty { display: grid; gap: 16px; justify-items: start; padding: 32px 24px; border: 1px dashed var(--border-strong); border-radius: var(--r-lg); }
+  .empty .icon { width: 32px; height: 32px; color: var(--muted); }
 </style>
 </head>
 <body>
-  <div class="e">
+  <main class="page stack" style="max-width: 640px">
     <h1>Projects</h1>
-    <div class="big">📭</div>
-    <p>No data</p>
-  </div>
+    <section class="empty" aria-labelledby="empty-h">
+      <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h6l2 2h10v10H3z"/></svg>
+      <div class="stack-s"><h2 id="empty-h">Group invoices by project</h2><p class="muted">A project collects the invoices for one client job, so you can see what is billed, paid and still open in one place.</p></div>
+      <div class="row"><a class="btn btn-primary" href="#new">Create a project</a><a class="btn btn-ghost" href="#import">Import from a spreadsheet</a></div>
+    </section>
+  </main>
 </body>
 </html>
```

## Result

Automated checks: **14/17 → 17/17**.

## Reproduce

The numbers above come from one command in the Verified UI repo. It copies each page into its own folder with the shared stylesheet and runs the same engine you use.

```bash
git clone https://github.com/Dragoon0x/verified-ui && cd verified-ui
npm i -D playwright axe-core && npx playwright install chromium
node site/stories/measure.mjs --only ui-empty-states
```
