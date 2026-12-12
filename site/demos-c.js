// Verified UI live examples · part C: foundations and overview proof
(() => {
  const { q, qa, esc, seg, onSeg, sw, anim } = window.VD;
  const D = window.DEMOS;

  // ---------- ui-typography ----------
  D['ui-typography'] = (el) => {
    let base = 16, ratio = 1.25;
    const roles = [['Display', 4], ['Title', 3], ['Heading', 2], ['Lead', 1], ['Body', 0], ['Small', -1]];
    el.innerHTML = `<div class="d-w640 d-stack"><div class="d-row-sb wrap">${seg('Base size', [['15', '15 px'], ['16', '16 px'], ['17', '17 px']], '16')}${seg('Scale ratio', [['1.2', '1.2'], ['1.25', '1.25'], ['1.333', '1.333']], '1.25')}</div><div class="d-card"><svg id="ty" width="100%" height="300" role="img" aria-label="Type scale specimen"></svg></div><div class="d-small muted" id="cnt"></div></div>`;
    const ty = q(el, '#ty');
    function draw() {
      let y = 0; const parts = [];
      roles.forEach(([r, step]) => { const px = Math.round(base * Math.pow(ratio, step)); y += px * 1.25 + 8; parts.push(`<text x="0" y="${y}" font-size="${px}" font-weight="${step >= 2 ? 600 : 400}" fill="var(--text)" font-family="var(--sans)">${r}</text><text x="100%" y="${y}" text-anchor="end" font-size="12" fill="var(--muted)" font-family="var(--mono)">${px} px</text>`); });
      ty.setAttribute('height', String(Math.ceil(y + 12))); ty.innerHTML = parts.join('');
      q(el, '#cnt').textContent = `6 roles, 6 sizes. Line height: 1.5 for body, 1.2 for titles.`;
    }
    onSeg(el, (v, b) => { if (b.parentElement.getAttribute('aria-label') === 'Base size') base = +v; else ratio = +v; draw(); });
    draw();
    return { note: 'Roles first, then sizes. The scale caps at six sizes, which is the same limit the verify engine enforces per screen.' };
  };

  // ---------- ui-color ----------
  D['ui-color'] = (el) => {
    const C = [['Ink', '--sw-ink'], ['Muted', '--sw-muted'], ['Light gray', '--sw-light'], ['Green', '--sw-green'], ['Paper', '--sw-paper'], ['White', '--sw-white'], ['Surface', '--sw-surface']];
    let fg = '--sw-ink', bg = '--sw-paper';
    const val = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
    const rgb = c => { if (c.startsWith('#')) { const h = c.length === 4 ? [...c.slice(1)].map(x => x + x).join('') : c.slice(1, 7); return [0, 2, 4].map(k => parseInt(h.slice(k, k + 2), 16)); } return (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number); };
    const lum = c => { const v = rgb(c).map(x => x / 255).map(x => x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
    const row = (role, label) => `<div><div class="d-small muted">${label}</div><div class="d-swatches" data-role="${role}">${C.map(c => `<button type="button" class="d-swb" data-c="${c[1]}" aria-label="${label} ${c[0]}" aria-pressed="${c[1] === (role === 'fg' ? fg : bg)}"><span style="background:var(${c[1]})"></span></button>`).join('')}</div></div>`;
    el.innerHTML = `<div class="d-w560 d-stack"><div class="d-grid2">${row('fg', 'Text')}${row('bg', 'Background')}</div>
      <div class="d-sample" id="sm"><strong>Invoice #1042 is paid</strong><div>Maya Chen paid $1,240.00 on March 12.</div></div><div class="d-row-sb"><strong class="d-big d-tab" id="rt"></strong><span id="vr"></span></div></div>`;
    function draw() {
      const sm = q(el, '#sm'); sm.style.color = `var(${fg})`; sm.style.background = `var(${bg})`; const r = ratio(val(fg), val(bg));
      q(el, '#rt').textContent = r.toFixed(2) + ':1';
      q(el, '#vr').innerHTML = `<span class="tag ${r >= 4.5 ? 'pass' : 'fail'}">Body ${r >= 4.5 ? 'PASS' : 'FAIL'}</span> <span class="tag ${r >= 3 ? 'pass' : 'fail'}">Large ${r >= 3 ? 'PASS' : 'FAIL'}</span>`;
    }
    el.addEventListener('click', e => { const b = e.target.closest('.d-swb'); if (!b) return; const role = b.parentElement.dataset.role; qa(b.parentElement, '.d-swb').forEach(x => x.setAttribute('aria-pressed', String(x === b))); if (role === 'fg') fg = b.dataset.c; else bg = b.dataset.c; draw(); });
    draw();
    return { note: 'Pick any pair. Every token pair in your system gets this check before it ships, in light and dark.' };
  };

  // ---------- ui-layout ----------
  D['ui-layout'] = (el) => {
    el.innerHTML = `<div class="d-w640 d-stack"><div class="d-row-sb wrap">${seg('Spacing', [['on', 'On the scale'], ['off', 'Eyeballed']], 'on')}${sw('Show grid', false, 'grid')}</div><div class="d-lay" id="ly"><div class="d-lay-grid" aria-hidden="true">${'<span></span>'.repeat(12)}</div><div class="d-lay-h wf-bar w40"></div><div class="d-lay-row"><div class="wf-card"><div class="wf-bar w60 thin"></div><div class="wf-bar w90 thin"></div></div><div class="wf-card"><div class="wf-bar w60 thin"></div><div class="wf-bar w90 thin"></div></div><div class="wf-card"><div class="wf-bar w60 thin"></div><div class="wf-bar w90 thin"></div></div></div><div class="d-lay-f"><div class="wf-bar w30 thin"></div><div class="wf-btn ink"></div></div></div></div>`;
    const ly = q(el, '#ly');
    onSeg(el, v => ly.classList.toggle('off', v === 'off'));
    el.addEventListener('change', e => { if (e.target.dataset.k === 'grid') ly.classList.toggle('grid', e.target.checked); });
    return { note: 'Switch to eyeballed spacing and turn on the grid: ragged edges and uneven gaps appear. The scale version shares every edge.' };
  };

  // ---------- ui-dark-mode ----------
  D['ui-dark-mode'] = (el) => {
    el.innerHTML = `<div class="d-w440 d-stack">${seg('Theme', [['light', 'Light'], ['dark', 'Dark'], ['system', 'System']], 'light')}<div class="d-theme" id="th" data-t="light"><div class="d-row-sb"><strong>Payouts</strong><span class="d-th-badge">Paid</span></div><div class="d-th-muted">Next payout March 14</div><div class="d-th-card"><span>$4,210.00</span><span class="d-th-muted">to account ending 4417</span></div><span class="d-th-btn">View history</span></div><div class="d-small muted" id="sys"></div></div>`;
    const th = q(el, '#th'); const mq = matchMedia('(prefers-color-scheme: dark)');
    onSeg(el, v => { const t = v === 'system' ? (mq.matches ? 'dark' : 'light') : v; th.dataset.t = t; q(el, '#sys').textContent = v === 'system' ? `System is ${t} on this device.` : ''; });
    return { note: 'Dark is its own palette: tinted near-black, off-white text, surfaces that get lighter as they rise, a lighter accent.' };
  };

  // ---------- ui-icons ----------
  D['ui-icons'] = (el) => {
    const I = {
      home: '<path d="M3 8l5-4.5L13 8v5H3z" fill="none" stroke="currentColor" stroke-width="1.5"/>',
      bell: '<path d="M4 11V7a4 4 0 018 0v4l1 1H3zM6.5 13.5a1.5 1.5 0 003 0" fill="none" stroke="currentColor" stroke-width="1.5"/>',
      gear: '<circle cx="8" cy="8" r="2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 2v2M8 12v2M2 8h2M12 8h2M3.8 3.8l1.4 1.4M10.8 10.8l1.4 1.4M3.8 12.2l1.4-1.4M10.8 5.2l1.4-1.4" stroke="currentColor" stroke-width="1.5"/>',
      user: '<circle cx="8" cy="5.5" r="2.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M3 13.5a5 5 0 0110 0" fill="none" stroke="currentColor" stroke-width="1.5"/>',
    };
    const one = n => `<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">${I[n]}</svg>`;
    const rows = [['home', 'Home'], ['bell', 'Notifications'], ['gear', 'Settings'], ['user', 'Account']];
    const mixed = ['<span aria-hidden="true">🏠</span>', `<svg width="22" height="22" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 11V7a4 4 0 018 0v4l1 1H3z" fill="currentColor"/></svg>`, `<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">${I.gear.replace(/1.5/g, '2.5')}</svg>`, '<span aria-hidden="true">👤</span>'];
    el.innerHTML = `<div class="d-w440 d-stack">${seg('Icons', [['one', 'One set'], ['mixed', 'Mixed']], 'one')}<div class="d-card d-icons" id="ic"></div></div>`;
    function draw(m) { q(el, '#ic').innerHTML = rows.map((r, i) => `<div class="d-ic-row">${m === 'mixed' ? mixed[i] : one(r[0])}<span>${r[1]}</span></div>`).join('') + `<div class="d-row"><button class="d-ibtn" type="button" aria-label="Search">${'<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10.5 10.5L14 14" stroke="currentColor" stroke-width="1.5"/></svg>'}</button><span class="d-small muted">Icon-only buttons get an aria-label and a tooltip.</span></div>`; }
    onSeg(el, draw); draw('one');
    return { note: 'One set, one 1.5 px stroke, 16 px beside 14 px text. Switch to mixed to see emoji, filled and heavy icons fighting each other.' };
  };

  // ---------- ui-copy ----------
  D['ui-copy'] = (el) => {
    const V = {
      after: ['Create project', 'Card declined. Try another card or contact your bank.', 'No projects yet', 'Projects hold your designs and the reviews on them.', 'Delete “Pricing v3” and its 12 reviews?'],
      before: ['Submit', 'Error: something went wrong!', 'Nothing here', 'Unlock the power of seamless collaboration.', 'Are you sure?'],
    };
    el.innerHTML = `<div class="d-w440 d-stack">${seg('Copy', [['after', 'Specific'], ['before', 'Generic']], 'after')}<div class="d-card d-copy" id="cp"></div></div>`;
    function draw(v) { const c = V[v]; q(el, '#cp').innerHTML = `<div class="d-row-sb"><span class="d-small muted">Button</span><span class="d-btn ink d-fake">${esc(c[0])}</span></div><div class="d-row-sb"><span class="d-small muted">Error</span><span class="d-err-s">${esc(c[1])}</span></div><div class="d-row-sb"><span class="d-small muted">Empty state</span><span><strong>${esc(c[2])}</strong><br><span class="d-small muted">${esc(c[3])}</span></span></div><div class="d-row-sb"><span class="d-small muted">Confirm</span><span>${esc(c[4])}</span></div>`; }
    onSeg(el, draw); draw('after');
    return { note: 'Buttons say what happens, errors say how to fix it, confirmations name the thing and the consequence.' };
  };

  // ---------- ui-a11y ----------
  D['ui-a11y'] = (el) => {
    el.innerHTML = `<div class="d-w440 d-stack"><div class="d-row-sb wrap">${seg('Version', [['fixed', 'Accessible'], ['broken', 'Broken']], 'fixed')}${sw('Show focus order', false, 'ord')}</div><div class="d-card d-a11y" id="ax"></div><div class="d-small muted">Click inside, then press Tab.</div></div>`;
    const ax = q(el, '#ax');
    const F = `<form class="d-form" novalidate onsubmit="return false"><label class="d-field"><span>Email address</span><input type="email" autocomplete="email"></label><label class="d-field"><span>Message</span><input type="text" autocomplete="off"></label><label class="d-cb"><input type="checkbox"><span class="d-cb-box" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7"/></svg></span><span>Send me a copy</span></label><button class="d-btn ink" type="submit">Send message</button></form>`;
    const B = `<div class="d-form d-broken"><input type="email" placeholder="Email" aria-label="Email (demo of a placeholder-only field)"><input type="text" placeholder="Message" aria-label="Message (demo of a placeholder-only field)"><div class="d-fakebtn" role="button" tabindex="-1" aria-label="Send (demo of an unreachable div button)">Send</div></div>`;
    let v = 'fixed';
    function draw() { ax.innerHTML = v === 'fixed' ? F : B; ax.classList.toggle('broken', v === 'broken'); order(); }
    function order() { qa(ax, '.d-ord').forEach(n => n.remove()); if (!q(el, '[data-k="ord"]').checked) return; qa(ax, 'input, button, [tabindex="0"]').forEach((n, i) => { const b = document.createElement('span'); b.className = 'd-ord'; b.textContent = i + 1; b.setAttribute('aria-hidden', 'true'); (n.closest('label') || n).appendChild(b); }); }
    onSeg(el, x => { v = x; draw(); }); el.addEventListener('change', e => { if (e.target.dataset.k === 'ord') order(); });
    draw();
    return { note: 'The accessible version has visible labels, a real button and a focus ring. Switch to broken: placeholders vanish as labels, the div button cannot be reached, focus is invisible.' };
  };

  // ---------- overview proof ----------
  D.__proof = (el) => {
    const sc = (window.VUI_META && window.VUI_META.scorecards) || {}; const b = sc.demoBefore || {}, a = sc.demoAfter || {};
    const P = { b: `${b.passed} of ${b.total}`, a: `${a.passed} of ${a.total}`, j: a.judge ? Object.entries(a.judge).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(', ') : 'see scorecard' };
    el.innerHTML = `<div class="d-compare" id="cmp" style="--pos:50%"><img class="after" src="assets/after.webp" width="1200" height="750" alt="After: pricing page with a left-aligned headline, three aligned plan cards and one filled button"><img class="before" src="assets/before.webp" width="1200" height="750" alt="Before: pricing page with a violet gradient hero, centered filler copy and emoji plan icons"><input type="range" min="0" max="100" value="50" aria-label="Drag to compare before and after"><span class="d-cmp-bar"></span><span class="d-cmp-knob" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 20 20"><path d="M7 5l-4 5 4 5M13 5l4 5-4 5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></span><span class="d-cmp-tag l">Before</span><span class="d-cmp-tag r">After</span></div>
      <div class="d-cmp-res"><div class="d-card"><span class="d-small muted">Before</span><strong>${P.b} checks · FAIL</strong><span class="d-small muted">Contrast, overflow, tap targets, type, spacing, raw colors, motion and 13 AI tells.</span></div><div class="d-card"><span class="d-small muted">After · pass 3</span><strong>${P.a} checks · PASS</strong><span class="d-small muted">Judge: ${P.j}.</span></div></div>`;
    const cmp = q(el, '#cmp');
    q(cmp, 'input').addEventListener('input', e => cmp.style.setProperty('--pos', e.target.value + '%'));
    return {};
  };
})();
