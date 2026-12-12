// Verified UI live examples · part B: patterns and motion
(() => {
  const { q, qa, esc, timers, anim, spring, SPR, seg, onSeg, sw, tween, roll, EASE } = window.VD;
  const D = window.DEMOS;
  const check = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
  const xIcon = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.5"/></svg>';

  // ---------- ui-navigation ----------
  D['ui-navigation'] = (el, api) => {
    const items = ['Inbox', 'Projects', 'Reports', 'Settings'];
    el.innerHTML = `<div class="d-app d-w640"><nav class="d-app-side" aria-label="Demo app"><button class="d-btn sm" type="button" id="col" aria-pressed="false">Collapse</button><span class="d-ind" id="ind" aria-hidden="true"></span>${items.map((n, i) => `<button type="button" class="d-nav" data-i="${i}" ${i === 1 ? 'aria-current="page"' : ''}><span class="d-nav-ic" aria-hidden="true">${n[0]}</span><span class="d-nav-t">${n}</span></button>`).join('')}</nav><div class="d-app-main"><div class="d-small muted" id="bc">Workspace / Projects</div><strong id="ttl">Projects</strong><div class="wf-bar w80 thin"></div><div class="wf-bar w60 thin"></div></div></div>`;
    const ind = q(el, '#ind'); let sp = null, y = 0;
    function place(btn, now) {
      const to = btn.offsetTop; if (now || api.rm) { y = to; ind.style.transform = `translateY(${y}px)`; return; }
      sp && sp.stop(); sp = spring({ from: y, to, ...SPR.snappy, onUpdate: v => { y = v; ind.style.transform = `translateY(${v}px)`; } });
    }
    requestAnimationFrame(() => place(q(el, '[aria-current]'), true));
    el.addEventListener('click', e => {
      const b = e.target.closest('.d-nav');
      if (b) { qa(el, '.d-nav').forEach(x => x.removeAttribute('aria-current')); b.setAttribute('aria-current', 'page'); q(el, '#ttl').textContent = items[b.dataset.i]; q(el, '#bc').textContent = 'Workspace / ' + items[b.dataset.i]; place(b); }
      if (e.target.id === 'col') { const app = q(el, '.d-app'); const on = app.classList.toggle('rail'); e.target.setAttribute('aria-pressed', String(on)); e.target.textContent = on ? 'Expand' : 'Collapse'; requestAnimationFrame(() => place(q(el, '[aria-current]'), true)); }
    });
    return { cleanup: () => sp && sp.stop(), note: 'The active indicator travels on a snappy spring. Location is marked by weight and the bar, not color alone.' };
  };

  // ---------- ui-command-menu ----------
  D['ui-command-menu'] = (el) => {
    const root = [['Go to Invoices', 'Page'], ['Go to Customers', 'Page'], ['Create invoice', 'Action', 'C'], ['Invite teammate', 'Action'], ['Change theme…', 'Menu'], ['Open shortcuts', 'Help', '?']];
    const theme = [['Light', 'Theme'], ['Dark', 'Theme'], ['System', 'Theme']];
    let list = root, sel = 0, page = null;
    el.innerHTML = `<div class="d-cmdk d-w560"><div class="d-cmdk-in">${page ? '' : ''}<span id="crumb"></span><label class="sr" for="cq">Command</label><input id="cq" type="text" placeholder="Type a command or search" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="cl"></div><div id="cl" role="listbox" aria-label="Commands"></div><div class="d-small muted d-cmdk-f" id="cs" role="status">↑↓ to move · Enter to run · Backspace to go back</div></div>`;
    const cq = q(el, '#cq'), cl = q(el, '#cl');
    function draw() {
      const v = cq.value.toLowerCase();
      const res = list.filter(x => { let i = 0; for (const ch of v) { i = x[0].toLowerCase().indexOf(ch, i); if (i < 0) return false; i++; } return true; });
      sel = Math.min(sel, Math.max(0, res.length - 1));
      cl.innerHTML = res.length ? res.map((x, i) => `<div class="d-cmdk-i" role="option" id="ci${i}" aria-selected="${i === sel}" data-n="${esc(x[0])}"><span>${esc(x[0])}</span><span class="d-small muted">${x[2] ? `<kbd>${x[2]}</kbd>` : esc(x[1])}</span></div>`).join('') : `<div class="d-small muted d-pad">No results for “${esc(cq.value)}”</div>`;
      cq.setAttribute('aria-activedescendant', res.length ? 'ci' + sel : '');
      return res;
    }
    function run(n) {
      if (n === 'Change theme…') { page = 'Theme'; list = theme; cq.value = ''; sel = 0; q(el, '#crumb').innerHTML = '<span class="tag">Theme</span>'; draw(); return; }
      q(el, '#cs').textContent = `Ran: ${n}`;
    }
    cq.addEventListener('input', () => { sel = 0; draw(); });
    cq.addEventListener('keydown', e => {
      const res = draw();
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % res.length; draw(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + res.length) % res.length; draw(); }
      else if (e.key === 'Enter') { e.preventDefault(); res[sel] && run(res[sel][0]); }
      else if (e.key === 'Backspace' && !cq.value && page) { page = null; list = root; q(el, '#crumb').innerHTML = ''; draw(); }
      else if (e.key === 'Escape') { e.preventDefault(); cq.value = ''; draw(); }
    });
    cl.addEventListener('click', e => { const it = e.target.closest('[data-n]'); if (it) run(it.dataset.n); });
    draw();
    return { note: 'Arrow keys move instantly, Enter runs, Change theme opens a nested page, Backspace goes back. The site header has the full version: press ⌘K.' };
  };

  // ---------- ui-search ----------
  D['ui-search'] = (el) => {
    const data = [['Stripe', 'Payments'], ['PayPal', 'Payments'], ['Adyen', 'Payments'], ['Paddle', 'Payments'], ['Slack', 'Messaging'], ['Discord', 'Messaging'], ['Twilio', 'Messaging'], ['Intercom', 'Messaging'], ['Postgres', 'Data'], ['BigQuery', 'Data'], ['Snowflake', 'Data'], ['Airtable', 'Data'], ['Notion', 'Docs'], ['Google Drive', 'Docs'], ['Dropbox', 'Docs'], ['Linear', 'Work'], ['Jira', 'Work'], ['Asana', 'Work'], ['HubSpot', 'CRM'], ['Salesforce', 'CRM']];
    let cat = 'All', qy = '';
    const cats = ['All', ...new Set(data.map(d => d[1]))];
    el.innerHTML = `<div class="d-w560 d-stack"><label class="d-search big"><span class="sr">Search integrations</span><input id="sq" type="search" placeholder="Search 20 integrations by name" enterkeyhint="search"></label><div class="d-chips" id="cats"></div><div class="d-small muted" id="cnt" aria-live="polite"></div><div class="d-res" id="res" tabindex="0" role="region" aria-label="Search results"></div></div>`;
    const hl = (t) => { if (!qy) return esc(t); const i = t.toLowerCase().indexOf(qy); return i < 0 ? esc(t) : esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + qy.length)) + '</mark>' + esc(t.slice(i + qy.length)); };
    function draw() {
      const byQ = data.filter(d => d[0].toLowerCase().includes(qy));
      q(el, '#cats').innerHTML = cats.map(c => { const n = c === 'All' ? byQ.length : byQ.filter(d => d[1] === c).length; return `<button type="button" class="d-chip" data-c="${c}" aria-pressed="${c === cat}" ${n ? '' : 'disabled'}>${c} <span class="muted">${n}</span></button>`; }).join('');
      const res = byQ.filter(d => cat === 'All' || d[1] === cat);
      q(el, '#cnt').textContent = `${res.length} result${res.length === 1 ? '' : 's'}${qy ? ` for “${qy}”` : ''}`;
      q(el, '#res').innerHTML = res.length ? res.map(d => `<div class="d-li"><span>${hl(d[0])}</span><span class="tag">${d[1]}</span></div>`).join('') : `<div class="d-empty"><strong>Nothing matches “${esc(qy)}”</strong><button class="d-btn" type="button" id="clr">Clear search</button></div>`;
    }
    q(el, '#sq').addEventListener('input', e => { qy = e.target.value.toLowerCase().trim(); if (cat !== 'All' && !data.some(d => d[1] === cat && d[0].toLowerCase().includes(qy))) cat = 'All'; draw(); });
    el.addEventListener('click', e => { const c = e.target.closest('[data-c]'); if (c) { cat = c.dataset.c; draw(); } if (e.target.id === 'clr') { qy = ''; q(el, '#sq').value = ''; draw(); } });
    draw();
    return { note: 'Results never blank between keystrokes. Facet counts follow the query, and empty facets disable instead of disappearing.' };
  };

  // ---------- ui-charts ----------
  D['ui-charts'] = (el, api) => {
    const sets = { '30d': [32, 35, 31, 38, 42, 40, 45, 47, 44, 51, 55, 58], '90d': [22, 26, 30, 28, 34, 36, 33, 39, 41, 46, 44, 52] };
    let cur = sets['30d'].slice(), stop = () => {}, idx = 11;
    el.innerHTML = `<div class="d-w560 d-stack"><div class="d-row-sb"><div><div class="d-small muted">Revenue</div><strong class="d-big" id="tv">$58k</strong></div>${seg('Range', [['30d', '30 days'], ['90d', '90 days']], '30d')}</div>
      <div class="d-chartbox" tabindex="0" role="img" aria-label="Revenue rising from 32 to 58 thousand dollars" id="cb"><svg id="svg" width="100%" height="200" aria-hidden="true"></svg><div class="d-tip" id="tip" hidden></div></div><div class="d-small muted">Hover, or focus the chart and use the arrow keys.</div></div>`;
    const svg = q(el, '#svg'), cb = q(el, '#cb'), tip = q(el, '#tip');
    function draw() {
      const w = svg.clientWidth || 500, h = 200, p = 24, max = 60, min = 20;
      const X = i => p + i * (w - 2 * p) / 11, Y = v => h - p - (v - min) / (max - min) * (h - 2 * p);
      const d = cur.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join('');
      svg.innerHTML = [30, 40, 50].map(g => `<line x1="${p}" x2="${w - p}" y1="${Y(g)}" y2="${Y(g)}" stroke="var(--border)"/><text x="0" y="${Y(g) + 4}" class="d-axis">${g}k</text>`).join('') + `<path d="${d}" fill="none" stroke="var(--ink)" stroke-width="2"/><line id="gl" x1="${X(idx)}" x2="${X(idx)}" y1="${p}" y2="${h - p}" stroke="var(--muted)" stroke-dasharray="3 3" opacity="${tip.hidden ? 0 : 1}"/><circle cx="${X(idx)}" cy="${Y(cur[idx])}" r="4" fill="var(--ink)" opacity="${tip.hidden ? 0 : 1}"/>`;
      if (!tip.hidden) { tip.style.left = `${Math.min(w - 120, Math.max(0, X(idx) - 50))}px`; tip.textContent = `Week ${idx + 1} · $${Math.round(cur[idx])}k`; }
      q(el, '#tv').textContent = `$${Math.round(cur[idx])}k`;
    }
    const ro = new ResizeObserver(draw); ro.observe(svg);
    function at(x) { const r = svg.getBoundingClientRect(); const i = Math.round((x - r.left - 24) / ((r.width - 48) / 11)); idx = Math.max(0, Math.min(11, i)); tip.hidden = false; draw(); }
    cb.addEventListener('pointermove', e => at(e.clientX));
    cb.addEventListener('pointerleave', () => { tip.hidden = true; idx = 11; draw(); });
    cb.addEventListener('focus', () => { tip.hidden = false; draw(); });
    cb.addEventListener('blur', () => { tip.hidden = true; draw(); });
    cb.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { idx = Math.min(11, idx + 1); draw(); e.preventDefault(); } if (e.key === 'ArrowLeft') { idx = Math.max(0, idx - 1); draw(); e.preventDefault(); } });
    onSeg(el, r => { stop(); const from = cur.slice(), to = sets[r]; stop = tween(0, 1, 300, t => { cur = from.map((v, i) => v + (to[i] - v) * t); draw(); }, api.rm); });
    return { cleanup: () => { ro.disconnect(); stop(); }, note: 'Direct values, horizontal gridlines only, a tooltip on hover and keyboard, and data transitions without replaying from zero.' };
  };

  // ---------- ui-motion (Kinetiq) ----------
  D['ui-motion'] = (el, api) => {
    const T = timers();
    const lines = [
      ['$', 'npx shadcn@latest registry add @kinetiq=https://www.kinetiqui.com/r/{name}.json'],
      ['✓', 'registry @kinetiq added to components.json'],
      ['$', 'fetch https://www.kinetiqui.com/r/registry.json'],
      ['✓', 'matched job "press feedback" → pressure-button'],
      ['$', 'npx shadcn@latest add @kinetiq/pressure-button'],
      ['✓', 'installed, springs read from source, reduced motion handled'],
    ];
    el.innerHTML = `<div class="d-w640 d-stack"><div class="d-term" id="tm" aria-live="polite"></div><div class="d-row-sb"><button class="d-btn ink" type="button" id="go">Run /ui-motion</button><span class="d-small muted">Registry commands are real. Slugs come from the registry index, never guessed.</span></div></div>`;
    q(el, '#go').addEventListener('click', () => {
      T.clear(); const tm = q(el, '#tm'); tm.innerHTML = '';
      lines.forEach((l, i) => T.t(() => { tm.insertAdjacentHTML('beforeend', `<div class="${l[0] === '✓' ? 'ok' : ''}"><span>${l[0]}</span> ${esc(l[1])}</div>`); anim(tm.lastElementChild, [{ opacity: 0 }, { opacity: 1 }], { duration: 140 }, api.rm); }, i * 420));
    });
    return { cleanup: T.clear, note: 'How /ui-motion sources motion: Kinetiq registry first, the project motion library second, hand-written CSS last.' };
  };

  // ---------- ui-micro ----------
  D['ui-micro'] = (el, api) => {
    el.innerHTML = `<div class="d-w560 d-micro">
      <div class="d-mi"><span class="d-small muted">Press</span><button class="d-btn ink d-press" type="button">Save changes</button></div>
      <div class="d-mi"><span class="d-small muted">Toggle</span>${sw('Notifications', true)}</div>
      <div class="d-mi"><span class="d-small muted">Checkbox</span><label class="d-cb"><input type="checkbox"><span class="d-cb-box" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7"/></svg></span><span>Remember me</span></label></div>
      <div class="d-mi"><span class="d-small muted">Copy</span><button class="d-btn d-copybtn" type="button"><span class="d-ic-a"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect x="5" y="5" width="8" height="8" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M3 10V4a1 1 0 011-1h6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></span><span class="d-ic-b">${check}</span><span class="d-lbl">Copy link</span></button><span class="sr" role="status" id="cpst"></span></div>
      <div class="d-mi"><span class="d-small muted">Tabs</span><div class="d-tabs" role="tablist"><span class="d-tab-ind" aria-hidden="true"></span>${['Overview', 'Activity', 'Billing'].map((t, i) => `<button role="tab" type="button" aria-selected="${!i}">${t}</button>`).join('')}</div></div></div>`;
    const ind = q(el, '.d-tab-ind'); let x = 0, w = 0, sp;
    function moveTab(b, now) { const tx = b.offsetLeft, tw = b.offsetWidth; ind.style.width = tw + 'px'; if (now || api.rm) { x = tx; ind.style.transform = `translateX(${x}px)`; return; } sp && sp.stop(); sp = spring({ from: x, to: tx, ...SPR.snappy, onUpdate: v => { x = v; ind.style.transform = `translateX(${v}px)`; } }); }
    requestAnimationFrame(() => moveTab(q(el, '[aria-selected="true"]'), true));
    el.addEventListener('click', e => {
      const t = e.target.closest('[role="tab"]'); if (t) { qa(el, '[role="tab"]').forEach(b => b.setAttribute('aria-selected', String(b === t))); moveTab(t); }
      const c = e.target.closest('.d-copybtn'); if (c) { c.classList.add('done'); q(c, '.d-lbl').textContent = 'Copied'; q(el, '#cpst').textContent = 'Link copied'; setTimeout(() => { c.classList.remove('done'); q(c, '.d-lbl').textContent = 'Copy link'; }, 1500); }
    });
    return { cleanup: () => sp && sp.stop(), note: 'Press scales to 0.97, the toggle thumb stretches toward travel, the check draws, copy swaps its icon, tabs ride a snappy spring.' };
  };

  // ---------- ui-springs ----------
  D['ui-springs'] = (el, api) => {
    let k = 380, c = 34, side = 0, x = 0, sp = null, t0 = 0;
    el.innerHTML = `<div class="d-w560 d-stack"><div class="d-row-sb wrap">${seg('Preset', [['snappy', 'Snappy'], ['default', 'Default'], ['soft', 'Soft'], ['bouncy', 'Bouncy']], 'default')}<span class="d-small muted" id="settle">Click the track. Click again mid-flight.</span></div>
      <button class="d-track" type="button" id="tr" aria-label="Move the ball to the other side"><span class="d-ball" id="ball"></span></button>
      <div class="d-grid2"><label class="d-field"><span>Stiffness <b id="kv">380</b></span><input type="range" min="100" max="800" step="10" value="380" id="k"></label><label class="d-field"><span>Damping <b id="cv">34</b></span><input type="range" min="8" max="60" value="34" id="c"></label></div></div>`;
    const ball = q(el, '#ball'), tr = q(el, '#tr');
    const span = () => tr.clientWidth - 48 - 16;
    function go() {
      side = 1 - side; const to = side * span();
      if (api.rm) { x = to; ball.style.transform = `translateX(${x}px)`; return; }
      const v0 = sp ? sp.v : 0; sp && sp.stop(); t0 = performance.now();
      sp = spring({ from: x, to, v: v0, k, c, onUpdate: (v) => { x = v; ball.style.transform = `translateX(${v}px)`; }, onDone: () => { q(el, '#settle').textContent = `Settled in ${Math.round(performance.now() - t0)} ms`; } });
    }
    tr.addEventListener('click', go);
    q(el, '#k').addEventListener('input', e => { k = +e.target.value; q(el, '#kv').textContent = k; });
    q(el, '#c').addEventListener('input', e => { c = +e.target.value; q(el, '#cv').textContent = c; });
    onSeg(el, v => { k = SPR[v].k; c = SPR[v].c; q(el, '#k').value = k; q(el, '#c').value = c; q(el, '#kv').textContent = k; q(el, '#cv').textContent = c; });
    return { cleanup: () => sp && sp.stop(), note: 'Interrupt it mid-flight: the ball keeps its velocity and turns around instead of jumping. Settle time is measured live.' };
  };

  // ---------- ui-gestures ----------
  D['ui-gestures'] = (el, api) => {
    const names = ['Invoice #1042 paid', 'Maya commented on Pricing v3', 'Weekly summary is ready', 'Payout of $4,210 sent'];
    let n = 0;
    el.innerHTML = `<div class="d-w440 d-stack"><div class="d-swipe-area" id="area"></div><div class="d-row-sb"><span class="d-small muted" id="st">Drag the card sideways. Flick it fast, or drag past the edge.</span><button class="d-btn" type="button" id="dis">Dismiss</button></div></div>`;
    const area = q(el, '#area'); let card, x = 0, sp, start = null, samples = [];
    function make() {
      card = document.createElement('div'); card.className = 'd-swipe'; card.innerHTML = `<strong>${esc(names[n % names.length])}</strong><span class="d-small muted">Swipe to dismiss</span>`; n++;
      area.innerHTML = ''; area.appendChild(card); x = 0;
      anim(card, [{ opacity: 0, transform: 'translateY(8px) scale(0.98)' }, { opacity: 1, transform: 'none' }], { duration: 220 }, api.rm);
      card.addEventListener('pointerdown', down);
    }
    const W = () => area.clientWidth;
    const set = v => { x = v; card.style.transform = `translateX(${v}px) rotate(${v / 40}deg)`; card.style.opacity = String(Math.max(0, 1 - Math.abs(v) / W())); };
    function down(e) { sp && sp.stop(); start = { x: e.clientX - x }; samples = [[e.timeStamp, e.clientX]]; card.setPointerCapture(e.pointerId); card.addEventListener('pointermove', move); card.addEventListener('pointerup', up); card.addEventListener('pointercancel', up); }
    function move(e) { let v = e.clientX - start.x; const lim = W() * 0.9; if (Math.abs(v) > lim) { const o = Math.abs(v) - lim; v = Math.sign(v) * (lim + (o * 0.55) / (1 + o / 300)); } set(v); samples.push([e.timeStamp, e.clientX]); samples = samples.filter(s => e.timeStamp - s[0] < 80); }
    function up(e) {
      card.removeEventListener('pointermove', move); card.removeEventListener('pointerup', up); card.removeEventListener('pointercancel', up);
      const s0 = samples[0] || [e.timeStamp, e.clientX]; const dt = Math.max(1, e.timeStamp - s0[0]); const vel = (e.clientX - s0[1]) / dt * 1000;
      const commit = Math.abs(x) > W() * 0.4 || Math.abs(vel) > 500;
      q(el, '#st').textContent = `Released at ${Math.round(Math.abs(vel))} px/s · ${commit ? 'dismissed' : 'snapped back'}`;
      if (commit) fly(Math.sign(x || vel), vel); else sp = spring({ from: x, to: 0, v: vel, ...SPR.default, onUpdate: set });
    }
    function fly(dir, vel = 0) { if (api.rm) { make(); return; } sp = spring({ from: x, to: dir * W() * 1.4, v: vel, ...SPR.soft, rest: 4, onUpdate: set, onDone: make }); }
    q(el, '#dis').addEventListener('click', () => fly(1, 900));
    make();
    return { cleanup: () => sp && sp.stop(), note: 'Tracks 1:1, rubber-bands past the edge, and commits on distance or velocity. The Dismiss button is the non-gesture alternative.' };
  };

  // ---------- ui-sheets ----------
  D['ui-sheets'] = (el, api) => {
    el.innerHTML = `<div class="d-phone" id="ph"><div class="d-phone-c"><strong>Orders</strong>${'<div class="d-li"><span class="wf-bar w60 thin"></span><span class="d-small muted">$120</span></div>'.repeat(5)}<button class="d-btn ink full" type="button" id="op">Filters</button></div><div class="d-ph-back" id="bk"></div><div class="d-sheet" id="sh" role="dialog" aria-modal="true" aria-label="Filters" aria-hidden="true"><button class="d-handle" type="button" id="hd" aria-label="Resize sheet, press Enter to cycle sizes"><span></span></button><div class="d-sheet-c"><strong>Filters</strong>${sw('Paid only', true)}${sw('This month', false)}${sw('Over $100', false)}<button class="d-btn ink full" type="button" id="ap">Show 24 orders</button></div></div></div>`;
    const ph = q(el, '#ph'), sh = q(el, '#sh'), bk = q(el, '#bk');
    const H = () => ph.clientHeight; const snaps = () => [H() * 0.75, H() * 0.5, H() * 0.08]; // translateY values: peek, half, full
    let y = 0, sp, open = false, st = null, samples = [];
    const set = v => { y = v; sh.style.transform = `translateY(${v}px)`; bk.style.opacity = String(Math.max(0, Math.min(0.4, 0.4 * (1 - v / H())))); };
    set(H());
    function to(t, v = 0, done) { sp && sp.stop(); if (api.rm) { set(t); done && done(); return; } sp = spring({ from: y, to: t, v, ...SPR.soft, onUpdate: set, onDone: done }); }
    function show() { open = true; sh.setAttribute('aria-hidden', 'false'); bk.style.pointerEvents = 'auto'; to(snaps()[1]); setTimeout(() => q(el, '#hd').focus(), 50); }
    function hide() { open = false; sh.setAttribute('aria-hidden', 'true'); bk.style.pointerEvents = 'none'; to(H(), 0, () => {}); q(el, '#op').focus(); }
    q(el, '#op').addEventListener('click', show); bk.addEventListener('click', hide); q(el, '#ap').addEventListener('click', hide);
    q(el, '#hd').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const s = snaps(); const i = s.findIndex(v => Math.abs(v - y) < 4); to(s[(i + 1) % 3]); } });
    sh.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
    q(el, '#hd').addEventListener('pointerdown', e => { sp && sp.stop(); st = e.clientY - y; samples = [[e.timeStamp, e.clientY]]; e.target.setPointerCapture(e.pointerId); });
    q(el, '#hd').addEventListener('pointermove', e => { if (st === null) return; let v = e.clientY - st; const top = snaps()[2]; if (v < top) { const o = top - v; v = top - (o * 0.55) / (1 + o / 300); } set(v); samples.push([e.timeStamp, e.clientY]); samples = samples.filter(s => e.timeStamp - s[0] < 80); });
    q(el, '#hd').addEventListener('pointerup', e => {
      if (st === null) return; st = null; const s0 = samples[0]; const vel = s0 ? (e.clientY - s0[1]) / Math.max(1, e.timeStamp - s0[0]) * 1000 : 0;
      if (y > H() * 0.65 + 0 && (y - snaps()[1]) > H() * 0.35 * 0.5 || vel > 500 && y > snaps()[1] - 10) { hide(); return; }
      const proj = y + vel * 0.2; const s = snaps(); const tgt = s.reduce((a, b) => Math.abs(b - proj) < Math.abs(a - proj) ? b : a); to(tgt, vel);
    });
    return { cleanup: () => sp && sp.stop(), note: 'Open Filters, then drag the handle: peek, half and full snap points, flick down to dismiss. Escape and the backdrop close it too.' };
  };

  // ---------- ui-dialogs ----------
  D['ui-dialogs'] = (el, api) => {
    el.innerHTML = `<div class="d-w560 d-rel d-dlg-stage" id="ds"><div class="d-row wrap"><div class="d-rel"><button class="d-btn" type="button" id="mb" aria-haspopup="menu" aria-expanded="false">Actions ▾</button><div class="d-menu" id="mn" role="menu" hidden>${['Rename', 'Duplicate', 'Move to…'].map(t => `<button role="menuitem" type="button">${t}</button>`).join('')}</div></div>
      <button class="d-btn" type="button" id="db">Delete project…</button><span class="d-rel"><button class="d-ibtn" type="button" id="tb" aria-label="Share" aria-describedby="tip"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 4h6v6M12 4l-7 7" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button><span class="d-tooltip" role="tooltip" id="tip">Share</span></span></div>
      <div class="d-small muted" style="margin-top:16px">Open the menu, then the dialog from different click points.</div>
      <div class="d-overlay" id="ov" hidden><div class="d-dialog" role="alertdialog" aria-modal="true" aria-labelledby="dt" id="dg"><strong id="dt">Delete “Pricing v3” and its 12 reviews?</strong><div class="d-small muted">This cannot be undone.</div><div class="d-actions"><button class="d-btn" type="button" id="cn">Cancel</button><button class="d-btn danger" type="button" id="cf">Delete project</button></div></div></div></div>`;
    const mn = q(el, '#mn'), mb = q(el, '#mb'), ov = q(el, '#ov'), dg = q(el, '#dg'); let opener;
    function menu(open) { mn.hidden = !open; mb.setAttribute('aria-expanded', String(open)); if (open) { anim(mn, [{ opacity: 0, transform: 'scale(0.96)' }, { opacity: 1, transform: 'none' }], { duration: 160 }, api.rm); q(mn, 'button').focus(); } }
    mb.addEventListener('click', () => menu(mn.hidden));
    mn.addEventListener('keydown', e => { const it = qa(mn, 'button'); const i = it.indexOf(document.activeElement); if (e.key === 'ArrowDown') { e.preventDefault(); it[(i + 1) % it.length].focus(); } if (e.key === 'ArrowUp') { e.preventDefault(); it[(i - 1 + it.length) % it.length].focus(); } if (e.key === 'Escape') { menu(false); mb.focus(); } });
    mn.addEventListener('click', () => { menu(false); mb.focus(); });
    q(el, '#db').addEventListener('click', e => {
      opener = e.currentTarget; ov.hidden = false;
      const r = dg.getBoundingClientRect(); const ox = e.clientX ? e.clientX - r.left : r.width / 2, oy = e.clientY ? e.clientY - r.top : r.height / 2;
      dg.style.transformOrigin = `${ox}px ${oy}px`;
      anim(dg, [{ opacity: 0, transform: 'scale(0.96)' }, { opacity: 1, transform: 'none' }], { duration: 220 }, api.rm);
      anim(ov, [{ opacity: 0 }, { opacity: 1 }], { duration: 200 }, api.rm);
      q(el, '#cn').focus();
    });
    function close() { const a = anim(dg, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(0.98)' }], { duration: 160, fill: 'forwards' }, api.rm); a.onfinish = () => { ov.hidden = true; a.cancel(); opener && opener.focus(); }; }
    q(el, '#cn').addEventListener('click', close); q(el, '#cf').addEventListener('click', () => { close(); api.toast('Project deleted (demo)'); });
    ov.addEventListener('click', e => { if (e.target === ov) close(); });
    dg.addEventListener('keydown', e => { if (e.key === 'Escape') close(); if (e.key === 'Tab') { const f = qa(dg, 'button'); if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } } });
    document.addEventListener('click', outside); function outside(e) { if (!mn.hidden && !e.target.closest('#mn') && e.target !== mb) menu(false); }
    return { cleanup: () => document.removeEventListener('click', outside), note: 'The menu scales from its trigger. The dialog grows from wherever you clicked, traps focus, and Cancel has default focus.' };
  };

  // ---------- ui-toasts ----------
  D['ui-toasts'] = (el, api) => {
    el.innerHTML = `<div class="d-w560 d-rel d-toast-stage"><div class="d-row wrap"><button class="d-btn" type="button" data-t="ok">Save draft</button><button class="d-btn" type="button" data-t="err">Send invoice</button><button class="d-btn" type="button" data-t="undo">Delete row</button></div><div class="d-small muted" style="margin-top:16px">Fire a few. Hover the stack to expand it and pause timers. Swipe one away.</div><ol class="d-toasts" id="ts" aria-label="Notifications"></ol></div>`;
    const ts = q(el, '#ts'); let hover = false; const T = new Map();
    const msgs = { ok: ['Draft saved', ''], err: ['Invoice not sent. Card declined', 'Retry'], undo: ['Row deleted', 'Undo'] };
    function layout() {
      const kids = [...ts.children].reverse();
      kids.forEach((t, i) => { const y = hover ? -i * (t.offsetHeight + 8) : -i * 8; const s = hover ? 1 : 1 - i * 0.05; t.style.transform = `translateY(${y}px) scale(${s})`; t.style.opacity = i > 2 ? '0' : '1'; t.style.zIndex = String(10 - i); });
    }
    function remove(t) { clearTimeout(T.get(t)); T.delete(t); t.style.opacity = '0'; t.style.transform += ' translateY(8px)'; setTimeout(() => { t.remove(); layout(); }, 160); }
    function arm(t, ms) { clearTimeout(T.get(t)); T.set(t, setTimeout(() => { if (hover) arm(t, 800); else remove(t); }, ms)); }
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-t]'); if (b) {
        const [m, a] = msgs[b.dataset.t]; const li = document.createElement('li'); li.className = 'd-toast' + (b.dataset.t === 'err' ? ' err' : ''); li.setAttribute('role', b.dataset.t === 'err' ? 'alert' : 'status');
        li.innerHTML = `<span>${m}</span><span class="d-row">${a ? `<button type="button" class="d-link" data-a="${a}">${a}</button>` : ''}<button type="button" class="d-x" aria-label="Dismiss">${xIcon}</button></span>`;
        ts.appendChild(li); anim(li, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 220 }, api.rm); layout();
        if (b.dataset.t !== 'err') arm(li, b.dataset.t === 'undo' ? 6000 : 4000);
        // swipe
        let sx = null, dx = 0; li.addEventListener('pointerdown', ev => { if (ev.target.closest('button')) return; sx = ev.clientX; li.setPointerCapture(ev.pointerId); li.style.transition = 'none'; });
        li.addEventListener('pointermove', ev => { if (sx === null) return; dx = ev.clientX - sx; li.style.transform = `translateX(${dx}px)`; li.style.opacity = String(1 - Math.abs(dx) / 300); });
        li.addEventListener('pointerup', () => { if (sx === null) return; sx = null; li.style.transition = ''; if (Math.abs(dx) > 100) remove(li); else layout(); dx = 0; });
      }
      const x = e.target.closest('.d-x'); if (x) remove(x.closest('li'));
      const a = e.target.closest('[data-a]'); if (a) { const li = a.closest('li'); li.firstElementChild.textContent = a.dataset.a === 'Undo' ? 'Row restored' : 'Invoice sent'; a.remove(); li.classList.remove('err'); arm(li, 2500); }
    });
    ts.addEventListener('pointerenter', () => { hover = true; layout(); }); ts.addEventListener('pointerleave', () => { hover = false; layout(); });
    return { cleanup: () => T.forEach(clearTimeout), note: 'Three visible at most, newest in front. Hover expands and pauses. Errors stay until handled. Undo restores in place.' };
  };

  // ---------- ui-page-transitions ----------
  D['ui-page-transitions'] = (el, api) => {
    const items = ['Invoice #1042', 'Invoice #1043', 'Invoice #1044', 'Invoice #1045'];
    el.innerHTML = `<div class="d-phone"><div class="d-phone-c d-pt" id="vw"></div><div class="d-tabbar">${['Inbox', 'Archive'].map((t, i) => `<button type="button" data-tab="${t}" aria-current="${i ? 'false' : 'page'}">${t}</button>`).join('')}</div></div>`;
    const vw = q(el, '#vw'); let tab = 'Inbox';
    function list(dir) { vw.innerHTML = `<strong>${tab}</strong>` + items.map(i => `<button type="button" class="d-li d-li-btn" data-o="${i}"><span>${tab === 'Archive' ? 'Archived ' : ''}${i}</span><span class="muted">›</span></button>`).join(''); enter(dir); }
    function detail(n) { vw.innerHTML = `<button type="button" class="d-link" id="bk">‹ ${tab}</button><strong>${n}</strong><div class="d-small muted">Maya Chen · $1,240.00 · Paid</div><div class="wf-bar w90 thin"></div><div class="wf-bar w60 thin"></div>`; enter('fwd'); q(vw, '#bk').focus(); }
    function enter(dir) { if (!dir) return; const f = dir === 'fwd' ? [{ opacity: 0, transform: 'translateX(24px)' }, { opacity: 1, transform: 'none' }] : dir === 'back' ? [{ opacity: 0, transform: 'translateX(-24px)' }, { opacity: 1, transform: 'none' }] : [{ opacity: 0 }, { opacity: 1 }]; anim(vw, f, { duration: dir === 'lat' ? 160 : 240 }, api.rm); }
    el.addEventListener('click', e => {
      const o = e.target.closest('[data-o]'); if (o) detail(o.dataset.o);
      if (e.target.closest('#bk')) list('back');
      const t = e.target.closest('[data-tab]'); if (t && t.dataset.tab !== tab) { tab = t.dataset.tab; qa(el, '[data-tab]').forEach(b => b.setAttribute('aria-current', b === t ? 'page' : 'false')); list('lat'); }
    });
    list();
    return { note: 'Forward slides in from the right, back from the left, tabs crossfade. The tab bar never animates.' };
  };

  // ---------- ui-shared-layout ----------
  D['ui-shared-layout'] = (el, api) => {
    const cards = [['Checkout', 'tint-1'], ['Onboarding', 'tint-2'], ['Pricing', 'tint-3'], ['Settings', 'tint-4']];
    el.innerHTML = `<div class="d-w560 d-rel d-sl" id="sl"><div class="d-sl-grid">${cards.map((c, i) => `<button type="button" class="d-sl-card" data-i="${i}"><span class="d-sl-img ${c[1]}"></span><strong>${c[0]}</strong></button>`).join('')}</div><div class="d-sl-detail" id="dt" hidden><div class="d-sl-img big" id="dimg"></div><div class="d-row-sb"><strong id="dtt"></strong><button type="button" class="d-btn" id="cl">Close</button></div><div class="wf-bar w90 thin"></div><div class="wf-bar w60 thin"></div></div></div>`;
    const dt = q(el, '#dt'), dimg = q(el, '#dimg'); let from = null;
    function flip(a, b, rev, done) {
      const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      const fr = [{ transformOrigin: 'top left', transform: `translate(${ra.left - rb.left}px, ${ra.top - rb.top}px) scale(${ra.width / rb.width}, ${ra.height / rb.height})` }, { transformOrigin: 'top left', transform: 'none' }];
      if (api.rm) { const x = b.animate([{ opacity: rev ? 1 : 0 }, { opacity: rev ? 0 : 1 }], { duration: 150 }); x.onfinish = done; return; }
      const x = b.animate(rev ? fr.reverse() : fr, { duration: 280, easing: EASE }); x.onfinish = done;
    }
    el.addEventListener('click', e => {
      const c = e.target.closest('.d-sl-card');
      if (c) { from = c; const i = c.dataset.i; dimg.className = 'd-sl-img big ' + cards[i][1]; q(el, '#dtt').textContent = cards[i][0]; dt.hidden = false; flip(q(c, '.d-sl-img'), dimg, false); anim(dt, [{ opacity: 0.4 }, { opacity: 1 }], { duration: 200 }, api.rm); q(el, '#cl').focus(); }
      if (e.target.id === 'cl' && from) { flip(q(from, '.d-sl-img'), dimg, true, () => { dt.hidden = true; from.focus(); }); }
    });
    return { note: 'The thumbnail becomes the header image as one object, using FLIP so only transform animates. Close sends it back.' };
  };

  // ---------- ui-list-motion ----------
  D['ui-list-motion'] = (el, api) => {
    let id = 4; let items = [[1, 'Review pricing copy'], [2, 'Fix table overflow'], [3, 'Tune sheet springs'], [4, 'Ship onboarding']];
    const pool = ['Audit motion', 'Add empty states', 'Dark mode tokens', 'Stress test names', 'Write house rules'];
    el.innerHTML = `<div class="d-w440 d-stack"><div class="d-row"><button class="d-btn ink" type="button" id="ad">Add task</button><button class="d-btn" type="button" id="sh">Shuffle</button></div><ul class="d-lm" id="lm"></ul><div class="sr" role="status" id="ls"></div></div>`;
    const lm = q(el, '#lm');
    const rects = () => new Map(qa(lm, 'li').map(li => [li.dataset.id, li.getBoundingClientRect()]));
    function draw(before, added) {
      lm.innerHTML = items.map(([k, t]) => `<li data-id="${k}"><div class="d-lm-in"><span>${esc(t)}</span><button type="button" class="d-x" aria-label="Remove ${esc(t)}">${xIcon}</button></div></li>`).join('');
      if (!before || api.rm) { if (added) { const n = q(lm, `[data-id="${added}"]`); n && anim(n, [{ opacity: 0 }, { opacity: 1 }], {}, true); } return; }
      qa(lm, 'li').forEach(li => { const r0 = before.get(li.dataset.id); const r1 = li.getBoundingClientRect(); if (r0) { const dy = r0.top - r1.top; if (dy) li.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 260, easing: EASE }); } });
      if (added) { const n = q(lm, `[data-id="${added}"]`); n.classList.add('new'); n.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: EASE }); setTimeout(() => n.classList.remove('new'), 1200); }
    }
    q(el, '#ad').addEventListener('click', () => { const b = rects(); id++; const t = pool[id % pool.length]; items.unshift([id, t]); draw(b, String(id)); q(el, '#ls').textContent = `Added ${t}`; });
    q(el, '#sh').addEventListener('click', () => { const b = rects(); items = items.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]); draw(b); q(el, '#ls').textContent = 'List shuffled'; });
    lm.addEventListener('click', e => {
      const x = e.target.closest('.d-x'); if (!x) return; const li = x.closest('li'); const k = li.dataset.id;
      const go = () => { const b = rects(); items = items.filter(i => String(i[0]) !== k); draw(b); q(el, '#ls').textContent = 'Task removed'; };
      if (api.rm) { go(); return; }
      const a = li.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(0.98)' }], { duration: 140, easing: EASE, fill: 'forwards' }); a.onfinish = go;
    });
    draw();
    return { note: 'New items open in place with a brief highlight, removed ones fade before neighbors close the gap, shuffles move each item along its own path.' };
  };

  // ---------- ui-scroll-motion ----------
  D['ui-scroll-motion'] = (el, api) => {
    const secs = ['Send invoices in 40 currencies', 'Tax handled for EU, UK and US', 'Dunning that recovers failed cards', 'Payouts in 2 business days', 'Start free for 3 clients'];
    el.innerHTML = `<div class="d-scrollbox d-w440" tabindex="0" role="region" aria-label="Scrollable example page" id="sb"><div class="d-sb-head" id="hd"><strong>Northbill</strong><span class="d-sb-prog" id="pg" aria-hidden="true"></span></div>${secs.map((s, i) => `<section class="d-sb-sec ${i ? 'rv' : ''}"><strong>${s}</strong><div class="wf-bar w90 thin"></div><div class="wf-bar w60 thin"></div></section>`).join('')}</div>`;
    const sb = q(el, '#sb'), pg = q(el, '#pg'), hd = q(el, '#hd');
    const onScroll = () => { const p = sb.scrollTop / (sb.scrollHeight - sb.clientHeight); pg.style.transform = `scaleX(${p})`; hd.classList.toggle('stuck', sb.scrollTop > 8); };
    sb.addEventListener('scroll', onScroll, { passive: true });
    let io = null;
    if (!api.rm) {
      qa(el, '.rv').forEach(s => s.classList.add('hide'));
      io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('hide'); io.unobserve(e.target); } }), { root: sb, threshold: 0.15 });
      qa(el, '.rv').forEach(s => io.observe(s));
    }
    return { cleanup: () => io && io.disconnect(), note: 'Scroll inside the box: one progress bar, a header border after 8 px, and each section revealed once. With reduced motion everything is simply there.' };
  };

  // ---------- ui-loading-motion ----------
  D['ui-loading-motion'] = (el, api) => {
    const T = timers();
    el.innerHTML = `<div class="d-w440 d-stack"><div class="d-row wrap"><button class="d-btn" type="button" data-ms="80">Fast response · 80 ms</button><button class="d-btn" type="button" data-ms="1800">Slow response · 1.8 s</button></div><div class="d-card d-h200" id="bx"><div class="d-small muted">Load the activity feed.</div></div><div class="d-small muted" id="lg" role="status"></div><div class="d-row"><button class="d-btn ink" type="button" id="sv">Save</button><button class="d-btn d-like" type="button" id="lk" aria-pressed="false"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13.5S2.5 10 2.5 6.2A2.7 2.7 0 018 5a2.7 2.7 0 015.5 1.2C13.5 10 8 13.5 8 13.5z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg><span>Like</span></button></div></div>`;
    const bx = q(el, '#bx'), lg = q(el, '#lg');
    const content = `<div class="d-list">${['Maya paid #1042', 'Omar opened #1043', 'Lena exported March'].map(t => `<div class="d-li"><span>${t}</span><span class="d-small muted">2m</span></div>`).join('')}</div>`;
    const skel = `<div class="d-sk-list ${api.rm ? '' : 'shim'}" aria-busy="true" aria-label="Loading activity">${'<div class="d-sk-row"><span class="d-sk w60"></span><span class="d-sk w10"></span></div>'.repeat(3)}</div>`;
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-ms]'); if (b) {
        T.clear(); const ms = +b.dataset.ms; bx.innerHTML = ''; let shownAt = 0;
        T.t(() => { bx.innerHTML = skel; shownAt = performance.now(); lg.textContent = 'Skeleton shown after 150 ms delay'; }, 150);
        T.t(() => { const wait = shownAt ? Math.max(0, 400 - (performance.now() - shownAt)) : 0; T.t(() => { bx.innerHTML = content; anim(bx.firstElementChild, [{ opacity: 0 }, { opacity: 1 }], { duration: 120 }, api.rm); lg.textContent = shownAt ? 'Content crossfaded in, skeleton held at least 400 ms' : 'Fast enough: no indicator flashed'; }, wait); }, ms);
      }
      if (e.target.id === 'sv') { const s = e.target; s.style.minWidth = s.offsetWidth + 'px'; s.disabled = true; s.innerHTML = '<span class="d-spin" aria-hidden="true"></span>Saving…'; T.t(() => { s.disabled = false; s.textContent = 'Saved'; T.t(() => { s.textContent = 'Save'; }, 1200); }, 1100); }
      const lk = e.target.closest('#lk'); if (lk) { const on = lk.getAttribute('aria-pressed') !== 'true'; lk.setAttribute('aria-pressed', String(on)); lk.innerHTML = (on ? '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13.5S2.5 10 2.5 6.2A2.7 2.7 0 018 5a2.7 2.7 0 015.5 1.2C13.5 10 8 13.5 8 13.5z" fill="currentColor" stroke="currentColor" stroke-width="1.5"/></svg>' : '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13.5S2.5 10 2.5 6.2A2.7 2.7 0 018 5a2.7 2.7 0 015.5 1.2C13.5 10 8 13.5 8 13.5z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>') + '<span>' + (on ? 'Liked' : 'Like') + '</span>'; lg.textContent = 'Optimistic: updated instantly, the request runs in the background'; }
    });
    return { cleanup: T.clear, note: 'Fast responses show nothing, slow ones get a skeleton that matches the final rows. Save keeps its width while pending; Like updates optimistically.' };
  };

  // ---------- ui-number-motion ----------
  D['ui-number-motion'] = (el, api) => {
    let qty = 2; const price = 24.5; let orders = 1284, stop = () => {};
    el.innerHTML = `<div class="d-w560 d-grid2"><div class="d-card"><div class="d-small muted">Cart total</div><div class="d-big d-roll" id="tot"></div><div class="d-row"><button class="d-btn" type="button" id="mi" aria-label="Remove one">−</button><span class="d-mono" id="qt">2</span><button class="d-btn" type="button" id="pl" aria-label="Add one">+</button></div></div>
      <div class="d-card"><div class="d-small muted">Orders this month</div><div class="d-rel"><strong class="d-big d-tab" id="or">1,284</strong><span class="d-delta-pop" id="dp" aria-hidden="true"></span></div><button class="d-btn" type="button" id="no">Simulate 3 new orders</button><span class="sr" aria-live="polite" id="ol"></span></div></div>`;
    const tot = q(el, '#tot');
    const fmt = n => '$' + n.toFixed(2).padStart(6, '0');
    roll(tot, fmt(qty * price), true);
    function setQ(d) { qty = Math.max(0, Math.min(9, qty + d)); q(el, '#qt').textContent = qty; roll(tot, fmt(qty * price), api.rm); }
    q(el, '#mi').addEventListener('click', () => setQ(-1)); q(el, '#pl').addEventListener('click', () => setQ(1));
    q(el, '#no').addEventListener('click', () => { stop(); const from = orders; orders += 3; stop = tween(from, orders, 700, v => { q(el, '#or').textContent = Math.round(v).toLocaleString('en-US'); }, api.rm); q(el, '#ol').textContent = `${orders} orders`; const dp = q(el, '#dp'); dp.textContent = '+3'; dp.classList.remove('on'); void dp.offsetWidth; dp.classList.add('on'); });
    return { cleanup: () => stop(), note: 'Digits roll in place for the total and tween for the count. Tabular figures and reserved width keep everything around them still.' };
  };

  // ---------- ui-text-motion ----------
  D['ui-text-motion'] = (el, api) => {
    const T = timers();
    const head = 'Send invoices in 40 currencies';
    const answer = 'Your March revenue was $48,210, up 12% on February. Most of the growth came from three new Growth plan customers in Germany. Two invoices are still pending.';
    el.innerHTML = `<div class="d-w560 d-stack"><div class="d-card"><div class="d-row-sb"><span class="d-small muted">Headline reveal, by word</span><button class="d-btn" type="button" id="rp">Replay</button></div><div class="d-headline" id="hl"></div></div>
      <div class="d-card d-row-sb"><span class="d-small muted">Label swap</span><button class="d-btn ink d-swap" type="button" id="sw"><span class="d-sw-a">Save</span></button></div>
      <div class="d-card"><div class="d-row-sb"><span class="d-small muted">Streaming answer</span><button class="d-btn" type="button" id="gen">Ask about March</button></div><div class="d-stream" id="st" aria-live="polite"></div></div></div>`;
    const hl = q(el, '#hl');
    function reveal() { hl.innerHTML = head.split(' ').map((w, i) => `<span aria-hidden="true" style="--i:${i}">${w}</span>`).join(' ') + `<span class="sr">${head}</span>`; if (api.rm) return; qa(hl, 'span[aria-hidden]').forEach((s, i) => s.animate([{ opacity: 0, transform: 'translateY(0.3em)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: i * 30, easing: EASE, fill: 'backwards' })); }
    q(el, '#rp').addEventListener('click', reveal); hl.innerHTML = head.split(' ').map(w => `<span aria-hidden="true">${w}</span>`).join(' ') + `<span class="sr">${head}</span>`;
    q(el, '#sw').addEventListener('click', e => { const b = e.currentTarget; const s = q(b, 'span'); const next = s.textContent === 'Save' ? 'Saved' : 'Save'; b.style.minWidth = b.offsetWidth + 'px'; const out = anim(s, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-4px)' }], { duration: 120, fill: 'forwards' }, api.rm); out.onfinish = () => { out.cancel(); s.textContent = next; anim(s, [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 160 }, api.rm); }; });
    q(el, '#gen').addEventListener('click', () => { T.clear(); const st = q(el, '#st'); st.innerHTML = '<span class="d-caret" aria-hidden="true"></span>'; const chunks = answer.match(/.{1,14}(\s|$)/g); chunks.forEach((c, i) => T.t(() => { const sp = document.createElement('span'); sp.textContent = c; st.insertBefore(sp, st.lastElementChild); anim(sp, [{ opacity: 0 }, { opacity: 1 }], { duration: 120 }, api.rm); if (i === chunks.length - 1) st.lastElementChild.remove(); }, 90 * i)); });
    return { cleanup: T.clear, note: 'Words, not letters. Labels swap with a locked width. Streaming appends in chunks and the caret goes away when done.' };
  };

  // ---------- ui-choreography ----------
  D['ui-choreography'] = (el, api) => {
    el.innerHTML = `<div class="d-w560 d-stack"><div class="d-row-sb wrap">${seg('Mode', [['score', 'Choreographed'], ['chaos', 'Chaotic']], 'score')}<div class="d-row">${seg('Speed', [['1', '1×'], ['4', '0.25×']], '1')}<button class="d-btn ink" type="button" id="pl">Play</button></div></div>
      <div class="d-card d-ch" id="ch"><div class="d-ch-t wf-bar w40"></div><div class="d-ch-k">${'<div class="d-ch-kpi"><div class="wf-bar w60 thin"></div><div class="wf-bar w40"></div></div>'.repeat(4)}</div><div class="d-ch-c"></div><div class="d-ch-tb"><div class="wf-bar w90 thin"></div><div class="wf-bar w80 thin"></div></div></div></div>`;
    let mode = 'score', speed = 1;
    el.addEventListener('click', e => { const b = e.target.closest('.d-seg button'); if (!b) return; if (['score', 'chaos'].includes(b.dataset.v)) mode = b.dataset.v; else speed = +b.dataset.v; });
    q(el, '#pl').addEventListener('click', () => {
      const ch = q(el, '#ch'); const parts = [[q(ch, '.d-ch-t'), 0, 200, 0], ...qa(ch, '.d-ch-kpi').map((k, i) => [k, 60 + i * 30, 240, 8]), [q(ch, '.d-ch-c'), 160, 300, 0], [q(ch, '.d-ch-tb'), 240, 200, 0]];
      parts.forEach(([n, d, du, y]) => {
        if (api.rm) { anim(n, [{ opacity: 0 }, { opacity: 1 }], { duration: 150 }, true); return; }
        if (mode === 'chaos') { const dir = [[-24, 0], [24, 0], [0, -24], [0, 24]][Math.floor(Math.random() * 4)]; n.animate([{ opacity: 0, transform: `translate(${dir[0]}px, ${dir[1]}px) scale(${0.85 + Math.random() * 0.2})` }, { opacity: 1, transform: 'none' }], { duration: (200 + Math.random() * 200) * speed, delay: Math.random() * 500 * speed, easing: EASE, fill: 'backwards' }); }
        else n.animate([{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'none' }], { duration: du * speed, delay: d * speed, easing: EASE, fill: 'backwards' });
      });
    });
    return { note: 'Choreographed: title, then KPIs 30 ms apart, then chart, then table, all overlapping and done in under 600 ms. Try chaotic, then slow both down.' };
  };

  // ---------- ui-motion-audit ----------
  D['ui-motion-audit'] = (el, api) => {
    const T = timers();
    const rows = [['Button press scale', 'constant', 'Keep', 'feedback, 100 ms'], ['Page fade on every route', 'constant', 'Shorten', '480 ms to 160 ms'], ['Card hover lift with shadow', 'constant', 'Fix', 'animates box-shadow, use opacity layer'], ['Dropdown slide from top', 'daily', 'Fix', 'should scale from trigger'], ['Confetti on save', 'daily', 'Remove', 'no job on a frequent path'], ['Sidebar width transition', 'daily', 'Fix', 'animates width, use transform'], ['Onboarding success', 'rare', 'Keep', 'seen once, carries meaning'], ['Logo spin on load', 'constant', 'Remove', 'decoration that delays the page']];
    el.innerHTML = `<div class="d-w640 d-stack"><div class="d-row-sb"><button class="d-btn ink" type="button" id="go">Run audit</button><span class="d-mono d-small" id="sum"></span></div><div class="d-audit">${rows.map(r => `<div class="d-au-r"><span>${r[0]}</span><span class="d-small muted">${r[1]}</span><span class="d-au-v"></span></div>`).join('')}</div></div>`;
    q(el, '#go').addEventListener('click', () => {
      T.clear(); const vs = qa(el, '.d-au-v'); vs.forEach(v => { v.innerHTML = ''; }); q(el, '#sum').textContent = '';
      const cnt = { Keep: 0, Fix: 0, Shorten: 0, Remove: 0 };
      rows.forEach((r, i) => T.t(() => { cnt[r[2]]++; vs[i].innerHTML = `<span class="tag ${r[2] === 'Keep' ? 'pass' : r[2] === 'Remove' ? 'fail' : ''}">${r[2]}</span><span class="d-small muted">${r[3]}</span>`; anim(vs[i], [{ opacity: 0 }, { opacity: 1 }], { duration: 140 }, api.rm); q(el, '#sum').textContent = Object.entries(cnt).map(([k, v]) => `${k} ${v}`).join(' · '); }, 160 * (i + 1)));
    });
    return { cleanup: T.clear, note: 'Every animation judged by the job it does and how often people see it. Constant-path decoration goes first.' };
  };

  // ---------- ui-motion-perf ----------
  D['ui-motion-perf'] = (el, api) => {
    let raf, busy = false, running = false, t0 = 0, frames = 0, last = 0, wa = null;
    el.innerHTML = `<div class="d-w560 d-stack"><div class="d-row-sb wrap"><div class="d-row"><button class="d-btn ink" type="button" id="go">Start</button>${''}</div>${sw('Busy main thread', false, 'busy')}</div>
      <div class="d-lane"><span class="d-small muted">Layout: animates left in JS</span><div class="d-lane-t"><span class="d-dot" id="a"></span></div></div>
      <div class="d-lane"><span class="d-small muted">Compositor: transform via WAAPI</span><div class="d-lane-t"><span class="d-dot" id="b"></span></div></div>
      <div class="d-mono d-small" id="fps" role="status">Press Start.</div></div>`;
    const a = q(el, '#a'), b = q(el, '#b'); let drops = 0;
    function loop(t) {
      if (!running) return; const w = a.parentElement.clientWidth - 24; const p = ((t - t0) % 1600) / 1600; const x = (p < 0.5 ? p * 2 : 2 - p * 2) * w; a.style.left = x + 'px';
      if (busy) { const s = performance.now(); while (performance.now() - s < 28) {} }
      if (last && t - last > 20) drops++; last = t; frames++;
      if (frames % 30 === 0) q(el, '#fps').textContent = `Frames over 20 ms: ${drops} · the bottom dot keeps moving on the compositor`;
      raf = requestAnimationFrame(loop);
    }
    q(el, '#go').addEventListener('click', e => {
      running = !running; e.target.textContent = running ? 'Stop' : 'Start';
      if (running) { t0 = performance.now(); drops = 0; frames = 0; last = 0; const w = b.parentElement.clientWidth - 24; wa = b.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${w}px)` }], { duration: 800, iterations: Infinity, direction: 'alternate', easing: 'linear' }); raf = requestAnimationFrame(loop); }
      else { cancelAnimationFrame(raf); wa && wa.cancel(); }
    });
    el.addEventListener('change', e => { if (e.target.dataset.k === 'busy') busy = e.target.checked; });
    return { cleanup: () => { running = false; cancelAnimationFrame(raf); wa && wa.cancel(); }, note: 'Start, then turn on the busy main thread. The layout-driven dot stutters; the transform dot keeps gliding because the compositor runs it.' };
  };

  // ---------- ui-reduced-motion ----------
  D['ui-reduced-motion'] = (el, api) => {
    let mode = api.rm ? 'rm' : 'full';
    el.innerHTML = `<div class="d-w560 d-stack"><div class="d-row-sb wrap">${seg('Preference', [['full', 'Full motion'], ['rm', 'Reduced']], mode)}<button class="d-btn ink" type="button" id="pl">Play all</button></div>
      <div class="d-rm-grid"><div class="d-card"><span class="d-small muted">Panel opens</span><div class="d-rm-panel" id="p1"><strong>Filters</strong><div class="wf-bar w60 thin"></div></div></div>
      <div class="d-card"><span class="d-small muted">Toggle</span><div class="d-rm-tg" id="p2"><span></span></div></div>
      <div class="d-card"><span class="d-small muted">Count changes</span><strong class="d-big d-tab" id="p3">1,284</strong></div></div></div>`;
    onSeg(el, v => { mode = v; });
    let on = false, n = 1284;
    q(el, '#pl').addEventListener('click', () => {
      const rm = mode === 'rm' || api.rm;
      const p1 = q(el, '#p1'); anim(p1, rm ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(24px) scale(0.96)' }, { opacity: 1, transform: 'none' }], { duration: rm ? 150 : 260 }, false);
      on = !on; const k = q(el, '#p2'); k.classList.toggle('on', on); k.classList.toggle('instant', rm);
      const from = n; n += 37; tween(from, n, rm ? 0 : 600, v => { q(el, '#p3').textContent = Math.round(v).toLocaleString('en-US'); }, rm);
    });
    return { note: 'Reduced keeps every change visible: the panel fades instead of flying, the toggle still changes, the number still updates.' };
  };

  // ---------- ui-expo-motion ----------
  D['ui-expo-motion'] = (el, api) => {
    el.innerHTML = `<div class="d-phone ios"><div class="d-phone-c"><strong>Card</strong><div class="d-small muted">Drag the card. It snaps to 3 positions with a haptic.</div><div class="d-ex-track" id="tk"><div class="d-ex-card" id="cd"><span class="wf-bar w60 thin"></span></div></div><div class="d-haptic" id="hp" aria-live="polite"></div>${sw('Haptics', true, 'h')}</div></div>`;
    const cd = q(el, '#cd'), tk = q(el, '#tk'), hp = q(el, '#hp'); let y = 0, sp, st = null, samples = [];
    const snaps = () => [0, (tk.clientHeight - cd.offsetHeight) / 2, tk.clientHeight - cd.offsetHeight];
    const set = v => { y = v; cd.style.transform = `translateY(${v}px)`; };
    cd.addEventListener('pointerdown', e => { sp && sp.stop(); st = e.clientY - y; samples = [[e.timeStamp, e.clientY]]; cd.setPointerCapture(e.pointerId); });
    cd.addEventListener('pointermove', e => { if (st === null) return; set(e.clientY - st); samples.push([e.timeStamp, e.clientY]); samples = samples.filter(s => e.timeStamp - s[0] < 80); });
    cd.addEventListener('pointerup', e => { if (st === null) return; st = null; const s0 = samples[0]; const v = s0 ? (e.clientY - s0[1]) / Math.max(1, e.timeStamp - s0[0]) * 1000 : 0; const proj = y + v * 0.2; const s = snaps(); const tgt = s.reduce((a, b) => Math.abs(b - proj) < Math.abs(a - proj) ? b : a); if (api.rm) set(tgt); else sp = spring({ from: y, to: tgt, v, ...SPR.default, onUpdate: set }); if (q(el, '[data-k="h"]').checked) { hp.textContent = 'Haptic · light impact'; hp.classList.remove('on'); void hp.offsetWidth; hp.classList.add('on'); } });
    return { cleanup: () => sp && sp.stop(), note: 'In Expo this runs on the UI thread with Reanimated and Gesture Handler. Here the same spring and snap logic runs in the browser.' };
  };
})();
