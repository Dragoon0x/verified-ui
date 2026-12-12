// Verified UI live examples · part A: helpers, quality, screens
window.DEMOS = window.DEMOS || {};
window.VD = (() => {
  const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const q = (el, s) => el.querySelector(s);
  const qa = (el, s) => [...el.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const state = { speed: 1 };
  function timers() { const ids = []; return { t(fn, ms) { const id = setTimeout(fn, ms / state.speed); ids.push(id); return id; }, clear() { ids.forEach(clearTimeout); ids.length = 0; } }; }
  function anim(el, frames, opt = {}, rm = false) {
    if (rm) return el.animate([{ opacity: frames[0].opacity ?? 1 }, { opacity: frames[frames.length - 1].opacity ?? 1 }], { duration: 120, easing: 'linear', fill: 'backwards', delay: opt.delay || 0 });
    return el.animate(frames, { duration: 180, easing: EASE, fill: 'backwards', ...opt });  // playbackRate scaled by the stage patch
  }
  // semi-implicit Euler spring, px units, velocity px/s
  function spring({ from = 0, to = 0, v = 0, k = 380, c = 34, m = 1, rest = 0.5, onUpdate, onDone }) {
    let x = from, vel = v, raf, last = performance.now(), stopped = false;
    const step = t => {
      const dt = Math.min(0.032, (t - last) / 1000) * state.speed; last = t;
      for (let i = 0; i < 4; i++) { const h = dt / 4; const f = -k * (x - to) - c * vel; vel += (f / m) * h; x += vel * h; }
      if (Math.abs(vel) < rest * 2 && Math.abs(x - to) < rest) { x = to; vel = 0; onUpdate(x, 0); onDone && onDone(); return; }
      onUpdate(x, vel); if (!stopped) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return { stop() { stopped = true; cancelAnimationFrame(raf); }, get x() { return x; }, get v() { return vel; } };
  }
  const SPR = { snappy: { k: 500, c: 40 }, default: { k: 380, c: 34 }, soft: { k: 260, c: 30 }, bouncy: { k: 420, c: 22 } };
  function seg(name, opts, cur) { return `<div class="d-seg" role="group" aria-label="${esc(name)}">${opts.map(o => `<button type="button" data-v="${esc(o[0])}" aria-pressed="${o[0] === cur}">${esc(o[1])}</button>`).join('')}</div>`; }
  function onSeg(root, fn) { root.addEventListener('click', e => { const b = e.target.closest('.d-seg button'); if (!b) return; qa(b.parentElement, 'button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); fn(b.dataset.v, b); }); }
  function sw(label, on, id) { return `<label class="d-sw"><span>${esc(label)}</span><input type="checkbox" role="switch" ${on ? 'checked' : ''} ${id ? `data-k="${id}"` : ''}><span class="d-sw-t" aria-hidden="true"><span class="d-sw-k"></span></span></label>`; }
  function tween(from, to, ms, fn, rm) { if (rm) { fn(to); return () => {}; } ms = ms / state.speed; const t0 = performance.now(); let raf; const f = t => { const p = Math.min(1, (t - t0) / ms); const e = 1 - Math.pow(1 - p, 3); fn(from + (to - from) * e); if (p < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }
  function roll(el, text, rm) {
    // rolling digits: each char is a column; digits roll, others swap
    const prev = el.dataset.v || '';
    el.dataset.v = text;

    // leading zeros keep every column in place so digits can roll, but they are never shown
    // hide leading zeros of the integer part only, always keeping its last digit
    const run = text.match(/\d+/); const z0 = run ? run.index : 0; let z1 = z0; if (run) while (z1 < z0 + run[0].length - 1 && text[z1] === '0') z1++;
    const isLz = i => i >= z0 && i < z1; const shown = text.slice(0, z0) + text.slice(z1);
    const cols = [...text].map((ch, i) => /\d/.test(ch) ? `<span class="d-roll-c${isLz(i) ? ' lz' : ''}" aria-hidden="true"><span class="d-roll-s" style="transform:translateY(${-Number(ch) * 10}%)">${'0123456789'.split('').map(d => `<span>${d}</span>`).join('')}</span></span>` : `<span aria-hidden="true">${esc(ch)}</span>`).join('');
    if (!prev || prev.length !== text.length || rm) { el.innerHTML = cols + `<span class="sr">${esc(shown)}</span>`; return; }
    const srs = el.querySelector('.sr'); if (srs) srs.textContent = shown;
    const digitIdx = [...text].map((ch, i) => /\d/.test(ch) ? i : -1).filter(i => i >= 0);
    qa(el, '.d-roll-c').forEach((c, k) => c.classList.toggle('lz', isLz(digitIdx[k])));
    const strips = qa(el, '.d-roll-s');
    let di = 0;
    [...text].forEach(ch => { if (/\d/.test(ch)) { strips[di].style.transform = `translateY(${-Number(ch) * 10}%)`; di++; } });
  }
  // slow motion: every WAAPI animation and CSS transition inside the live example plays at state.speed
  const origAnimate = Element.prototype.animate;
  Element.prototype.animate = function (...a) { const an = origAnimate.apply(this, a); if (state.speed !== 1 && this.closest && this.closest('#stage')) an.playbackRate = state.speed; return an; };
  const rate = e => { if (state.speed !== 1 && e.target.closest && e.target.closest('#stage')) e.target.getAnimations().forEach(x => { x.playbackRate = state.speed; }); };
  document.addEventListener('transitionrun', rate, true); document.addEventListener('animationstart', rate, true);
  return { EASE, q, qa, esc, timers, anim, spring, SPR, seg, onSeg, sw, tween, roll, state };
})();

(() => {
  const { q, qa, esc, timers, anim, seg, onSeg, sw, tween, roll } = window.VD;
  const D = window.DEMOS;
  const check = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';

  // ---------- ui-start ----------
  D['ui-start'] = (el, api) => {
    const T = timers();
    const plans = {
      'Build our pricing page': ['ui-profile', 'ui-pricing', 'ui-number-motion', 'ui-verify'],
      'The drawer jumps when I let go': ['ui-sheets', 'ui-gestures', 'ui-verify'],
      'Polish the motion': ['ui-motion-audit', 'ui-micro', 'ui-springs', 'ui-verify'],
      'Is this ready to merge?': ['ui-verify', 'ui-ship'],
    };
    el.innerHTML = `<div class="d-card d-w560"><div class="d-chips">${Object.keys(plans).map(k => `<button class="d-chip" type="button" data-k="${esc(k)}">${esc(k)}</button>`).join('')}</div><div class="d-plan" id="d-plan" aria-live="polite"><span class="muted">Pick a request to see the plan run.</span></div></div>`;
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-k]'); if (!b) return; T.clear();
      const ids = plans[b.dataset.k]; const pl = q(el, '#d-plan');
      pl.innerHTML = `<div class="d-mono d-small">Plan: ${ids.map(i => '/' + i).join(' → ')}</div><ol class="d-steps">${ids.map(i => `<li data-s><span class="d-st">${check}</span><code>/${i}</code><span class="d-state muted">queued</span></li>`).join('')}</ol>`;
      qa(pl, '[data-s]').forEach((li, i) => {
        T.t(() => { li.classList.add('run'); q(li, '.d-state').textContent = 'running'; }, i * 520);
        T.t(() => { li.classList.remove('run'); li.classList.add('done'); q(li, '.d-state').textContent = i === ids.length - 1 ? 'PASS' : 'done'; }, i * 520 + 440);
      });
    });
    return { cleanup: T.clear, note: 'Each request becomes the smallest plan, and every plan ends in /ui-verify.' };
  };

  // ---------- ui-profile ----------
  D['ui-profile'] = (el, api) => {
    const T = timers();
    const files = ['app/globals.css', 'tailwind @theme', 'app/layout.tsx · next/font', 'components/ui · 14 components', 'components.json · @kinetiq'];
    el.innerHTML = `<div class="d-card d-w640 d-grid2">
      <div><div class="d-label">Scan</div><ul class="d-files">${files.map(f => `<li><span class="d-st">${check}</span><code>${f}</code></li>`).join('')}</ul><button class="d-btn ink" type="button" id="go">Run /ui-profile</button></div>
      <div class="d-tokens" id="tok" aria-live="polite"><div class="d-label">design.md</div><div class="muted d-small">Tokens appear here.</div></div></div>`;
    q(el, '#go').addEventListener('click', () => {
      T.clear(); const lis = qa(el, '.d-files li'); lis.forEach(l => l.classList.remove('done'));
      const tok = q(el, '#tok'); tok.innerHTML = '<div class="d-label">design.md</div>';
      lis.forEach((l, i) => T.t(() => l.classList.add('done'), 180 * (i + 1)));
      const rows = [
        `<div class="d-row"><span class="muted d-small">colors</span><span class="d-sw-row">${['--sw-ink', '--sw-muted', '--sw-surface', '--sw-paper', '--sw-green'].map(c => `<span class="d-swatch" style="background:var(${c})"></span>`).join('')}</span></div>`,
        `<div class="d-row"><span class="muted d-small">type</span><code>12 · 14 · 16 · 20 · 32</code></div>`,
        `<div class="d-row"><span class="muted d-small">space</span><code>4 · 8 · 12 · 16 · 24 · 32</code></div>`,
        `<div class="d-row"><span class="muted d-small">radius</span><code>4 · 8 · 12</code></div>`,
        `<div class="d-row"><span class="muted d-small">motion</span><code>120 · 180 · 260 ms</code></div>`,
      ];
      rows.forEach((r, i) => T.t(() => { tok.insertAdjacentHTML('beforeend', r); const n = tok.lastElementChild; anim(n, [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], {}, api.rm); }, 1000 + i * 120));
    });
    return { cleanup: T.clear, note: 'Reads the system already in your code. No screenshots or references to upload.' };
  };

  // ---------- ui-verify ----------
  const CHECKS = [['Accessibility', 1, 1], ['Focus visible', 1, 1], ['Contrast', 0, 1], ['Layout shift', 1, 1], ['Overflow 320 px', 0, 1], ['Tap targets', 0, 1], ['Font families', 1, 1], ['Font sizes', 0, 1], ['Line height', 0, 1], ['Line length', 0, 1], ['Spacing scale', 0, 1], ['Raw colors', 0, 1], ['Arbitrary values', 1, 1], ['Motion', 0, 1], ['Reduced motion', 0, 1], ['AI tells', 0, 1], ['Runtime', 1, 1]];
  D['ui-verify'] = (el, api) => {
    const T = timers(); let phase = 0;
    el.innerHTML = `<div class="d-card d-w560"><div class="d-head"><strong class="d-big" id="sc">–/17</strong><span class="d-verdict" id="vd">Not run</span></div><ul class="d-checks">${CHECKS.map(c => `<li><span>${c[0]}</span><span class="tag">…</span></li>`).join('')}</ul><div class="d-judge" id="jd" hidden></div><div class="d-actions"><button class="d-btn ink" type="button" id="go">Run pass 1</button></div></div>`;
    const go = q(el, '#go'), sc = q(el, '#sc'), vd = q(el, '#vd');
    function run(col) {
      T.clear(); go.disabled = true; const tags = qa(el, '.d-checks .tag'); let pass = 0;
      tags.forEach(t => { t.className = 'tag'; t.textContent = '…'; });
      tags.forEach((t, i) => T.t(() => { const ok = CHECKS[i][col]; pass += ok; t.className = 'tag ' + (ok ? 'pass' : 'fail'); t.textContent = ok ? 'PASS' : 'FAIL'; sc.textContent = `${pass}/17`; if (i === tags.length - 1) done(pass); }, 90 * (i + 1)));
    }
    function done(pass) {
      go.disabled = false;
      if (phase === 1) { vd.textContent = 'FAIL'; vd.className = 'd-verdict fail'; go.textContent = 'Fix and run pass 2'; }
      if (phase === 2) { vd.textContent = 'Needs judge'; vd.className = 'd-verdict'; go.textContent = 'Run visual judge'; }
    }
    go.addEventListener('click', () => {
      if (phase === 0) { phase = 1; run(1); }
      else if (phase === 1) { phase = 2; run(2); }
      else if (phase === 2) {
        phase = 3; const jd = q(el, '#jd'); jd.hidden = false;
        jd.innerHTML = [['Hierarchy', '5.0'], ['Alignment', '4.7'], ['Density', '4.0'], ['Consistency', '5.0']].map(([n, s]) => `<div><span class="muted d-small">${n}</span><strong>${s}</strong></div>`).join('');
        anim(jd, [{ opacity: 0 }, { opacity: 1 }], {}, api.rm);
        vd.textContent = 'PASS'; vd.className = 'd-verdict pass'; go.textContent = 'Start over';
      } else { phase = 0; q(el, '#jd').hidden = true; vd.textContent = 'Not run'; vd.className = 'd-verdict'; sc.textContent = '–/17'; qa(el, '.d-checks .tag').forEach(t => { t.className = 'tag'; t.textContent = '…'; }); go.textContent = 'Run pass 1'; }
    });
    return { cleanup: T.clear, note: 'Real results from the demo pricing page in the repo: 6 of 17, then 17 of 17, then the judge.' };
  };

  // ---------- ui-ship ----------
  D['ui-ship'] = (el) => {
    const gates = [['score', 'Fresh scorecard PASS on 3 routes'], ['states', 'Loading, empty and error states exist'], ['kbd', 'Keyboard pass, focus visible'], ['copy', 'No filler or placeholder copy'], ['tokens', 'No new literals in the diff'], ['console', 'No console errors']];
    el.innerHTML = `<div class="d-card d-w560"><div class="d-gates">${gates.map(g => sw(g[1], true, g[0])).join('')}</div><div class="d-ship" id="out" aria-live="polite"></div></div>`;
    const out = q(el, '#out');
    function upd() {
      const off = qa(el, 'input[data-k]').filter(i => !i.checked).map(i => gates.find(g => g[0] === i.dataset.k)[1]);
      out.className = 'd-ship ' + (off.length ? 'fail' : 'pass');
      out.innerHTML = off.length ? `<strong>VERDICT: BLOCK</strong><ul>${off.map(o => `<li>${esc(o)}</li>`).join('')}</ul>` : '<strong>VERDICT: SHIP</strong><div class="d-small">Every gate passed on every changed route.</div>';
    }
    el.addEventListener('change', upd); upd();
    return { note: 'Turn a gate off to see BLOCK. The default answer is BLOCK; SHIP is earned.' };
  };

  // ---------- ui-stress ----------
  D['ui-stress'] = (el) => {
    el.innerHTML = `<div class="d-w560 d-stack">
      <div class="d-controls">${sw('Stress content', false, 'stress')}${sw('Apply fixes', false, 'fix')}</div>
      <div class="d-stress" id="box"><div class="d-av">MC</div><div class="d-who"><div class="d-name" id="nm">Maya Chen</div><div class="d-mail muted" id="ml">maya@northbill.app</div></div><div class="d-amt" id="amt">$1,240.00</div><span class="tag pass">Paid</span></div></div>`;
    const box = q(el, '#box');
    function upd() {
      const s = q(el, '[data-k="stress"]').checked, f = q(el, '[data-k="fix"]').checked;
      q(el, '#nm').textContent = s ? 'Wolfeschlegelsteinhausenbergerdorff Nguyễn' : 'Maya Chen';
      q(el, '#ml').textContent = s ? 'firstname.middlename.lastname+billing@subdomain.company-name.co.uk' : 'maya@northbill.app';
      q(el, '#amt').textContent = s ? (f ? '$1.23B' : '$1,234,567,890.12') : '$1,240.00';
      q(el, '.d-av').textContent = s ? 'WN' : 'MC';
      box.classList.toggle('fixed', f);
      q(el, '#nm').title = q(el, '#nm').textContent; q(el, '#ml').title = q(el, '#ml').textContent;
    }
    el.addEventListener('change', upd);
    return { note: 'Turn on stress content to break the row, then apply the fixes: truncation with titles, abbreviation, min-width 0.' };
  };

  // ---------- ui-critique ----------
  D['ui-critique'] = (el) => {
    const f = [
      ['Major', 'Plan buttons', 'Pro and Team buttons are both filled', 'the recommended plan does not stand out', 'make only Pro filled'],
      ['Major', 'Hero subline', 'runs 96 characters per line', 'long lines slow reading', 'cap the column at 60ch'],
      ['Minor', 'Footer links', 'sit 8 px right of the content edge', 'breaks the shared left edge', 'remove the extra inline padding'],
    ];
    el.innerHTML = `<div class="d-w640 d-grid2">
      <div class="d-wire" aria-label="Screen under review"><div class="wf-bar w60"></div><div class="wf-bar w90 thin"></div><div class="d-wire-cards"><div class="wf-card"><div class="wf-bar w40"></div><div class="wf-btn"></div></div><div class="wf-card"><div class="wf-bar w40"></div><div class="wf-btn ink"></div></div><div class="wf-card"><div class="wf-bar w40"></div><div class="wf-btn ink"></div></div></div><div class="wf-bar w30 thin off"></div>
        <button class="d-pin" style="top:20%;left:84%" data-i="1" type="button" aria-label="Finding 2"><span>2</span></button><button class="d-pin" style="top:62%;left:88%" data-i="0" type="button" aria-label="Finding 1"><span>1</span></button><button class="d-pin" style="top:86%;left:40%" data-i="2" type="button" aria-label="Finding 3"><span>3</span></button></div>
      <ol class="d-findings">${f.map((x, i) => `<li data-i="${i}"><button type="button" data-i="${i}"><span class="tag ${x[0] === 'Major' ? 'fail' : ''}">${x[0]}</span> <strong>${esc(x[1])}</strong></button><div class="d-small muted">${esc(x[2])} → ${esc(x[3])} → <span style="color:var(--text)">${esc(x[4])}</span></div></li>`).join('')}</ol></div>`;
    el.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; const i = b.dataset.i; qa(el, '[data-i]').forEach(x => x.classList.toggle('on', x.dataset.i === i)); });
    return { note: 'Every finding names the element, the problem, why it matters and the fix. Click a pin.' };
  };

  // ---------- ui-learn ----------
  D['ui-learn'] = (el) => {
    const rules = {
      shadow: ['Never use shadows on cards', 'Cards: no shadows, separate with a 1 px border. Reason: shadows read as dated in this product.'],
      case: ['Buttons in sentence case', 'Buttons: sentence case labels, never all caps. Reason: easier to read.'],
      dense: ['Tables feel too loose', 'Tables: 40 px rows, 12 px cell padding. Reason: people scan many rows at once.'],
    };
    el.innerHTML = `<div class="d-w640 d-grid2"><div class="d-stack"><div class="d-label">Your correction</div><div class="d-chips">${Object.entries(rules).map(([k, r]) => `<button class="d-chip" type="button" data-r="${k}">${esc(r[0])}</button>`).join('')}</div>
      <div class="d-prev" id="pv"><div class="d-prev-card"><strong>Starter plan</strong><div class="d-small muted">For freelancers</div><span class="d-btn ink d-fake">GET STARTED</span></div><div class="d-prev-table"><div>Order 1042</div><div>Order 1043</div><div>Order 1044</div></div></div></div>
      <div class="d-mdfile"><div class="d-label">design.md · House rules</div><ul id="rl" class="d-mono d-small"><li class="muted">No rules yet.</li></ul></div></div>`;
    const pv = q(el, '#pv'), rl = q(el, '#rl'); const on = new Set();
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-r]'); if (!b || on.has(b.dataset.r)) return; on.add(b.dataset.r); b.disabled = true;
      if (on.size === 1) rl.innerHTML = '';
      rl.insertAdjacentHTML('beforeend', `<li>2026-12-12 · ${esc(rules[b.dataset.r][1])}</li>`);
      pv.classList.add('r-' + b.dataset.r);
      if (b.dataset.r === 'case') q(pv, '.d-fake').textContent = 'Get started';
    });
    return { note: 'A correction becomes a written rule every future session reads. The preview follows it.' };
  };

  // ---------- ui-landing ----------
  D['ui-landing'] = (el) => {
    el.innerHTML = `<div class="d-w640 d-stack"><div>${seg('Version', [['generic', 'Generic'], ['verified', 'Verified']], 'verified')}</div><div class="d-browser" id="lp"></div></div>`;
    const lp = q(el, '#lp');
    const V = {
      verified: `<div class="lp-nav"><strong>Northbill</strong><span class="wf-bar w20 thin"></span><span class="d-btn ink d-fake sm">Start free</span></div><div class="lp-hero"><div class="lp-copy"><div class="lp-h">Send invoices in 40 currencies</div><div class="d-small muted">Recurring billing, EU and US tax, payouts in 2 business days. Free for 3 clients.</div><span class="d-btn ink d-fake sm">Start free</span></div><div class="lp-shot"><div class="wf-bar w60 thin"></div><div class="wf-bar w90 thin"></div><div class="wf-bar w80 thin"></div><div class="wf-bar w40 thin"></div></div></div><div class="lp-feat"><div class="wf-card big"><div class="d-small"><strong>Tax handled</strong></div><div class="wf-bar w80 thin"></div></div><div class="wf-card"><div class="d-small"><strong>Dunning</strong></div></div><div class="wf-card"><div class="d-small"><strong>Payouts</strong></div></div></div>`,
      generic: `<div class="lp-nav"><strong>Northbill</strong><span class="wf-bar w20 thin"></span><span class="d-btn d-fake sm">Learn more</span></div><div class="lp-hero center"><div class="lp-copy"><div class="lp-h">Unlock the power of seamless billing</div><div class="d-small muted">The all-in-one platform that helps teams do more.</div><span class="d-btn ink d-fake sm">Get started</span></div></div><div class="lp-feat three"><div class="wf-card"><span class="wf-ic"></span><div class="wf-bar w60 thin"></div></div><div class="wf-card"><span class="wf-ic"></span><div class="wf-bar w60 thin"></div></div><div class="wf-card"><span class="wf-ic"></span><div class="wf-bar w60 thin"></div></div></div>`,
    };
    lp.innerHTML = V.verified;
    onSeg(el, v => { lp.innerHTML = V[v]; });
    return { note: 'Same product, two pages. The verified one is built from facts: a concrete headline, a real product view, varied feature sizes.' };
  };

  // ---------- ui-dashboard ----------
  D['ui-dashboard'] = (el, api) => {
    const data = { '7': [[48210, 12], [1284, 8], [37.5, -3]], '30': [[201480, 18], [5302, 11], [38.0, 2]], '90': [[588900, 9], [15880, 6], [37.1, -1]] };
    const bars = { '7': [40, 62, 55, 70, 66, 82, 74], '30': [52, 58, 61, 67, 72, 70, 88], '90': [60, 64, 58, 72, 76, 81, 90] };
    const names = ['Revenue', 'Orders', 'Avg order'];
    const fmt = [v => '$' + Math.round(v).toLocaleString('en-US'), v => Math.round(v).toLocaleString('en-US'), v => '$' + v.toFixed(1)];
    el.innerHTML = `<div class="d-w640 d-stack"><div class="d-row-sb"><strong>Store overview</strong>${seg('Range', [['7', '7 days'], ['30', '30 days'], ['90', '90 days']], '30')}</div>
      <div class="d-kpis">${names.map((n, i) => `<div class="d-kpi"><span class="muted d-small">${n}</span><strong class="d-num" data-i="${i}">–</strong><span class="d-delta" data-d="${i}"></span></div>`).join('')}</div>
      <div class="d-chart" role="img" aria-label="Revenue by week, trending up">${bars['30'].map(h => `<span style="transform:scaleY(${h / 100})"></span>`).join('')}</div></div>`;
    let cur = data['30'].map(x => x[0]); const stops = [];
    function show(r) {
      stops.forEach(s => s()); stops.length = 0;
      data[r].forEach(([v, d], i) => {
        const n = q(el, `[data-i="${i}"]`); const from = cur[i];
        stops.push(tween(from, v, 600, x => { n.textContent = fmt[i](x); cur[i] = x; }, api.rm));
        const dl = q(el, `[data-d="${i}"]`); dl.className = 'd-delta ' + (d >= 0 ? 'up' : 'down'); dl.textContent = (d >= 0 ? '▲ +' : '▼ ') + d + '% vs previous';
      });
      qa(el, '.d-chart span').forEach((s, i) => { s.style.transform = `scaleY(${bars[r][i] / 100})`; });
    }
    data['30'].forEach(([v], i) => { q(el, `[data-i="${i}"]`).textContent = fmt[i](v); });
    show('30');
    onSeg(el, show);
    return { cleanup: () => stops.forEach(s => s()), note: 'Switch the range: values tween in tabular figures, deltas carry an arrow and a sign, not color alone.' };
  };

  // ---------- ui-onboarding ----------
  D['ui-onboarding'] = (el, api) => {
    const steps = [
      ['Name your workspace', 'This is what your team will see.', '<label class="d-field"><span>Workspace name</span><input type="text" value="Northbill Studio" autocomplete="organization"></label>'],
      ['Invite your team', 'You can do this later in settings.', '<label class="d-field"><span>Email addresses</span><input type="email" placeholder="sam@northbill.app" autocomplete="off"></label>'],
      ['Pick a template', 'Templates set up your first project.', '<div class="d-radios">' + ['Engineering', 'Marketing', 'Personal'].map((t, i) => `<label><input type="radio" name="tpl" ${i ? '' : 'checked'}><span>${t}</span></label>`).join('') + '</div>'],
      ['You are in', 'Your first project is ready with 6 starter tasks.', '<div class="d-done">' + check + '<span>Engineering workspace created</span></div>'],
    ];
    let i = 0;
    el.innerHTML = `<div class="d-card d-w440"><div class="d-row-sb"><span class="d-small muted" id="st"></span><span class="d-small muted">Northbill</span></div><div class="d-prog"><span id="pb"></span></div><div id="body"></div><div class="d-actions sb"><button class="d-btn" type="button" id="bk">Back</button><button class="d-btn ink" type="button" id="nx"></button></div></div>`;
    function show(dir) {
      const s = steps[i]; const b = q(el, '#body');
      b.innerHTML = `<div class="d-step"><strong>${s[0]}</strong><div class="d-small muted">${s[1]}</div>${s[2]}</div>`;
      q(el, '#st').textContent = `Step ${i + 1} of ${steps.length}`;
      q(el, '#pb').style.transform = `scaleX(${(i + 1) / steps.length})`;
      q(el, '#bk').style.visibility = i ? 'visible' : 'hidden';
      q(el, '#nx').textContent = i === steps.length - 1 ? 'Open project' : i === 2 ? 'Create workspace' : 'Continue';
      if (dir) anim(b.firstElementChild, [{ opacity: 0, transform: `translateX(${dir * 16}px)` }, { opacity: 1, transform: 'none' }], { duration: 200 }, api.rm);
    }
    q(el, '#nx').addEventListener('click', () => { if (i < steps.length - 1) { i++; show(1); } else { i = 0; show(-1); } });
    q(el, '#bk').addEventListener('click', () => { if (i) { i--; show(-1); } });
    show(0);
    return { note: 'Four steps, progress in words and a bar, Back on every step, and the last step lands in the product.' };
  };

  // ---------- ui-pricing ----------
  D['ui-pricing'] = (el, api) => {
    const P = [['Starter', '9', '90', 'Freelancers'], ['Growth', '29', '290', 'Small teams'], ['Scale', '99', '990', 'Finance teams']];
    el.innerHTML = `<div class="d-w640 d-stack"><div class="d-row-sb wrap"><strong>Pricing</strong><div class="d-row wrap">${seg('Billing period', [['m', 'Monthly'], ['y', 'Yearly']], 'm')}<span class="d-small" style="color:var(--pass)">2 months free</span></div></div>
      <div class="d-plans">${P.map((p, i) => `<div class="d-plan-c ${i === 1 ? 'rec' : ''}"><div class="d-row-sb"><strong>${p[0]}</strong>${i === 1 ? '<span class="tag">Most chosen</span>' : ''}</div><div class="d-small muted">${p[3]}</div><div class="d-price"><span>$</span><span class="d-roll" data-p="${i}"></span><span class="d-small muted" data-per>/mo</span></div><span class="d-btn ${i === 1 ? 'ink' : ''} d-fake">Choose ${p[0]}</span></div>`).join('')}</div></div>`;
    function show(per) { P.forEach((p, i) => { const v = per === 'y' ? p[2] : p[1]; roll(q(el, `[data-p="${i}"]`), v.padStart(3, ' ').trim().padStart(per === 'y' ? 3 : 2, '0'), api.rm); }); qa(el, '[data-per]').forEach(x => { x.textContent = per === 'y' ? '/yr' : '/mo'; }); }
    // render both lengths with equal digit count so digits roll
    P.forEach((p, i) => roll(q(el, `[data-p="${i}"]`), p[1].padStart(3, '0'), true));
    function show2(per) { P.forEach((p, i) => roll(q(el, `[data-p="${i}"]`), (per === 'y' ? p[2] : p[1]).padStart(3, '0'), api.rm)); qa(el, '[data-per]').forEach(x => { x.textContent = per === 'y' ? '/yr' : '/mo'; }); }
    onSeg(el, show2);
    return { note: 'Prices roll digit by digit in tabular figures, so the cards never shift. One recommended plan, one visual difference.' };
  };

  // ---------- ui-settings ----------
  D['ui-settings'] = (el, api) => {
    const T = timers();
    el.innerHTML = `<div class="d-card d-w560 d-rel"><strong>Notifications</strong><div class="d-small muted">Saved instantly. Undo from the confirmation.</div>
      <div class="d-set">${sw('Email me when an invoice is paid', true, 'a')}${sw('Weekly summary every Monday', false, 'b')}</div>
      <strong style="display:block;margin-top:24px">General</strong><label class="d-field"><span>Workspace name</span><input type="text" id="nm" value="Northbill Studio" autocomplete="off"></label>
      <div class="d-savebar" id="bar" inert><span class="d-small">Unsaved changes</span><span class="d-row"><button class="d-btn" type="button" id="dc">Discard</button><button class="d-btn ink" type="button" id="sv">Save</button></span></div>
      <div class="d-mini-toast" id="tt" role="status"></div></div>`;
    const tt = q(el, '#tt'), bar = q(el, '#bar'), nm = q(el, '#nm'); const orig = nm.value; let last;
    function toast(msg, undo) { tt.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button type="button" class="d-link" id="un">Undo</button>' : ''}`; tt.classList.add('on'); T.clear(); T.t(() => tt.classList.remove('on'), 4000); }
    el.addEventListener('change', e => { if (e.target.matches('[data-k]')) { last = e.target; toast('Saved', true); } });
    el.addEventListener('click', e => {
      if (e.target.id === 'un' && last) { last.checked = !last.checked; toast('Restored'); }
      if (e.target.id === 'dc') { nm.value = orig; upd(); }
      if (e.target.id === 'sv') { const o = nm.value; nm.dataset.o = o; toast('Workspace renamed'); bar.classList.remove('on'); bar.inert = true; }
    });
    function upd() { const dirty = nm.value !== (nm.dataset.o || orig); bar.classList.toggle('on', dirty); bar.inert = !dirty; }
    nm.addEventListener('input', upd);
    return { cleanup: T.clear, note: 'Toggles save instantly with undo. Text fields use an explicit save bar that appears only when something changed.' };
  };

  // ---------- ui-forms ----------
  D['ui-forms'] = (el, api) => {
    const T = timers();
    el.innerHTML = `<form class="d-card d-w440 d-form" novalidate>
      <label class="d-field"><span>Email address</span><input type="email" name="email" autocomplete="email" inputmode="email" aria-describedby="e-err"><span class="d-err" id="e-err"></span></label>
      <label class="d-field"><span>Password</span><input type="password" name="pw" autocomplete="new-password" aria-describedby="p-rules"><span class="d-rules" id="p-rules"><span data-r="len">At least 12 characters</span><span data-r="num">Includes a number</span></span></label>
      <button class="d-btn ink full" type="submit" id="sb">Create account</button><div class="d-small" id="ok" role="status"></div></form>`;
    const f = q(el, 'form'), em = f.email, pw = f.pw, err = q(el, '#e-err');
    const vEmail = () => { const v = em.value.trim(); const m = !v ? 'Enter your email address' : !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) ? 'Enter an email like name@company.com' : ''; err.textContent = m; em.setAttribute('aria-invalid', String(!!m)); return !m; };
    em.addEventListener('blur', vEmail);
    em.addEventListener('input', () => { if (em.getAttribute('aria-invalid') === 'true') vEmail(); });
    pw.addEventListener('input', () => { q(el, '[data-r="len"]').classList.toggle('ok', pw.value.length >= 12); q(el, '[data-r="num"]').classList.toggle('ok', /\d/.test(pw.value)); });
    f.addEventListener('submit', e => {
      e.preventDefault(); const okE = vEmail(); const okP = pw.value.length >= 12 && /\d/.test(pw.value);
      if (!okE) { em.focus(); return; } if (!okP) { pw.focus(); return; }
      const b = q(el, '#sb'); b.style.minWidth = b.offsetWidth + 'px'; b.disabled = true; b.innerHTML = '<span class="d-spin" aria-hidden="true"></span>Creating account…';
      T.t(() => { b.disabled = false; b.textContent = 'Create account'; q(el, '#ok').textContent = 'Account created. Check your inbox to confirm.'; }, 1200);
    });
    return { cleanup: T.clear, note: 'Leave the email field to validate it. Errors say how to fix them, the button keeps its width while pending.' };
  };

  // ---------- ui-tables ----------
  D['ui-tables'] = (el) => {
    const rows = [['1042', 'Maya Chen', 'Paid', 1240], ['1043', 'Omar Haddad', 'Pending', 86.5], ['1044', 'Lena Fischer', 'Paid', 420], ['1045', 'Kenji Watanabe', 'Refunded', 199], ['1046', 'Ana Souza', 'Paid', 3105.2], ['1047', 'Priya Nair', 'Pending', 64], ['1048', 'Tom Becker', 'Paid', 980]];
    let st = 'all', dir = -1, qy = '';
    el.innerHTML = `<div class="d-w640 d-stack d-tbl-wrap"><div class="d-row-sb wrap"><label class="d-search"><span class="sr">Search orders</span><input type="search" placeholder="Search customer or order" id="qq"></label>${seg('Status', [['all', 'All'], ['Paid', 'Paid'], ['Pending', 'Pending'], ['Refunded', 'Refunded']], 'all')}</div>
      <div class="d-tbl" id="tb"></div><div class="d-small muted" id="cnt" aria-live="polite"></div></div>`;
    const fmt = v => '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    function draw() {
      const list = rows.filter(r => (st === 'all' || r[2] === st) && (r[1] + ' ' + r[0]).toLowerCase().includes(qy)).sort((a, b) => (a[3] - b[3]) * dir);
      const tb = q(el, '#tb');
      if (!list.length) { tb.innerHTML = `<div class="d-empty"><strong>No orders match</strong><div class="d-small muted">${qy ? `“${esc(qy)}” ` : ''}${st !== 'all' ? 'in ' + st : ''}</div><button class="d-btn" type="button" id="clr">Clear filters</button></div>`; }
      else tb.innerHTML = `<div class="d-tr d-th"><span>Order</span><span>Customer</span><span>Status</span><button type="button" class="d-sort" id="srt" aria-label="Sort by total, ${dir < 0 ? 'descending' : 'ascending'}">Total ${dir < 0 ? '↓' : '↑'}</button></div>` + list.map(r => `<div class="d-tr"><span class="d-mono">#${r[0]}</span><span class="d-trunc">${esc(r[1])}</span><span><span class="tag ${r[2] === 'Paid' ? 'pass' : r[2] === 'Refunded' ? 'fail' : ''}">${r[2]}</span></span><span class="num">${fmt(r[3])}</span></div>`).join('');
      q(el, '#cnt').textContent = `${list.length} of ${rows.length} orders`;
    }
    onSeg(el, v => { st = v; draw(); });
    q(el, '#qq').addEventListener('input', e => { qy = e.target.value.toLowerCase().trim(); draw(); });
    el.addEventListener('click', e => { if (e.target.id === 'srt') { dir *= -1; draw(); q(el, '#srt').focus(); } if (e.target.id === 'clr') { qy = ''; st = 'all'; q(el, '#qq').value = ''; qa(el, '.d-seg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === 'all'))); draw(); } });
    draw();
    return { note: 'Search, filter and sort. Numbers right-aligned in tabular figures. Narrow the window: rows become cards below 560 px.' };
  };

  // ---------- ui-empty-states ----------
  D['ui-empty-states'] = (el) => {
    const S = {
      loading: `<div class="d-sk-list" aria-busy="true" aria-label="Loading projects">${'<div class="d-sk-row"><span class="d-sk w30"></span><span class="d-sk w60"></span></div>'.repeat(4)}</div>`,
      empty: `<div class="d-empty"><svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="8" width="22" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5 13h22" stroke="currentColor" stroke-width="1.5"/></svg><strong>No projects yet</strong><div class="d-small muted">Projects hold your designs and the reviews on them.</div><span class="d-btn ink d-fake">Create first project</span></div>`,
      none: `<div class="d-empty"><strong>No projects match “onboarding”</strong><div class="d-small muted">Check the spelling or search all workspaces.</div><span class="d-btn d-fake">Clear search</span></div>`,
      error: `<div class="d-empty"><strong>Projects did not load</strong><div class="d-small muted">The connection dropped. Your work is safe. Reference VUI-4021.</div><span class="d-btn d-fake">Try again</span></div>`,
      ok: `<div class="d-list">${['Checkout redesign', 'Mobile onboarding', 'Pricing v3', 'Settings audit'].map(n => `<div class="d-li"><span>${n}</span><span class="d-small muted">Edited 2h ago</span></div>`).join('')}</div>`,
    };
    el.innerHTML = `<div class="d-w560 d-stack">${seg('State', [['loading', 'Loading'], ['empty', 'Empty'], ['none', 'No results'], ['error', 'Error'], ['ok', 'Loaded']], 'empty')}<div class="d-card d-h240" id="box">${S.empty}</div></div>`;
    onSeg(el, v => { q(el, '#box').innerHTML = S[v]; });
    return { note: 'Five states for one view. The skeleton matches the loaded rows exactly, so nothing shifts when data lands.' };
  };

  // ---------- ui-auth ----------
  D['ui-auth'] = (el, api) => {
    const T = timers(); let left = 0;
    el.innerHTML = `<div class="d-card d-w400" id="au"></div>`;
    const au = q(el, '#au');
    function stepEmail() {
      au.innerHTML = `<form class="d-form" novalidate><strong>Sign in to Northbill</strong><label class="d-field"><span>Email address</span><input type="email" name="u" autocomplete="username" inputmode="email" value="maya@northbill.app"></label><button class="d-btn ink full" type="submit">Continue with email</button><div class="d-small muted">We send a 6-digit code. No password needed.</div></form>`;
      q(au, 'form').addEventListener('submit', e => { e.preventDefault(); stepCode(q(au, 'input').value); });
    }
    function stepCode(mail) {
      au.innerHTML = `<form class="d-form" novalidate><strong>Check your email</strong><div class="d-small muted">Code sent to ${esc(mail)}</div><label class="d-field"><span>6-digit code</span><input class="d-otp" name="c" autocomplete="one-time-code" inputmode="numeric" pattern="[0-9]*" maxlength="6" placeholder="······"></label><div class="d-row-sb"><button type="button" class="d-link" id="rs" disabled>Resend code</button><button type="button" class="d-link" id="ch">Wrong email?</button></div><div class="d-small" role="status" id="st">Demo: type any 6 digits.</div></form>`;
      const inp = q(au, '.d-otp'); inp.focus();
      inp.addEventListener('input', () => { inp.value = inp.value.replace(/\D/g, '').slice(0, 6); if (inp.value.length === 6) { q(au, '#st').textContent = 'Signing in…'; T.t(() => { au.innerHTML = `<div class="d-done">${check}<span>Signed in. Taking you back to Invoices.</span></div><button class="d-btn" type="button" id="again">Start over</button>`; q(au, '#again').addEventListener('click', stepEmail); }, 700); } });
      q(au, '#ch').addEventListener('click', stepEmail);
      left = 30; const rs = q(au, '#rs');
      const tick = () => { if (!rs.isConnected) return; if (left > 0) { rs.textContent = `Resend in ${left}s`; left--; T.t(tick, 1000); } else { rs.disabled = false; rs.textContent = 'Resend code'; } };
      tick();
    }
    stepEmail();
    return { cleanup: T.clear, note: 'One code input that paste fills and that submits on the sixth digit. Resend waits 30 seconds.' };
  };
})();
