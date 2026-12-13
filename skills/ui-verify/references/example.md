# Worked example: ui-verify

Measured with the Verified UI engine 1.2.0 on 2026-12-12. The before page is what an agent wrote for the request without this skill. The after page is the same request with the skill applied. Both are full pages you can open: [before](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-verify/before.html) · [after](https://github.com/Dragoon0x/verified-ui/blob/main/site/stories/ui-verify/after.html) · [side by side on the site](https://verified-ui.vercel.app/#ui-verify).

## The request

> build the pricing page, then check it

## What the engine caught on the before page (6/17)

| Check | Rule | First finding |
|---|---|---|
| contrast | Body text ≥ 4.5:1, large text ≥ 3:1 | .card:nth-child(1) > .muted |
| overflow | No horizontal overflow at 320 px | /: page is 534px wide at 320px |
| tap | Tap targets ≥ 44×44 px at 375 px | /: body > section.grid:nth-of-type(2) > div.card:nth-of-type(1) > a is 76×42 |
| type-sizes | ≤ 6 font sizes per screen | home@375: 9 sizes (11, 12, 15, 17, 19, 22, 30, 40, 52px) |
| line-height | Body line height 1.4 to 1.6 | /: html > body > section.hero:nth-of-type(1) > p is 1.25 |
| line-length | Body line length 45 to 75 characters at 1440 px (±5 tolerance) | /: html > body > section.hero:nth-of-type(1) > p runs ~91 characters per line |
| spacing | Padding, gaps and vertical margins on the 4 px grid | 30px × 54: html > body > section.grid:nth-of-type(2) (paddingRight); html > body > section.grid:nth-of-type(2) (paddingLeft); html > body > section.grid:nth-of-type(2) > div.card:… |
| raw-color | No raw color literals outside token files | index.html:8 `#fff` |
| motion | Durations 100 to 400 ms, no layout properties animated, no transition: all | /: html > body > div.pulse: layout property animated (pulse: width, height) |
| reduced-motion | prefers-reduced-motion stops loops and long animations | /: div.pulse loops forever |
| ai-tells | 0 blocklist hits | /: violet-blue gradient at html > body > section.hero:nth-of-type(1) |

## What the skill changed

| What | Before | After |
|---|---|---|
| Loop | The agent called it done after writing the code | Rendered at 375, 768 and 1440 px, measured, fixed and measured again until all 17 checks passed |
| Hero | Violet gradient band, gradient headline: "Unlock the power of seamless billing" | Plain hero: "Pay for the invoices you send, nothing else", with what every plan includes |
| Plans | 🚀 ⚡ 🏢 emoji, three identical cards, 12 px buttons | Recommended plan marked "Most chosen", tabular prices, 44 px buttons |
| Per month | 13 px #b5b5b5 on white (2.1:1) | Readable muted text beside the price |
| Motion | transition: all .6s on cards, a pulse that grows width and height forever | Short transform and color transitions, nothing loops |
| Small print | Lorem ipsum, "Contact john doe at example.com" | Real terms |

## The code that changed

Both pages share one stylesheet of tokens and components (`story.css`), so the diff shows only what the skill decided.

```diff
--- before.html
+++ after.html
@@ -3,43 +3,192 @@
 <head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
-<title>Pricing</title>
+<title>Pricing · Northbill</title>
 <style>
-  body { font-family: Inter, system-ui, sans-serif; margin: 0; background: #fff; color: #111; }
-  .hero { text-align: center; padding: 70px 22px 50px; background: linear-gradient(135deg, #6366f1, #a855f7); color: #fff; }
-  .hero h1 { font-size: 52px; margin: 0 0 18px; background: linear-gradient(90deg, #fff, #c4b5fd); -webkit-background-clip: text; background-clip: text; color: transparent; }
-  .hero p { font-size: 19px; max-width: 900px; margin: 0 auto; line-height: 1.25; }
-  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 26px; padding: 50px 30px; max-width: 1100px; margin: 0 auto; }
-  .card { border: 1px solid #eee; border-radius: 18px; padding: 30px; text-align: center; transition: all .6s; }
-  .card:hover { transform: translateY(-6px); }
-  .card h3 { font-size: 22px; margin: 10px 0; }
-  .price { font-size: 40px; font-weight: 800; }
-  .muted { color: #b5b5b5; font-size: 13px; }
-  .card p { font-size: 15px; line-height: 1.3; }
-  .card a { display: inline-block; margin-top: 14px; padding: 6px 12px; font-size: 12px; background: #7c3aed; color: #fff; border-radius: 6px; text-decoration: none; }
-  .faq { text-align: center; padding: 30px; }
-  .faq p { max-width: 1000px; margin: 0 auto; font-size: 17px; color: #9a9a9a; }
-  .wide { width: 420px; margin: 20px auto; height: 10px; background: #eee; }
-  .pulse { width: 10px; height: 10px; border-radius: 50%; background: #a855f7; margin: 0 auto; animation: pulse 1.2s infinite; }
-  @keyframes pulse { 50% { width: 16px; height: 16px; } }
+  :root {
+    --color-bg: #ffffff; --color-surface: #f7f7f8; --color-border: #e4e4e7;
+    --color-text: #18181b; --color-text-muted: #5f5f68; --color-accent: #2547d0; --color-accent-hover: #1f3db5; --color-on-accent: #ffffff;
+    --shadow-sm: 0 1px 2px rgb(0 0 0 / 0.08);
+    --radius-sm: 6px; --radius-md: 8px; --radius-lg: 12px;
+    --dur-fast: 120ms; --dur-base: 180ms; --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
+    --font: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
+  }
+  * { box-sizing: border-box; margin: 0; padding: 0; }
+  body { font-family: var(--font); background: var(--color-bg); color: var(--color-text); font-size: 16px; line-height: 1.5; }
+  a { color: inherit; }
+  .wrap { max-width: 1200px; margin-inline: auto; padding-inline: 24px; }
+
+  header { border-bottom: 1px solid var(--color-border); }
+  header .wrap { display: flex; align-items: center; justify-content: space-between; min-height: 64px; gap: 16px; }
+  .logo { font-weight: 700; font-size: 16px; text-decoration: none; display: inline-flex; align-items: center; min-height: 44px; }
+  nav ul { display: flex; gap: 8px; list-style: none; }
+  nav a { display: inline-flex; align-items: center; min-height: 44px; padding-inline: 12px; font-size: 14px; color: var(--color-text-muted); text-decoration: none; border-radius: var(--radius-sm); transition: color var(--dur-fast) var(--ease-out), background-color var(--dur-fast) var(--ease-out); }
+  nav a:hover { color: var(--color-text); background: var(--color-surface); }
+  nav a[aria-current] { color: var(--color-text); }
+
+  .intro { padding-block: 64px 48px; display: grid; gap: 16px; }
+  h1 { font-size: 40px; line-height: 1.15; letter-spacing: -0.02em; max-width: 20ch; }
+  .lede { color: var(--color-text-muted); max-width: 60ch; }
+
+  .toggle { display: inline-flex; padding: 4px; gap: 4px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); }
+  .toggle button { min-height: 44px; padding-inline: 16px; font: inherit; font-size: 14px; border: 0; border-radius: var(--radius-sm); background: transparent; color: var(--color-text-muted); cursor: pointer; transition: background-color var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out); }
+  .toggle button[aria-pressed="true"] { background: var(--color-bg); color: var(--color-text); box-shadow: var(--shadow-sm); }
+  .save { font-size: 12px; color: var(--color-accent); font-weight: 600; }
+
+  .plans { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; padding-block: 32px 64px; }
+  .plan { display: grid; grid-template-rows: auto auto auto 1fr; gap: 16px; padding: 24px; border: 1px solid var(--color-border); border-radius: var(--radius-lg); }
+  .plan.rec { border-color: var(--color-accent); }
+  .plan h2 { font-size: 20px; line-height: 1.3; display: flex; align-items: center; gap: 8px; }
+  .tag { font-size: 12px; font-weight: 600; color: var(--color-accent); }
+  .for { font-size: 14px; color: var(--color-text-muted); min-height: 2lh; }
+  .price { display: flex; align-items: baseline; gap: 4px; }
+  .price strong { font-size: 40px; line-height: 1; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
+  .price span { font-size: 14px; color: var(--color-text-muted); }
+  .btn { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding-inline: 16px; font-size: 14px; font-weight: 600; border-radius: var(--radius-md); text-decoration: none; border: 1px solid var(--color-border); color: var(--color-text); background: var(--color-bg); transition: background-color var(--dur-fast) var(--ease-out), border-color var(--dur-fast) var(--ease-out); }
+  .btn:hover { background: var(--color-surface); }
+  .btn.primary { background: var(--color-accent); border-color: var(--color-accent); color: var(--color-on-accent); }
+  .btn.primary:hover { background: var(--color-accent-hover); }
+  .btn:focus-visible, .toggle button:focus-visible, nav a:focus-visible, summary:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 2px; }
+  .plan ul { list-style: none; display: grid; gap: 8px; font-size: 14px; align-content: start; }
+  .plan li { display: grid; grid-template-columns: 16px 1fr; gap: 8px; }
+  .plan li svg { margin-top: 4px; }
+  .plan li.head { display: block; color: var(--color-text-muted); }
+
+  .faq { border-top: 1px solid var(--color-border); padding-block: 64px; display: grid; grid-template-columns: 1fr 2fr; gap: 48px; }
+  .faq h2 { font-size: 28px; line-height: 1.2; letter-spacing: -0.01em; }
+  details { border-bottom: 1px solid var(--color-border); }
+  summary { display: flex; align-items: center; justify-content: space-between; min-height: 56px; cursor: pointer; font-weight: 600; list-style: none; gap: 16px; }
+  summary::-webkit-details-marker { display: none; }
+  summary svg { flex: none; transition: transform var(--dur-base) var(--ease-out); }
+  details[open] summary svg { transform: rotate(45deg); }
+  details p { color: var(--color-text-muted); max-width: 60ch; padding-bottom: 24px; }
+
+  footer { border-top: 1px solid var(--color-border); }
+  footer .wrap { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; padding-block: 24px; font-size: 14px; color: var(--color-text-muted); }
+  footer ul { display: flex; gap: 8px; list-style: none; margin-inline: -8px; }
+  footer a { display: inline-flex; align-items: center; min-height: 44px; padding-inline: 8px; text-decoration: none; }
+  footer a:hover { color: var(--color-text); }
+
+  @media (max-width: 960px) {
+    .plans { grid-template-columns: 1fr; max-width: 560px; }
+    .faq { grid-template-columns: 1fr; gap: 24px; }
+  }
+  @media (max-width: 640px) {
+    .wrap { padding-inline: 16px; }
+    nav li:not(:last-child) { display: none; }
+    .intro { padding-block: 48px 32px; }
+    h1 { font-size: 28px; }
+    .faq { padding-block: 48px; }
+    .faq h2 { font-size: 20px; }
+  }
+  @media (prefers-reduced-motion: reduce) {
+    * { transition-duration: 0ms !important; }
+  }
 </style>
 </head>
 <body>
-  <section class="hero">
-    <h1>Unlock the power of seamless billing</h1>
-    <p>Supercharge your workflow with our cutting-edge, all-in-one platform that empowers teams to revolutionize the way they manage subscriptions, invoices, and payments across every market, effortlessly and at scale, so you can focus on what really matters most to your business.</p>
-  </section>
-  <div class="pulse"></div>
-  <section class="grid">
-    <div class="card"><svg width="24" height="24"><circle cx="12" cy="12" r="10" fill="#a855f7"/></svg><h3>🚀 Starter</h3><div class="price">$9</div><p class="muted">per month</p><p>Everything you need to get started with billing for your small project today.</p><a href="#">Get started</a></div>
-    <div class="card"><svg width="24" height="24"><circle cx="12" cy="12" r="10" fill="#a855f7"/></svg><h3>⚡ Pro</h3><div class="price">$29</div><p class="muted">per month</p><p>Take your business to the next level with advanced automation and reporting.</p><a href="#">Get started</a></div>
-    <div class="card"><svg width="24" height="24"><circle cx="12" cy="12" r="10" fill="#a855f7"/></svg><h3>🏢 Enterprise</h3><div class="price">$99</div><p class="muted">per month</p><p>World-class security and support for teams that need robust, scalable billing.</p><a href="#">Contact sales</a></div>
-  </section>
-  <section class="faq">
-    <h2 style="font-size:30px">Questions?</h2>
-    <p>Our state-of-the-art support team is here to help you with any questions you may have about plans, billing cycles, refunds, taxes, invoices, payment methods, and anything else related to your subscription or account settings.</p>
-    <div class="wide"></div>
-    <p style="font-size:11px">Lorem ipsum dolor sit amet. Contact john doe at example.com</p>
-  </section>
+  <header>
+    <div class="wrap">
+      <a class="logo" href="#">Northbill</a>
+      <nav aria-label="Main">
+        <ul>
+          <li><a href="#">Product</a></li>
+          <li><a href="#">Docs</a></li>
+          <li><a href="#" aria-current="page">Pricing</a></li>
+          <li><a href="#">Sign in</a></li>
+        </ul>
+      </nav>
+    </div>
+  </header>
+
+  <main class="wrap">
+    <section class="intro">
```

The diff is cut at 140 lines; the full pages are linked above.

## Result

Automated checks: **6/17 → 17/17**.

## Reproduce

The numbers above come from one command in the Verified UI repo. It copies each page into its own folder with the shared stylesheet and runs the same engine you use.

```bash
git clone https://github.com/Dragoon0x/verified-ui && cd verified-ui
npm i -D playwright axe-core && npx playwright install chromium
node site/stories/measure.mjs --only ui-verify
```
