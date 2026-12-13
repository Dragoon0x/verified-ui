{
  const D = window.VUI, M = window.VUI_META || { skills: {}, scorecards: {} };
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  // Browser chrome follows the --bg token, so the theme color can never drift from the palette.
  const themeMeta = document.head.appendChild(Object.assign(document.createElement('meta'), { name: 'theme-color' }));
  const syncThemeColor = () => { themeMeta.content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(); };
  syncThemeColor(); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', syncThemeColor);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const byId = Object.fromEntries(D.skills.map(s => [s.id, s]));
  const group = Object.fromEntries(D.groups.map(g => [g.id, g]));
  const order = [...D.pages.map(p => p.id), ...D.groups.flatMap(g => D.skills.filter(s => s.g === g.id).map(s => s.id))];
  const titleOf = id => byId[id] ? byId[id].t : (D.pages.find(p => p.id === id) || {}).t;
  const N = { skills: D.skills.length, checks: D.checks.filter(c => c[0] !== 'Judge').length };
  const INSTALL = 'npx skills add Dragoon0x/verified-ui';
  const GH = 'https://github.com/Dragoon0x/verified-ui';
  const check = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
  const chev = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
  const arrowR = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5L10.5 8 6 12.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';

  // ---------- storage (per-viewer, optional) ----------
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
  const tried = new Set(store.get('vui-tried', []));
  function markTried(id) { if (!byId[id] || tried.has(id)) return; tried.add(id); store.set('vui-tried', [...tried]); const a = nav.querySelector(`[data-id="${id}"]`); if (a && !a.querySelector('.tried-dot')) a.insertAdjacentHTML('beforeend', '<span class="tried-dot" aria-hidden="true"></span><span class="sr"> (tried)</span>'); }

  // ---------- toast + announce ----------
  const toastEl = $('#site-toast'); let toastT;
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 1800); }
  async function copy(text, label = 'Copied') { try { await navigator.clipboard.writeText(text); toast(label); } catch { toast('Copy blocked here. Select the text instead'); } }
  const announce = msg => { const a = $('#announce'); a.textContent = ''; setTimeout(() => { a.textContent = msg; }, 50); };

  // ---------- nav ----------
  const nav = $('#nav');
  function buildNav() {
    let html = `<div class="nav-group"><button class="nav-title" type="button" aria-expanded="true"><span class="t">Get started</span>${chev}</button><div class="nav-body"><ul>${D.pages.map(p => `<li><a class="nav-link" href="#${p.id}" data-id="${p.id}">${p.t}</a></li>`).join('')}</ul></div></div>`;
    for (const g of D.groups) {
      const items = D.skills.filter(s => s.g === g.id);
      html += `<div class="nav-group"><button class="nav-title" type="button" aria-expanded="true"><span class="n">${g.n}</span><span class="t">${g.t}</span><span class="count">${items.length}</span>${chev}</button><div class="nav-body"><ul>${items.map(s => `<li><a class="nav-link" href="#${s.id}" data-id="${s.id}"><span>${s.t}</span>${tried.has(s.id) ? '<span class="tried-dot" aria-hidden="true"></span><span class="sr"> (tried)</span>' : ''}</a></li>`).join('')}</ul></div></div>`;
    }
    nav.innerHTML = html;
    nav.addEventListener('click', e => { const b = e.target.closest('.nav-title'); if (b) b.setAttribute('aria-expanded', String(b.getAttribute('aria-expanded') !== 'true')); });
  }

  // ---------- mobile drawer ----------
  const side = $('#side'), backdrop = $('#backdrop'), menuBtn = $('#menu-btn');
  const isDrawer = () => matchMedia('(max-width: 1023px)').matches;
  function openSide() { side.classList.add('open'); side.inert = false; backdrop.classList.add('on'); menuBtn.setAttribute('aria-expanded', 'true'); (side.querySelector('[aria-current="page"]') || side.querySelector('a')).focus(); }
  function closeSide(ret = true) { if (!side.classList.contains('open')) return; side.classList.remove('open'); backdrop.classList.remove('on'); menuBtn.setAttribute('aria-expanded', 'false'); syncInert(); if (ret) menuBtn.focus(); }
  function syncInert() { side.inert = isDrawer() && !side.classList.contains('open'); }
  menuBtn.addEventListener('click', openSide);
  $('#side-close').addEventListener('click', () => closeSide());
  backdrop.addEventListener('click', () => closeSide());
  matchMedia('(max-width: 1023px)').addEventListener('change', syncInert);
  {
    let x0 = null, dx = 0;
    side.addEventListener('pointerdown', e => { if (!side.classList.contains('open') || e.pointerType === 'mouse') return; x0 = e.clientX; dx = 0; side.style.transition = 'none'; });
    side.addEventListener('pointermove', e => { if (x0 === null) return; dx = Math.min(0, e.clientX - x0); side.style.transform = `translateX(${dx}px)`; });
    const end = () => { if (x0 === null) return; side.style.transition = ''; side.style.transform = ''; if (dx < -80) closeSide(false); x0 = null; };
    side.addEventListener('pointerup', end); side.addEventListener('pointercancel', end);
  }

  // ---------- shared bits ----------
  const page = $('#page'), main = $('#main'), toc = $('#toc');
  let cleanups = [];
  const onCleanup = fn => cleanups.push(fn);
  // wrap commands only between arguments; long URLs may break after / and =
  const shell = c => esc(c).split(' ').map(t => t.length > 28 ? t.replace(/([/=])/g, '$1<wbr>') : `<span class="nw">${t}</span>`).join(' ');
  const installBox = (cmd = INSTALL) => `<div class="install"><code><span>$ </span>${shell(cmd)}</code><button class="copy" type="button" data-copy="${esc(cmd)}">Copy</button></div>`;
  function pager(id) {
    const i = order.indexOf(id); const prev = order[i - 1], next = order[i + 1];
    return `<nav class="pager" aria-label="Previous and next">${prev ? `<a href="#${prev}"><span class="label">Previous</span><span class="t">${esc(titleOf(prev))}</span></a>` : ''}${next ? `<a class="next" href="#${next}"><span class="label">Next</span><span class="t">${esc(titleOf(next))}</span></a>` : ''}</nav><p class="pager-hint">Press [ and ] to move between pages.</p>`;
  }
  const wfRow = (w, hl) => `<div class="wf-row"><h3>${esc(w.t)}</h3><div class="muted" style="font-size:var(--fs-m)">${esc(w.line)}</div><div class="wf-steps">${w.steps.map((s, i) => `${i ? '<span class="sep" aria-hidden="true">→</span>' : ''}<a href="#${s}"${s === hl ? ' aria-current="step" style="background:var(--surface)"' : ''}><span class="i">${i + 1}</span>/${s}</a>`).join('')}</div></div>`;
  const sc = M.scorecards || {};
  const MAKER_X = 'https://x.com/0xDragoonLab';
  const maker = () => `<footer class="maker" aria-label="Maker"><div class="maker-who"><span class="label">Made by</span><p class="maker-name">Deep | Dragoon</p><p class="maker-role">Maker, builder and founder of Verified UI.</p></div><div class="maker-links"><a class="btn sm" href="${MAKER_X}" rel="me"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M18.9 2H22l-7.4 8.5L23.3 22h-6.8l-5.3-6.9L5 22H1.9l7.9-9.1L1.5 2h7l4.8 6.3L18.9 2zm-1.2 18h1.9L7.4 3.9H5.4L17.7 20z"/></svg>Follow @0xDragoonLab</a><a class="btn sm" href="${GH}">GitHub</a></div></footer>`;

  // ---------- overview ----------
  function overview() {
    const examples = ['the drawer jumps when I let go halfway', 'buttons feel dead when I click them', 'build a pricing page with a yearly toggle', 'our app feels slow, cut animations', 'make the table work on mobile', 'is this ready to merge?'];
    const t = M.tests;
    return `
      <section class="hero">
        <h1 tabindex="-1">UI skills that check their own work</h1>
        <p class="lede">${N.skills} skills for coding agents. Your agent builds the screen, renders it, measures it against ${N.checks} checks, looks at the screenshots and fixes what fails before it says done.</p>
        ${installBox()}
        <div class="stats">
          <a href="#problems"><b>${N.skills}</b> skills, each with a live example</a>
          <a href="#standard"><b>${N.checks}</b> measured checks + visual judge</a>
          ${t ? `<a href="#proof"><b>${t.pass}/${t.total}</b> engine tests passing</a>` : ''}
          <span><b>MIT</b> free, no tiers</span>
        </div>
        <p class="byline">Built by <a href="${MAKER_X}" rel="me">Deep | Dragoon</a>, maker and founder. Follow <a href="${MAKER_X}" rel="me">@0xDragoonLab</a> for updates.</p>
      </section>

      <section class="sec" aria-labelledby="h-router">
        <h2 class="sh" id="h-router">Describe the problem, see which skills run</h2>
        <p class="lede">Type what you would tell your agent. <code class="cmd">/ui-start</code> makes the same call, then always ends in <code class="cmd">/ui-verify</code>.</p>
        <div class="router" style="margin-top:16px">
          <div class="router-in"><label class="sr" for="router-q">Describe a UI task</label><input id="router-q" type="text" placeholder="e.g. the drawer jumps when I let go halfway" autocomplete="off" value="${esc(examples[0])}"></div>
          <div class="router-body"><div class="plan" id="router-plan" aria-live="polite"></div><div class="plan-why" id="router-why"></div><div class="chips">${examples.map(x => `<button class="chip" type="button" data-q="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>
        </div>
      </section>

      <section class="sec" aria-labelledby="h-loop">
        <h2 class="sh" id="h-loop">Watch the loop on a real page</h2>
        <p class="lede">The demo pricing page in the repo, from first build to ship. Every number is from its saved scorecards.</p>
        <div class="loop" style="margin-top:16px">
          <div class="loop-bar"><span class="label">Pricing page · 3 passes</span><button class="btn sm" type="button" id="loop-play">Play</button></div>
          <ol class="loop-track" id="loop-track">${[['01', 'Profile'], ['02', 'Build'], ['03', 'Verify'], ['04', 'Judge'], ['05', 'Ship']].map(([k, n], i) => `<li class="loop-node" data-n="${i}"><span class="k">${k}</span><strong>${n}</strong><span class="v"></span></li>`).join('')}</ol>
          <div class="loop-log" id="loop-log" aria-live="polite"></div>
        </div>
      </section>

      <section class="sec" aria-labelledby="h-proof">
        <h2 class="sh" id="h-proof">Before and after</h2>
        <p class="lede">Left: the page as agents usually write it. Right: the same page after the loop. Drag to compare.</p>
        <div id="proof" style="margin-top:16px"></div>
      </section>

      <section class="sec" aria-labelledby="h-skills">
        <h2 class="sh" id="h-skills">All ${N.skills} skills, grouped by stage</h2>
        <div class="progress" style="margin-top:16px"><div class="d-row-sb" style="display:flex;justify-content:space-between;gap:12px;font-size:var(--fs-m)"><span>Live examples you have tried</span><span class="mono" id="prog-n">${tried.size}/${N.skills}</span></div><div class="progress-bar" aria-hidden="true"><span id="prog-bar" style="transform:scaleX(${tried.size / N.skills})"></span></div></div>
        <div class="cat" style="margin-top:32px">${D.groups.map(g => { const items = D.skills.filter(s => s.g === g.id); return `<section class="cat-sec" aria-labelledby="cat-${g.id}"><div class="cat-head"><span class="n">${g.n}</span><h3 id="cat-${g.id}">${g.t}</h3><span class="count">${items.length} skills</span></div><p class="muted" style="font-size:var(--fs-m)">${esc(g.line)}</p><div class="cat-rows">${items.map(s => `<a class="cat-row" href="#${s.id}"><span><span class="t">${esc(s.t)}${tried.has(s.id) ? '<span class="tried">tried</span>' : ''}</span><span class="d">${esc(s.line)}</span></span>${arrowR}</a>`).join('')}</div></section>`; }).join('')}</div>
      </section>

      <section class="sec" aria-labelledby="h-wf">
        <h2 class="sh" id="h-wf">Workflows</h2>
        <div class="wf">${D.workflows.slice(0, 3).map(w => wfRow(w)).join('')}</div>
        <div style="margin-top:16px"><a class="btn" href="#workflows">All ${D.workflows.length} workflows</a></div>
      </section>`;
  }
  function playLoop() {
    const nodes = $$('.loop-node'), log = $('#loop-log'); if (!nodes.length) return;
    const b = sc.demoBefore || {}, a = sc.demoAfter || {};
    const j = a.judge ? (Object.values(a.judge).reduce((x, y) => x + y, 0) / Object.values(a.judge).length).toFixed(1) : '4+';
    const steps = [
      [0, '', 'design.md', 'profile: precise-saas preset written to design.md'],
      [1, '', 'page built', 'build: pricing page with 3 plans, toggle and FAQ'],
      [2, 'bad', `${b.passed}/${b.total} FAIL`, `verify pass 1: ${b.passed} of ${b.total} checks, ${b.total - b.passed} failing, ranked by impact`],
      [1, '', 'fixing', 'build: fixes contrast, overflow, tap targets, type, spacing, motion, AI tells'],
      [2, 'ok', 'checks pass', 'verify pass 2: automated checks pass'],
      [3, 'bad', 'alignment 3', 'judge: third plan price sits 21 px lower than the other two'],
      [1, '', 'aligned', 'build: price rows aligned across cards'],
      [2, 'ok', `${a.passed}/${a.total} PASS`, `verify pass 3: ${a.passed} of ${a.total} checks`],
      [3, 'ok', `avg ${j}`, `judge: every screen 4 or higher, average ${j}`],
      [4, 'ok', 'SHIP', 'ship: fresh scorecard, verdict SHIP'],
    ];
    nodes.forEach(n => { n.className = 'loop-node'; $('.v', n).textContent = ''; }); log.innerHTML = '';
    const show = (s) => { const [i, cls, v, line] = s; nodes.forEach(n => n.classList.remove('on')); const n = nodes[i]; n.classList.add('on'); n.classList.remove('ok', 'bad'); if (cls) n.classList.add(cls); $('.v', n).textContent = v; log.insertAdjacentHTML('beforeend', `<div class="${cls}">${esc(line)}</div>`); if (log.children.length > 4) log.firstElementChild.remove(); };
    if (RM.matches) { steps.forEach(show); return; }
    const ids = steps.map((s, k) => setTimeout(() => show(s), k * 700));
    onCleanup(() => ids.forEach(clearTimeout));
  }

  // ---------- simple pages ----------
  function installPage() {
    return `<div class="skill-head"><h1 class="ph" tabindex="-1">Install</h1><p class="lede">One command adds all ${N.skills} skills. Tested with Claude Code, Cursor, Codex and Gemini CLI: the skills CLI installs one copy to .agents/skills and links each agent to it.</p></div>
      <section class="sec"><h2 class="sh">Add the skills</h2>${installBox()}</section>
      <section class="sec"><h2 class="sh">Enable verification</h2><p class="lede">Verification renders your pages in Chromium. Run this once per project.</p><div style="margin-top:16px">${installBox('npm i -D playwright axe-core && npx playwright install chromium')}</div></section>
      <section class="sec"><h2 class="sh">Run the engines from npm</h2><p class="lede">The skills run these for you. You can also run them yourself, with no skills installed: they use the playwright in your project.</p><div class="table-wrap cmd-table" role="region" aria-label="Engine commands" tabindex="0" style="margin-top:16px"><table><thead><tr><th scope="col">Command</th><th scope="col">Does</th></tr></thead><tbody>
        <tr><td><code>${shell('npx verified-ui verify --url http://localhost:3000 --routes /,/pricing')}</code></td><td>Renders each route at 375, 768 and 1440 px and runs the ${N.checks} checks, including a layout-shift pass on slow 4G with 4× CPU</td></tr>
        <tr><td><code>${shell('npx verified-ui shift --url http://localhost:3000 --routes /pricing --label before')}</code></td><td>Records layout shifts on a throttled phone with video, the culprit and the cause; add <code>--compare</code> to prove a fix</td></tr>
        <tr><td><code>${shell('npx verified-ui frames --url http://localhost:3000 --route /board --steps drag.json')}</code></td><td>Counts dropped frames during an interaction at 4× CPU and splits the cost into layout, style and script</td></tr>
        <tr><td><code>${shell('npx verified-ui stress-data --fields name:person,amount:money --rows 1000')}</code></td><td>Writes a worst-case content fixture: long names, huge and foreign amounts, invalid dates, RTL text</td></tr>
        <tr><td><code>${shell('npx verified-ui doctor')}</code></td><td>Checks that this project can run the engines and says what to install</td></tr>
      </tbody></table></div></section>
      <section class="sec"><h2 class="sh">Connect Kinetiq for motion</h2><p class="lede">The motion skills install tested components from the Kinetiq registry instead of improvising springs.</p><div style="margin-top:16px">${installBox('npx shadcn@latest registry add @kinetiq=https://www.kinetiqui.com/r/{name}.json')}</div></section>
      <section class="sec"><h2 class="sh">First run</h2><ul class="list-rows">
        <li>${check}<span>Ask your agent for anything UI, or start with <code>/ui-start</code>.</span></li>
        <li>${check}<span><code>/ui-profile</code> writes <code>design.md</code> from your code on the first run.</span></li>
        <li>${check}<span>Scorecards land in <code>.verified-ui/latest.md</code>, ranked fixes first. Add <code>.verified-ui/</code> to <code>.gitignore</code>.</span></li>
        <li>${check}<span>Dark theme? Verify again with <code>--color-scheme dark</code> or <code>--html-attr class=dark</code>.</span></li>
      </ul></section>${pager('install')}`;
  }
  function workflowsPage() {
    return `<div class="skill-head"><h1 class="ph" tabindex="-1">Workflows</h1><p class="lede">Sequences <code class="cmd">/ui-start</code> runs when a request matches. Each one ends in verification.</p></div><div class="wf sec">${D.workflows.map(w => wfRow(w)).join('')}</div>${pager('workflows')}`;
  }
  function standardPage() {
    return `<div class="skill-head"><h1 class="ph" tabindex="-1">The standard</h1><p class="lede">${N.checks} checks measured on the rendered page or the source, at 375, 768 and 1440 px, in light and dark, then a visual judge. Same rules for every route, width and pass.</p></div>
      <div class="sec table-wrap" role="region" aria-label="The Verified UI standard" tabindex="0"><table><thead><tr><th scope="col">#</th><th scope="col">Area</th><th scope="col">Check</th><th scope="col">Pass</th></tr></thead><tbody>${D.checks.map((r, i) => `<tr><td class="mono muted">${r[0] === 'Judge' ? '·' : i + 1}</td><td class="muted">${r[0]}</td><td>${r[1]}</td><td class="mono" style="font-size:var(--fs-s)">${r[2]}</td></tr>`).join('')}</tbody></table></div>
      <p class="lede">Each check is proven by a fixture page that must fail it. <a href="#proof">See the test results</a>.</p>${pager('standard')}`;
  }
  function problemsPage() {
    return `<div class="skill-head"><h1 class="ph" tabindex="-1">Find by problem</h1><p class="lede">Every request the skills are built for, grouped by stage. Filter by what you are seeing and open the skill that fixes it.</p></div>
      <div class="sec"><label class="filter"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10.5 10.5L14 14" stroke="currentColor" stroke-width="1.5"/></svg><span class="sr">Filter problems</span><input id="pf" type="text" placeholder="drawer, slow, contrast, mobile…" autocomplete="off"></label><p class="label" id="pcount" aria-live="polite" style="margin-top:12px"></p></div>
      <div id="plist" class="cat" style="margin-top:24px"></div>${pager('problems')}`;
  }
  function drawProblems(q = '') {
    const ql = q.trim().toLowerCase(); let n = 0;
    const hl = t => { if (!ql) return esc(t); const i = t.toLowerCase().indexOf(ql); return i < 0 ? esc(t) : esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + ql.length)) + '</mark>' + esc(t.slice(i + ql.length)); };
    const html = D.groups.map(g => {
      const rows = D.skills.filter(s => s.g === g.id).flatMap(s => s.req.map(r => [r, s])).filter(([r, s]) => !ql || (r + ' ' + s.t + ' ' + s.id).toLowerCase().includes(ql));
      n += rows.length; if (!rows.length) return '';
      return `<section class="prob-sec" aria-labelledby="pg-${g.id}"><div class="cat-head"><span class="n">${g.n}</span><h3 id="pg-${g.id}">${g.t}</h3><span class="count">${rows.length}</span></div><div class="prob-rows">${rows.map(([r, s]) => `<a class="prob-row" href="#${s.id}"><span>${hl(r)}</span><code>/${s.id}</code></a>`).join('')}</div></section>`;
    }).join('');
    $('#plist').innerHTML = html || `<div class="when"><strong>Nothing matches “${esc(q)}”</strong><span class="muted" style="font-size:var(--fs-m)">Try a symptom like “jumps”, “slow” or “mobile”, or ask <code class="cmd">/ui-start</code>: it routes any request.</span></div>`;
    $('#pcount').textContent = `${n} request${n === 1 ? '' : 's'}${ql ? ` matching “${q.trim()}”` : ''}`;
  }
  function proofPage() {
    const t = M.tests, b = sc.demoBefore, a = sc.demoAfter, s = sc.site, sd = sc.siteDark;
    const card = (k, v, d) => `<div class="proof-card"><span class="label">${k}</span><strong>${v}</strong><span class="muted" style="font-size:var(--fs-m)">${d}</span></div>`;
    return `<div class="skill-head"><h1 class="ph" tabindex="-1">Proof</h1><p class="lede">Claims you can check. The engine is tested against pages built to break each rule, and this site passes its own standard.</p></div>
      <div class="proof-cards sec">
        ${t ? card('Engine tests', `${t.pass}/${t.total}`, `Fixtures, judge, profile and skill lint · run ${esc(t.run)} UTC`) : ''}
        ${b && a ? card('Demo page', `${b.passed} → ${a.passed} of ${a.total}`, `Verdict ${b.verdict} → ${a.verdict} after 3 passes`) : ''}
        ${s ? card('This site', `${s.passed}/${s.total}${sd ? ' · dark ' + sd.passed + '/' + sd.total : ''}`, `Verdict ${s.verdict}${sd ? ' in light and dark' : ''}, every route`) : ''}
      </div>
      ${t ? `<section class="sec"><h2 class="sh">Test results</h2><div class="table-wrap" role="region" aria-label="Test results" tabindex="0"><table><thead><tr><th scope="col">Group</th><th scope="col">Test</th><th scope="col">Result</th></tr></thead><tbody>${t.rows.map(r => `<tr><td class="muted">${r[0]}</td><td>${esc(r[1])}</td><td><span class="tag ${r[2] === 'PASS' ? 'pass' : 'fail'}">${r[2]}</span></td></tr>`).join('')}</tbody></table></div><p class="lede">Run them yourself: <code>node tests/run.mjs</code>.</p></section>` : ''}
      ${pager('proof')}`;
  }

  // ---------- stories: the same request, without and with the skill, measured by the same engine ----------
  const ST = (M.stories && M.stories.stories) || {};
  const trim = (t, n) => (t.length > n ? t.slice(0, n - 1) + '…' : t);
  function scoreBox(label, m, kind) {
    if (!m) return '';
    const ok = m.passed === m.total;
    return `<div class="story-score-box ${kind}"><span class="label">${label}</span><strong class="num">${m.passed}/${m.total}</strong><span class="tag ${ok ? 'pass' : 'fail'}">${ok ? 'PASS' : 'FAIL'}</span>${m.cls !== undefined ? `<span class="muted story-cls">CLS ${Number(m.cls).toFixed(2)}</span>` : ''}</div>`;
  }
  function storySection(s) {
    const st = ST[s.id]; if (!st || !st.measured || !st.measured.before || !st.measured.after) return '';
    const b = st.measured.before, a = st.measured.after, base = `stories/${s.id}`;
    const vids = b.video && a.video ? `<div class="story-videos">${[['Before', b], ['After', a]].map(([l, m]) => `<figure class="story-video"><figcaption><strong>${l}</strong> · slow 4G, 4× CPU · CLS ${Number(m.cls).toFixed(2)}${m.culprits && m.culprits[0] ? ` · ${esc(trim(m.culprits[0].culprit, 40))}` : ''}</figcaption><video src="${base}/${m.video}"${m.poster ? ` poster="${base}/${m.poster}"` : ''} width="375" height="812" controls muted playsinline preload="none"></video></figure>`).join('')}</div>
      <div class="story-tools"><button class="btn sm" type="button" data-story-play>Play both at 0.25×</button><span class="muted story-note">Orange box: where an element was. Red box: where it landed.</span></div>` : '';
    return `<section class="sec story" id="s-story" aria-labelledby="h-story">
      <h2 class="sh" id="h-story">What it changed</h2>
      <p class="lede">The same request twice: once as an agent ships it without the skill, once with it. Both pages are real, both measured by the same engine.</p>
      <div class="story-req"><span class="story-prompt" aria-hidden="true">›</span><code class="cmd">/${s.id}</code><span>${esc(st.request)}</span></div>
      <div class="story-scores">${scoreBox('Without the skill', b, 'before')}<span class="story-arrow" aria-hidden="true">→</span>${scoreBox('With the skill', a, 'after')}</div>
      ${vids}
      <div class="story-view" data-mode="both">
        <div class="story-tools"><div class="seg" role="group" aria-label="Show which page"><button type="button" data-story-mode="both" aria-pressed="true">Both</button><button type="button" data-story-mode="before" aria-pressed="false">Before</button><button type="button" data-story-mode="after" aria-pressed="false">After</button></div><span class="muted story-note">Live pages: tab, click and resize them.</span></div>
        <div class="story-frames">${[['before', 'Before', b], ['after', 'After', a]].map(([k, l, m]) => `<figure class="story-frame ${k}"><figcaption><strong>${l}</strong> · ${m.passed}/${m.total} checks<a href="${base}/${k}.html" target="_blank" rel="noopener">Open page</a></figcaption><iframe src="${base}/${k}.html" title="${l}: ${esc(st.request)}" loading="lazy"${m.failing.some(f => f.id === 'runtime') ? ' sandbox="allow-same-origin"' : ''}></iframe>${m.failing.some(f => f.id === 'runtime') ? '<p class="muted story-note">This page throws on load, so scripts are off here. Open page runs it.</p>' : ''}</figure>`).join('')}</div>
      </div>
      ${b.failing.length ? `<h3 class="story-h">What the engine caught before</h3><ul class="story-fails">${b.failing.map(f => `<li><span class="tag fail">FAIL</span><div class="story-fail"><strong>${esc(f.area)}</strong> · ${esc(f.rule)}${f.first ? `<code class="story-first">${esc(trim(f.first, 110))}</code>` : ''}</div></li>`).join('')}</ul>` : ''}
      <h3 class="story-h">Exact changes</h3>
      <div class="table-wrap story-changes" role="region" aria-label="Exact changes" tabindex="0"><table><thead><tr><th scope="col">What</th><th scope="col">Before</th><th scope="col">After</th></tr></thead><tbody>${st.changes.map(c => `<tr><td>${esc(c[0])}</td><td class="muted">${esc(c[1])}</td><td>${esc(c[2])}</td></tr>`).join('')}</tbody></table></div>
      <ul class="story-cards">${st.changes.map(c => `<li><strong>${esc(c[0])}</strong><dl><dt>Before</dt><dd class="muted">${esc(c[1])}</dd><dt>After</dt><dd>${esc(c[2])}</dd></dl></li>`).join('')}</ul>
      <p class="muted story-repro">Measure it yourself: clone the repo and run <code>node site/stories/measure.mjs --only ${esc(s.id)}</code>. The skill carries this story as <a href="${GH}/blob/main/skills/${esc(s.id)}/references/example.md"><code>references/example.md</code></a>.</p>
    </section>`;
  }
  function storiesPage() {
    const rows = D.skills.filter(s => ST[s.id] && ST[s.id].measured && ST[s.id].measured.before && ST[s.id].measured.after);
    const tot = rows.reduce((acc, s) => { const m = ST[s.id].measured; acc.b += m.before.passed; acc.a += m.after.passed; acc.t += m.after.total; return acc; }, { b: 0, a: 0, t: 0 });
    return `<div class="skill-head"><h1 class="ph" tabindex="-1">Before and after</h1><p class="lede">${rows.length} stories, one per skill. Each is a real page an agent ships without the skill and the same page built with it, both measured by the engine. Together they go from ${tot.b} to ${tot.a} of ${tot.t} checks.</p></div>
      <div class="sec table-wrap stories-table" role="region" aria-label="Every before and after story" tabindex="0"><table><thead><tr><th scope="col">Skill</th><th scope="col">Request</th><th scope="col" class="num">Before</th><th scope="col" class="num">After</th></tr></thead><tbody>${rows.map(s => { const m = ST[s.id].measured; return `<tr><td><a class="row-link" href="#${s.id}">${esc(s.t)}</a><span class="muted st-req">${esc(ST[s.id].request)}</span></td><td class="muted">${esc(ST[s.id].request)}</td><td class="num"><span class="tag ${m.before.passed === m.before.total ? 'pass' : 'fail'}">${m.before.passed}/${m.before.total}</span></td><td class="num"><span class="tag ${m.after.passed === m.after.total ? 'pass' : 'fail'}">${m.after.passed}/${m.after.total}</span></td></tr>`; }).join('')}</tbody></table></div>
      ${pager('stories')}`;
  }

  // ---------- skill page ----------
  function skillPage(s) {
    const g = group[s.g], gi = D.skills.filter(x => x.g === s.g), m = M.skills[s.id] || {};
    const parts = D.workflows.filter(w => w.steps.includes(s.id));
    return `
      <div class="skill-head">
        <div class="crumb"><a href="#overview">Skills</a><span aria-hidden="true">/</span><span>${g.n} ${g.t}</span><span aria-hidden="true">·</span><span>${gi.indexOf(s) + 1} of ${gi.length}</span></div>
        <h1 class="ph" tabindex="-1">${esc(s.t)}</h1>
        <p class="lede">${esc(s.line)}</p>
        <div class="skill-cmd"><span class="pill">/${s.id}</span><button class="btn sm" type="button" data-copy="/${s.id} ">Copy command</button><button class="btn sm" type="button" data-copylink>Copy link</button></div>
      </div>
      <section class="demo" id="s-demo" aria-label="Live example">
        <div class="demo-bar"><span class="label"><span class="dot" aria-hidden="true"></span>Live example</span>
          <div class="demo-tools"><div class="seg" role="group" aria-label="Playback speed"><button type="button" data-speed="1" aria-pressed="true">1×</button><button type="button" data-speed="0.25" aria-pressed="false">0.25×</button></div><button class="btn sm" type="button" id="demo-rm" aria-pressed="false">Reduced motion</button><button class="btn sm" type="button" id="demo-reset">Reset</button></div></div>
        <div class="demo-stage" id="stage"></div>
        <div class="demo-note" id="demo-note"></div>
      </section>
      ${storySection(s)}
      <section class="sec when" id="s-when" aria-labelledby="h-when">
        <h2 class="sh" id="h-when">Reach for it when</h2>
        <p class="when-text">${esc(m.when || s.line)}</p>
        <div class="when-grid">
          <div><span class="label">Runs well with</span><div class="chips">${s.rel.map(r => `<a class="chip" href="#${r}"><code>/${r}</code>${esc(byId[r].t)}</a>`).join('')}</div></div>
          <div><span class="label">In workflows</span>${parts.length ? `<div class="chips">${parts.map(w => `<a class="chip" href="#workflows">${esc(w.t)} · step ${w.steps.indexOf(s.id) + 1} of ${w.steps.length}</a>`).join('')}</div>` : '<span class="muted" style="font-size:var(--fs-m)">Use it on its own or through <code class="cmd">/ui-start</code>.</span>'}</div>
        </div>
      </section>
      <section class="sec" id="s-try" aria-labelledby="h-try"><h2 class="sh" id="h-try">Try saying</h2><div class="chips">${s.req.map(r => `<button class="chip" type="button" data-copy="/${s.id} ${esc(r)}"><code>/${s.id}</code>${esc(r)}</button>`).join('')}</div></section>
      <div class="cols sec" id="s-does">
        <section aria-labelledby="h-does"><h2 class="sh" id="h-does">How it works</h2><ul class="list-rows">${s.does.map(d => `<li>${check}<span>${esc(d)}</span></li>`).join('')}</ul></section>
        <section aria-labelledby="h-pass"><h2 class="sh" id="h-pass">Must pass before done</h2><ul class="list-rows">${s.checks.map(c => `<li>${check}<span>${esc(c)}</span></li>`).join('')}<li>${check}<span>Ends in <a href="#ui-verify">/ui-verify</a> with a PASS verdict</span></li></ul></section>
      </div>
      <section class="sec" id="s-file" aria-labelledby="h-file">
        <h2 class="sh" id="h-file">The skill file</h2>
        <p class="lede">Exactly what your agent reads. ${m.lines ? `${m.lines} lines` : ''}${m.files && m.files.length > 1 ? `, plus ${m.files.length - 1} supporting file${m.files.length > 2 ? 's' : ''}` : ''}.</p>
        <div class="file" style="margin-top:16px">
          <div class="file-bar"><span class="label">skills/${s.id}/SKILL.md</span><div class="demo-tools"><button class="btn sm" type="button" id="file-copy">Copy file</button><a class="btn sm" href="${GH}/blob/main/skills/${s.id}/SKILL.md">View on GitHub</a></div></div>
          ${m.files && m.files.length > 1 ? `<div class="file-files">${m.files.map(f => f === 'SKILL.md' ? `<span>${esc(f)}</span>` : `<a href="${GH}/blob/main/skills/${s.id}/${esc(f)}">${esc(f)}</a>`).join('')}</div>` : ''}
          <div class="md" id="md" aria-busy="true"><p class="muted">Loading the skill file…</p></div>
          <div class="file-foot"><button class="btn sm" type="button" id="md-toggle" aria-expanded="false" aria-controls="md">Show the whole file</button></div>
        </div>
      </section>
      ${pager(s.id)}`;
  }
  const TOC = [['s-demo', 'Live example'], ['s-story', 'What it changed'], ['s-when', 'Reach for it when'], ['s-try', 'Try saying'], ['s-does', 'How it works'], ['s-file', 'The skill file']];
  function buildToc() {
    const items = TOC.filter(([id]) => document.getElementById(id));
    toc.innerHTML = `<p class="label" style="margin-bottom:8px">On this page</p><ul>${items.map(([id, t]) => `<li><a href="#" data-jump="${id}">${t}</a></li>`).join('')}</ul>`;
    const io = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) $$('a', toc).forEach(a => a.classList.toggle('on', a.dataset.jump === e.target.id)); }); }, { rootMargin: '-30% 0px -60% 0px' });
    items.forEach(([id]) => { const el = document.getElementById(id); el && io.observe(el); });
    onCleanup(() => io.disconnect());
  }

  // ---------- markdown (escaped first, then a small safe subset) ----------
  function inline(t) {
    return esc(t).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\[([^\]]+)\]\(((?:https?:\/\/|#)[^)\s]+)\)/g, '<a href="$2">$1</a>');
  }
  function md(src) {
    const lines = src.replace(/^---\n[\s\S]*?\n---\n/, '').split('\n'); const out = []; let i = 0;
    while (i < lines.length) {
      const l = lines[i];
      if (/^```/.test(l)) { const buf = []; i++; while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]); i++; out.push(`<pre tabindex="0" aria-label="Code block"><code>${esc(buf.join('\n'))}</code></pre>`); continue; }
      if (/^\|/.test(l)) { const rows = []; while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]); const cells = r => r.replace(/^\||\|$/g, '').split('|').map(c => c.trim()); const body = rows.filter((r, k) => k !== 1 || !/^\|[\s:|-]+\|$/.test(r)); out.push(`<div class="tbl" tabindex="0" role="region" aria-label="Table"><table><thead><tr>${cells(body[0]).map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${body.slice(1).map(r => `<tr>${cells(r).map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`); continue; }
      const h = l.match(/^(#{1,3}) (.*)/); if (h) { out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`); i++; continue; }
      if (/^\s*- /.test(l)) { const items = []; while (i < lines.length && /^\s*- /.test(lines[i])) items.push(lines[i++].replace(/^\s*- /, '')); out.push(`<ul>${items.map(x => `<li>${inline(x)}</li>`).join('')}</ul>`); continue; }
      if (/^\d+\. /.test(l)) { const items = []; while (i < lines.length && /^\d+\. /.test(lines[i])) items.push(lines[i++].replace(/^\d+\. /, '')); out.push(`<ol>${items.map(x => `<li>${inline(x)}</li>`).join('')}</ol>`); continue; }
      if (!l.trim()) { i++; continue; }
      const buf = []; while (i < lines.length && lines[i].trim() && !/^(```|\||#{1,3} |\s*- |\d+\. )/.test(lines[i])) buf.push(lines[i++]); out.push(`<p>${inline(buf.join(' '))}</p>`);
    }
    return out.join('');
  }
  let filesP = null;
  const loadFiles = () => (filesP ||= fetch('skills.json').then(r => r.json()).catch(() => null));

  // ---------- live example ----------
  let demoState = { speed: 1, rm: false };
  function mountDemo(id) {
    const stage = $('#stage'); if (!stage) return;
    if (stage.__cleanup) { try { stage.__cleanup(); } catch {} stage.__cleanup = null; }
    stage.innerHTML = '';
    if (window.VD) window.VD.state.speed = demoState.speed;
    stage.classList.toggle('rm', demoState.rm);
    const fn = window.DEMOS && window.DEMOS[id];
    if (!fn) { stage.textContent = 'Example unavailable.'; return; }
    const rm = RM.matches || demoState.rm;
    const res = fn(stage, { rm, toast }) || {};
    stage.__cleanup = res.cleanup || null;
    const bits = [res.note || 'Interactive. Built with the same rules the skill gives your agent.'];
    if (demoState.speed !== 1) bits.push('Playing at 0.25× speed.');
    if (rm) bits.push(RM.matches && !demoState.rm ? 'Your system asks for reduced motion, so movement is replaced with fades.' : 'Reduced motion preview: movement is replaced with fades.');
    $('#demo-note').textContent = bits.join(' ');
  }

  // ---------- router demo ----------
  function routeQuery(q) {
    const stop = new Set(['the', 'a', 'an', 'i', 'my', 'our', 'is', 'it', 'to', 'when', 'go', 'let', 'and', 'with', 'of', 'on', 'in', 'for', 'this', 'me', 'make', 'feel', 'feels', 'add', 'build', 'we', 'are', 'be', 'too', 'so', 'how', 'do', 'what', 'all', 'page']);
    const terms = (q.toLowerCase().match(/[a-z0-9]+/g) || []).filter(w => !stop.has(w) && w.length > 1);
    const scored = D.skills.filter(s => s.id !== 'ui-verify' && s.id !== 'ui-start').map(s => {
      const reqs = s.req.join(' ').toLowerCase(); const hay = reqs + ' ' + s.t.toLowerCase() + ' ' + s.line.toLowerCase() + ' ' + s.id.replace('ui-', '') + ' ' + ((M.skills[s.id] || {}).when || '').toLowerCase();
      let score = 0, title = false; const hit = [];
      for (const t of terms) { const stem = t.length > 4 ? t.slice(0, -1) : t; if (hay.includes(stem)) { score += reqs.includes(stem) ? 3 : 1; hit.push(t); } if (s.t.toLowerCase().includes(stem)) { score += 2; title = true; } }
      return { s, score, hit, title };
    }).filter(x => x.score > 0).sort((a, b) => b.score - a.score);
    if (!scored.length) return null;
    const lead = scored[0];
    return { lead, sec: scored.slice(1).filter(x => x.score >= lead.score * 0.6 || x.title).slice(0, 2) };
  }
  function renderRoute(q) {
    const plan = $('#router-plan'), why = $('#router-why'); if (!plan) return;
    const r = routeQuery(q);
    const link = (id, lead) => `<a class="${lead ? 'lead' : ''}" href="#${id}">/${id}</a>`;
    if (!r) { plan.innerHTML = `<span class="step">${link('ui-start', true)}</span><span class="arrow" aria-hidden="true">→</span><span class="step">${link('ui-verify')}</span>`; why.innerHTML = 'No direct match, so <code class="cmd">/ui-start</code> reads the project and asks one question.'; return; }
    const ids = [r.lead.s.id, ...r.sec.map(x => x.s.id), 'ui-verify'];
    plan.innerHTML = ids.map((id, i) => `${i ? '<span class="arrow" aria-hidden="true">→</span>' : ''}<span class="step">${link(id, i === 0)}</span>`).join('');
    why.textContent = `Matched on: ${[...new Set(r.lead.hit)].join(', ')}. ${r.lead.s.line}`;
    if (!RM.matches) $$('.step', plan).forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 180, delay: i * 40, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' }));
  }

  // ---------- render ----------
  let first = true;
  function render() {
    const id = (location.hash || '#overview').slice(1);
    const s = byId[id]; const cur = s || D.pages.some(p => p.id === id) ? id : 'overview';
    cleanups.forEach(f => { try { f(); } catch {} }); cleanups = [];
    const st = $('#stage'); if (st && st.__cleanup) { try { st.__cleanup(); } catch {} }
    page.innerHTML = (s ? skillPage(s) : ({ install: installPage, workflows: workflowsPage, standard: standardPage, problems: problemsPage, proof: proofPage, stories: storiesPage }[cur] || overview)()) + maker();
    main.classList.toggle('has-toc', !!s); toc.innerHTML = '';
    document.title = cur === 'overview' ? 'Verified UI · UI skills that check their own work' : `${titleOf(cur)} · Verified UI`;
    $$('.nav-link', nav).forEach(a => a.removeAttribute('aria-current'));
    const act = nav.querySelector(`[data-id="${cur}"]`); if (act) act.setAttribute('aria-current', 'page');
    if (s) {
      mountDemo(s.id); buildToc();
      const sv = $('.story-view');
      if (sv) sv.addEventListener('click', e => { const b = e.target.closest('[data-story-mode]'); if (!b) return; sv.dataset.mode = b.dataset.storyMode; $$('[data-story-mode]', sv).forEach(x => x.setAttribute('aria-pressed', String(x === b))); announce(`Showing ${b.textContent.toLowerCase()}`); });
      const pb = $('[data-story-play]');
      if (pb) pb.addEventListener('click', () => $$('.story-video video').forEach(v => { v.pause(); v.currentTime = 0; v.playbackRate = demoState.rm ? 1 : 0.25; v.play().catch(() => {}); }));
      const stage = $('#stage'); const mark = () => markTried(s.id);
      stage.addEventListener('pointerdown', mark, { once: true }); stage.addEventListener('keydown', mark, { once: true });
      $('#demo-reset').addEventListener('click', () => mountDemo(s.id));
      $('#demo-rm').setAttribute('aria-pressed', String(demoState.rm));
      $$('[data-speed]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.speed === demoState.speed)));
      loadFiles().then(files => {
        const el = $('#md'); if (!el || !byId[id] || location.hash.slice(1) !== s.id && location.hash) return;
        if (!files || !files[s.id]) { el.innerHTML = `<p class="muted">The file could not be loaded here. <a href="${GH}/blob/main/skills/${s.id}/SKILL.md">Read it on GitHub</a>.</p>`; el.removeAttribute('aria-busy'); return; }
        el.innerHTML = md(files[s.id]); el.removeAttribute('aria-busy');
      });
    }
    if (cur === 'overview') {
      const q = $('#router-q'); renderRoute(q.value);
      q.addEventListener('input', () => renderRoute(q.value));
      $$('[data-q]', page).forEach(b => b.addEventListener('click', () => { q.value = b.dataset.q; renderRoute(q.value); }));
      if (window.DEMOS && window.DEMOS.__proof) window.DEMOS.__proof($('#proof'), { rm: RM.matches, toast });
      $('#loop-play').addEventListener('click', e => { cleanups.forEach(f => f()); cleanups = []; playLoop(); e.currentTarget.textContent = 'Replay'; });
      const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io.disconnect(); playLoop(); $('#loop-play').textContent = 'Replay'; } }, { threshold: 0.5 });
      io.observe($('#loop-track')); onCleanup(() => io.disconnect());
    }
    if (cur === 'problems') { const f = $('#pf'); drawProblems(''); f.addEventListener('input', () => drawProblems(f.value)); }
    closeSide(false);
    if (!first) {
      window.scrollTo(0, 0);
      const h = page.querySelector('h1'); h && h.focus({ preventScroll: true });
      announce(`${titleOf(cur)} page`);
      if (!RM.matches) page.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    }
    first = false;
    try { if (s) { const rec = JSON.parse(sessionStorage.getItem('vui-recent') || '[]').filter(x => x !== s.id); rec.unshift(s.id); sessionStorage.setItem('vui-recent', JSON.stringify(rec.slice(0, 5))); } } catch {}
  }

  // ---------- global events ----------
  document.addEventListener('click', e => {
    const c = e.target.closest('[data-copy]'); if (c) copy(c.dataset.copy, c.dataset.copy.startsWith('/') ? 'Command copied' : 'Copied');
    if (e.target.closest('[data-copylink]')) copy(location.href, 'Link copied');
    const j = e.target.closest('[data-jump]'); if (j) { e.preventDefault(); const t = document.getElementById(j.dataset.jump); t && t.scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'start' }); }
    const sp = e.target.closest('[data-speed]'); if (sp) { demoState.speed = +sp.dataset.speed; $$('[data-speed]').forEach(b => b.setAttribute('aria-pressed', String(b === sp))); const id = location.hash.slice(1); byId[id] && mountDemo(id); }
    if (e.target.closest('#demo-rm')) { demoState.rm = !demoState.rm; $('#demo-rm').setAttribute('aria-pressed', String(demoState.rm)); const id = location.hash.slice(1); byId[id] && mountDemo(id); }
    if (e.target.closest('#md-toggle')) { const m = $('#md'), b = $('#md-toggle'); const open = !m.classList.contains('open'); m.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open)); b.textContent = open ? 'Collapse' : 'Show the whole file'; }
    if (e.target.closest('#file-copy')) { const id = location.hash.slice(1); loadFiles().then(f => f && f[id] ? copy(f[id], 'Skill file copied') : toast('File not loaded')); }
  });
  window.addEventListener('hashchange', render);

  // ---------- command palette ----------
  const cmdk = $('#cmdk'), cin = $('#cmdk-input'), clist = $('#cmdk-list');
  let items = [], sel = 0, lastFocus = null;
  const entries = [...D.pages.map(p => ({ id: p.id, t: p.t, sub: 'Page', g: 'Pages', hay: p.t })), ...D.skills.map(s => ({ id: s.id, t: s.t, sub: '/' + s.id, g: `${group[s.g].n} ${group[s.g].t}`, req: s.req.join(' ').toLowerCase(), hay: [s.t, s.id, s.line, (M.skills[s.id] || {}).when || ''].join(' ') }))];
  function fuzzy(text, q) { const t = text.toLowerCase(); let i = 0; const idx = []; for (const ch of q) { const j = t.indexOf(ch, i); if (j < 0) return null; idx.push(j); i = j + 1; } return idx; }
  function hlk(text, idx) { if (!idx) return esc(text); const set = new Set(idx); return [...text].map((c, i) => set.has(i) ? `<mark>${esc(c)}</mark>` : esc(c)).join(''); }
  function filter() {
    const q = cin.value.trim().toLowerCase(); let res;
    if (!q) {
      let rec = []; try { rec = JSON.parse(sessionStorage.getItem('vui-recent') || '[]'); } catch {}
      res = [...rec.map(id => entries.find(e => e.id === id)).filter(Boolean).map(e => ({ ...e, g: 'Recent' })), ...['ui-start', 'ui-verify', 'problems', 'ui-micro', 'ui-sheets'].map(id => ({ ...entries.find(e => e.id === id), g: 'Suggested' }))];
      const seen = new Set(); res = res.filter(e => !seen.has(e.id) && seen.add(e.id));
    } else {
      res = entries.map(e => { const idx = fuzzy(e.t, q); const inReq = (e.req || '').includes(q); const sub = e.hay.toLowerCase().includes(q); const score = idx ? 10 - (idx[idx.length - 1] - idx[0]) / 4 : inReq ? 3 : sub ? 2 : -1; return { ...e, idx, score }; }).filter(e => e.score > 0).sort((a, b) => b.score - a.score).slice(0, 30);
    }
    items = res; sel = 0;
    if (!res.length) { clist.innerHTML = `<div class="cmdk-empty">No results for “${esc(cin.value)}”. Try a problem, like “drawer jumps”.</div>`; cin.removeAttribute('aria-activedescendant'); return; }
    let g = null, html = '';
    res.forEach((e, i) => { if (e.g !== g) { g = e.g; html += `<div class="cmdk-g" role="presentation">${esc(g)}</div>`; } html += `<div class="cmdk-item" role="option" id="ck-${i}" data-i="${i}" aria-selected="${i === 0}"><span>${hlk(e.t, e.idx)}</span><span class="sub">${esc(e.sub)}</span></div>`; });
    clist.innerHTML = html; cin.setAttribute('aria-activedescendant', 'ck-0');
  }
  function move(d) { if (!items.length) return; sel = (sel + d + items.length) % items.length; $$('.cmdk-item', clist).forEach(el => el.setAttribute('aria-selected', String(+el.dataset.i === sel))); const el = $(`#ck-${sel}`); el && el.scrollIntoView({ block: 'nearest' }); cin.setAttribute('aria-activedescendant', `ck-${sel}`); }
  function go(i) { const e = items[i]; if (!e) return; closeK(false); location.hash = e.id; }
  function openK() { lastFocus = document.activeElement; cmdk.classList.add('on'); cmdk.inert = false; cin.value = ''; filter(); cin.focus(); }
  function closeK(ret = true) { cmdk.classList.remove('on'); cmdk.inert = true; if (ret && lastFocus) lastFocus.focus(); }
  cin.addEventListener('input', filter);
  cin.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
    else if (e.key === 'Enter') { e.preventDefault(); go(sel); }
    else if (e.key === 'Escape') { e.preventDefault(); if (cin.value) { cin.value = ''; filter(); } else closeK(); }
    else if (e.key === 'Tab') e.preventDefault();
  });
  clist.addEventListener('click', e => { const it = e.target.closest('.cmdk-item'); if (it) go(+it.dataset.i); });
  clist.addEventListener('mousemove', e => { const it = e.target.closest('.cmdk-item'); if (it && +it.dataset.i !== sel) { sel = +it.dataset.i; move(0); } });
  cmdk.addEventListener('click', e => { if (e.target.hasAttribute('data-close')) closeK(); });
  $('#find-btn').addEventListener('click', openK);
  $('#find-btn-sm').addEventListener('click', openK);
  document.addEventListener('keydown', e => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); cmdk.classList.contains('on') ? closeK() : openK(); }
    else if (cmdk.classList.contains('on') || typing || e.metaKey || e.ctrlKey || e.altKey) return;
    else if (e.key === '/') { e.preventDefault(); openK(); }
    else if (e.key === '[' || e.key === ']') { const i = order.indexOf((location.hash || '#overview').slice(1)); const n = order[i + (e.key === ']' ? 1 : -1)]; if (n) location.hash = n; }
    else if (e.key === 'Escape' && side.classList.contains('open')) closeSide();
  });

  buildNav(); syncInert(); render();
}
