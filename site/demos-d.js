// Verified UI live examples · part D: layout shift
(() => {
  const { q, qa, esc, timers, seg, onSeg, sw } = window.VD;
  const D = window.DEMOS;

  // ---------- ui-layout-shift ----------
  // Every move here is a transform, so this page never shifts itself. The numbers use the real
  // formula: impact fraction (area the moved text covers, before and after) × distance fraction.
  D['ui-layout-shift'] = (el, ctx = {}) => {
    const FRAME_H = 420, IMG_H = 128, TEXT_H = 196, TOP = 52;
    el.innerHTML = `<div class="d-w640 d-ls">
      <div class="d-ls-controls">
        ${seg('Network', [['fast', 'Fast Wi-Fi'], ['slow', 'Slow 4G']], 'slow')}
        ${sw('Reserve the image box', false, 'reserve')}
        <button class="btn sm" type="button" data-load>Load the page</button>
      </div>
      <div class="d-ls-grid">
        <div class="d-ls-frame" aria-hidden="true">
          <div class="d-ls-h">Invoices</div>
          <div class="d-ls-img"><span>hero.jpg</span></div>
          <div class="d-ls-text">
            <div class="d-ls-line w90"></div><div class="d-ls-line w80"></div><div class="d-ls-line w60"></div>
            <div class="d-ls-line w90"></div><div class="d-ls-line w70"></div>
            <div class="d-ls-pay">Pay now</div>
          </div>
          <div class="d-ls-box was"></div><div class="d-ls-box now"></div>
        </div>
        <div class="d-ls-read" role="status" aria-live="polite">
          <div class="d-label">Measured like the engine</div>
          <div class="d-ls-cls"><span id="ls-v">0.00</span><span class="d-ls-tag" id="ls-tag">Press Load the page</span></div>
          <p class="d-ls-math muted" id="ls-math">Impact fraction × distance fraction, for each shift the reader did not cause.</p>
          <ul class="d-ls-log" id="ls-log"></ul>
        </div>
      </div>
    </div>`;
    const frame = q(el, '.d-ls-frame'), img = q(el, '.d-ls-img'), text = q(el, '.d-ls-text');
    const was = q(el, '.was'), now = q(el, '.now');
    const T = timers();
    let net = 'slow';
    onSeg(el, (v) => { net = v; reset(); });
    const reserve = () => q(el, '[data-k="reserve"]').checked;
    function place(y, instant) {
      text.style.transition = instant ? 'none' : '';
      text.style.transform = `translateY(${y}px)`;
    }
    function reset() {
      T.clear();
      frame.classList.remove('loaded', 'flash');
      img.classList.toggle('slot', reserve());
      place(reserve() ? IMG_H : 0, true);
      q(el, '#ls-v').textContent = '0.00'; q(el, '#ls-v').className = '';
      q(el, '#ls-tag').textContent = 'Press Load the page';
      q(el, '#ls-math').textContent = 'Impact fraction × distance fraction, for each shift the reader did not cause.';
      q(el, '#ls-log').innerHTML = '';
    }
    const log = (t) => { const li = document.createElement('li'); li.textContent = t; q(el, '#ls-log').append(li); };
    function load() {
      reset();
      const arrives = net === 'fast' ? 0 : 900; // fast: the image is sized before first paint
      log(`0 ms · page painted${reserve() ? ' with a 128 px box waiting for the image' : ''}`);
      T.t(() => {
        frame.classList.add('loaded');
        if (reserve() || arrives === 0) {
          if (!reserve()) place(IMG_H, true);
          log(`${arrives} ms · image arrived${arrives === 0 ? ' before first paint' : ' into its box'}, nothing moved`);
          q(el, '#ls-v').textContent = '0.00'; q(el, '#ls-v').className = 'ok';
          q(el, '#ls-tag').textContent = reserve() ? 'Space reserved: no shift' : 'Fast network hides the bug';
          q(el, '#ls-math').textContent = reserve() ? 'The box existed from the first frame, so the text never moved.' : 'Same page, same missing size. On slow 4G it fails. Lab tests on fast Wi-Fi miss this.';
          return;
        }
        // the shift: text jumps IMG_H down in one frame, exactly like a real unsized image
        const top0 = TOP, top1 = TOP + IMG_H;
        was.style.transform = `translateY(${top0}px)`; now.style.transform = `translateY(${top1}px)`;
        was.style.height = now.style.height = `${TEXT_H}px`;
        place(IMG_H, true);
        frame.classList.add('flash');
        const union = Math.min(FRAME_H, top1 + TEXT_H) - top0;
        const impact = union / FRAME_H, distance = IMG_H / FRAME_H, v = impact * distance;
        q(el, '#ls-v').textContent = v.toFixed(2); q(el, '#ls-v').className = v >= 0.1 ? 'bad' : 'ok';
        q(el, '#ls-tag').textContent = 'Unsized media: img.hero';
        q(el, '#ls-math').textContent = `Impact ${impact.toFixed(2)} × distance ${distance.toFixed(2)} = ${v.toFixed(2)}. Over the 0.1 budget from one image.`;
        log(`${arrives} ms · image sized from its first bytes, text pushed ${IMG_H} px`);
        log('The Pay now button moved while a thumb was on its way to it');
        T.t(() => frame.classList.remove('flash'), 1400);
      }, Math.max(arrives, 60));
    }
    el.addEventListener('click', (e) => { if (e.target.closest('[data-load]')) load(); });
    el.addEventListener('change', (e) => { if (e.target.matches('[data-k="reserve"]')) reset(); });
    reset();
    return { note: 'Load on slow 4G without a reserved box, then turn the box on. Switch to fast Wi-Fi to see why lab tests miss it.', cleanup: () => T.clear() };
  };
})();
