# Worked example: ui-command-menu

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-command-menu/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-command-menu/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-command-menu).

## The request

> add a command menu

## What the engine caught on the before page (14/17)

| Check | Rule | First finding |
|---|---|---|
| focus-visible | Every keyboard focus stop shows a visible indicator | /: input "Type a command or search..." |
| spacing | Padding, gaps and vertical margins on the 4 px grid | 14px × 36: html > body > div.cm > input (paddingTop); html > body > div.cm > input (paddingRight); html > body > div.cm > input (paddingBottom) |
| raw-color | No raw color literals outside token files | index.html:9 `rgba(0` |

## What the skill changed

| What | Before | After |
|---|---|---|
| Input | Placeholder only, outline: none | A label for screen readers, role="combobox" wired to the list, visible focus |
| Results | Plain divs | role="listbox" with role="option" rows; the active row is aria-activedescendant |
| Rows | 13 px text, about 32 px tall | 14 px text, 44 px tall |
| Shortcuts | 11 px #c0c0c0 (1.8:1 on white) | 12 px --muted in a key outline |
| Wording | Settings, Export to CSV | Verbs first: Open settings, Export invoices to CSV |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -1,25 +1,33 @@
 <!doctype html>
-<html lang="en">
+<html lang="en" class="motion-safe">
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>Commands</title>
 <link rel="stylesheet" href="../story.css">
 <style>
-  .cm { max-width: 520px; margin: 48px auto; border-radius: 12px; box-shadow: 0 20px 50px rgba(0, 0, 0, 0.2); overflow: hidden; }
-  .cm input { width: 100%; padding: 14px; border: 0; border-bottom: 1px solid #eeeeee; outline: none; }
-  .it { padding: 6px 14px; font-size: 13px; cursor: pointer; }
-  .it.sel { background: #eef2ff; }
-  .it kbd { float: right; color: #c0c0c0; font-size: 11px; }
+  .cmd { max-width: 560px; margin: 32px auto; background: var(--paper); border-radius: var(--r-lg); box-shadow: var(--shadow-3); overflow: hidden; }
+  .cmd .input { border: 0; border-bottom: 1px solid var(--border); border-radius: 0; min-height: 52px; padding: 0 16px; }
+  .cmd ul { list-style: none; margin: 0; padding: 8px; }
+  .cmd li { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 44px; padding: 0 12px; border-radius: var(--r-md); font-size: var(--fs-m); cursor: pointer; }
+  .cmd li[aria-selected="true"] { background: var(--surface); }
+  .cmd kbd { font-family: var(--mono); font-size: var(--fs-s); color: var(--muted); padding: 0 4px; border: 1px solid var(--border); border-radius: var(--r-sm); }
+  .cmd .group { padding: 8px 12px 4px; font-size: var(--fs-s); color: var(--muted); }
 </style>
 </head>
 <body>
-  <div class="cm">
-    <input placeholder="Type a command or search...">
-    <div class="it sel">New invoice <kbd>N</kbd></div>
-    <div class="it">Find customer <kbd>C</kbd></div>
-    <div class="it">Export to CSV <kbd>E</kbd></div>
-    <div class="it">Settings <kbd>,</kbd></div>
-  </div>
+  <main class="page">
+    <div class="cmd">
+      <label class="sr-only" for="q">Search commands</label>
+      <input class="input" id="q" role="combobox" aria-expanded="true" aria-controls="list" aria-activedescendant="c1" placeholder="Search commands and customers" autocomplete="off">
+      <div class="group" id="g1">Actions</div>
+      <ul id="list" role="listbox" aria-labelledby="g1">
+        <li id="c1" role="option" aria-selected="true">New invoice <kbd>N</kbd></li>
+        <li id="c2" role="option" aria-selected="false">Find a customer <kbd>C</kbd></li>
+        <li id="c3" role="option" aria-selected="false">Export invoices to CSV <kbd>E</kbd></li>
+        <li id="c4" role="option" aria-selected="false">Open settings <kbd>,</kbd></li>
+      </ul>
+    </div>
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
node site/stories/measure.mjs --only ui-command-menu
```
