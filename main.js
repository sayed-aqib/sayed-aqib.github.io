'use strict';

const byId = id => document.getElementById(id);
const year = new Date().getFullYear();
byId('year').textContent = year;
byId('footerYear').textContent = year;
byId('introYear').textContent = year;

// The site follows the system until a visitor chooses a local override.
const root = document.documentElement;
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const motionEnabled = () => root.dataset.motion === 'on';
const clamp = value => Math.min(1, Math.max(0, value));

function setupMotion() {
  const toggle = byId('motionToggle');
  const key = 'aqib-motion';
  let override;
  try { override = localStorage.getItem(key); } catch { /* Storage may be disabled. */ }
  function sync() {
    const on = override ? override === 'on' : !motionPreference.matches;
    // The scroll scenes are shorter in the still layout. Keep the reader's place.
    const anchor = scrollY > innerHeight && document.elementFromPoint(innerWidth / 2, innerHeight / 2)
      ?.closest('main > section, .interlude');
    const before = anchor && anchor.getBoundingClientRect();
    root.dataset.motion = on ? 'on' : 'off';
    if (anchor) {
      const after = anchor.getBoundingClientRect();
      const fraction = (innerHeight / 2 - before.top) / before.height;
      window.scrollBy({ top: after.top + after.height * fraction - innerHeight / 2, behavior: 'instant' });
    }
    toggle.setAttribute('aria-pressed', String(on));
    toggle.querySelector('span').textContent = on ? 'Motion on' : 'Enable motion';
    toggle.title = on ? 'Turn off motion effects' : 'Play motion effects on this site';
    document.dispatchEvent(new Event('motionchange'));
  }
  toggle.addEventListener('click', () => {
    override = motionEnabled() ? 'off' : 'on';
    try { localStorage.setItem(key, override); } catch { /* Use the in-memory setting. */ }
    sync();
  });
  motionPreference.addEventListener('change', () => {
    override = null;
    try { localStorage.removeItem(key); } catch { /* No persisted override. */ }
    sync();
  });
  sync();
  toggle.hidden = false;
}

function setupAtmosphere() {
  const intro = byId('intro');
  const count = byId('introCount');
  const canvas = byId('petals');
  const hero = byId('top');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const petal = new Path2D('M0 1 C-1.3 .22 -1.1 -1.46 -.15 -.86 L0 -.66 Q.65 -1.38 .8 -.5 Q1 .22 0 1Z');
  const petals = Array.from({ length: 28 }, () => ({
    x: Math.random(), y: Math.random(), phase: Math.random() * 6.28,
    speed: .035 + Math.random() * .052, depth: .4 + Math.random() ** 2,
    spin: .6 + Math.random() * 1.5
  }));
  let width, height, frame, start, closingTimer, visible = true, lastPaint = 0;
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const dpr = Math.min(devicePixelRatio, 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.scale(dpr, dpr);
  }
  function enter() {
    if (motionEnabled() && scrollY < 10) {
      root.classList.add('arriving');
      setTimeout(() => root.classList.remove('arriving'), 1400);
    }
  }
  function endIntro() {
    clearTimeout(closingTimer);
    root.classList.remove('opening');
    intro.classList.remove('closing');
    intro.hidden = true;
  }
  function skip() {
    if (!intro.hidden) endIntro();
  }
  function paint(now) {
    frame = requestAnimationFrame(paint);
    if (now - lastPaint < (intro.hidden ? 32 : 16)) return;
    lastPaint = now;
    const t = now / 1000;
    const progress = intro.hidden ? 1 : clamp((now - start) / 1700);
    if (!intro.hidden && !intro.classList.contains('closing')) {
      const value = 1 - (1 - progress) ** 1.5;
      count.textContent = String(Math.floor(100 * value)).padStart(3, '0');
      intro.style.setProperty('--fill', value);
      if (progress === 1) {
        intro.classList.add('closing');
        enter();
        closingTimer = setTimeout(endIntro, 560);
      }
    }
    ctx.clearRect(0, 0, width, height);
    const burst = intro.hidden ? 0 : 1 - clamp((now - start - 1500) / 700);
    const limit = intro.hidden ? (width < 700 ? 8 : 15) : petals.length;
    for (let i = 0; i < limit; i++) {
      const p = petals[i];
      const phase = t * p.spin + p.phase;
      const x = p.x * width + Math.cos(phase * .57) * 65;
      const y = ((p.y + t * p.speed) % 1) * (height + 160) - 80;
      const size = (8 + burst * Math.min(52, width * .045)) * p.depth;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(phase * .75);
      ctx.scale(size * (.15 + .7 * Math.abs(Math.cos(phase))), size);
      ctx.globalAlpha = (.45 + burst * .5) * Math.min(1, p.depth);
      const silk = ctx.createLinearGradient(-1, -.65, 1, .6);
      silk.addColorStop(0, '#500414');
      silk.addColorStop(.42, '#ce112c');
      silk.addColorStop(.52, '#84071d');
      silk.addColorStop(1, '#ff7281');
      ctx.fillStyle = silk;
      ctx.fill(petal);
      ctx.restore();
    }
  }
  function run() {
    cancelAnimationFrame(frame);
    if (!visible || !motionEnabled() || document.hidden) {
      ctx.clearRect(0, 0, width, height);
      skip();
    } else {
      frame = requestAnimationFrame(paint);
    }
  }
  function startIntro() {
    if (motionEnabled() && scrollY < 10 && (!location.hash || location.hash === '#top')) {
      root.classList.add('opening');
      intro.hidden = false;
      start = performance.now();
    }
    run();
  }
  intro.addEventListener('click', skip);
  window.addEventListener('scroll', skip, { passive: true });
  window.addEventListener('keydown', skip);
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', run);
  document.addEventListener('motionchange', startIntro);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      hero.classList.toggle('offscreen', !visible);
      run();
    }).observe(hero);
  }
  resize();
  startIntro();
}

function setupNavigation() {
  const nav = byId('nav');
  const menu = byId('menu');
  const toggle = byId('menuBtn');
  const rail = document.querySelector('.rail');
  const progress = byId('progress');
  const chapters = Array.from(rail.querySelectorAll('a'), link => ({
    link, target: document.querySelector(link.hash), menuLink: menu.querySelector(`a[href="${link.hash}"]`)
  }));

  // Native popovers support Escape and light dismissal. Older browsers use the same menu.
  function closeMenu() {
    if (menu.hidePopover) menu.hidePopover();
    else {
      menu.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
    }
  }
  if (!menu.showPopover) {
    closeMenu();
    toggle.addEventListener('click', () => {
      menu.hidden = !menu.hidden;
      toggle.setAttribute('aria-expanded', String(!menu.hidden));
    });
    menu.querySelector('button').addEventListener('click', closeMenu);
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !menu.hidden) {
        closeMenu();
        toggle.focus();
      }
    });
    document.addEventListener('click', event => {
      if (!menu.contains(event.target) && !toggle.contains(event.target)) closeMenu();
    });
  }
  menu.addEventListener('click', event => {
    if (event.target.closest('a')) closeMenu();
  });

  const kitsune = byId('kitsune');
  const art = kitsune.querySelector('figure');
  const steps = [...kitsune.querySelectorAll('.steps article')];
  const hero = byId('top');
  const interlude = document.querySelector('.interlude');
  const eye = document.querySelector('.eye-band');
  const heroTapes = hero.querySelector('.tapes');
  const stage = byId('heroStage');
  const mobileStory = matchMedia('(max-width: 740px) and (min-height: 680px)');
  let current;
  let pending = false;
  function update() {
    pending = false;
    const middle = innerHeight / 2;
    const bottom = document.documentElement.scrollHeight - innerHeight;
    const paper = kitsune.getBoundingClientRect();
    const motion = motionEnabled();
    const blade = interlude.getBoundingClientRect();
    const reflection = eye.getBoundingClientRect();
    const heroHeight = hero.offsetHeight;
    const readingLine = mobileStory.matches ? innerHeight * .71 : middle;
    let stepIndex = 0;
    steps.forEach((step, i) => {
      if (step.getBoundingClientRect().top < readingLine) stepIndex = i;
    });
    // The intermediate artwork belongs to About until Experience reaches the reading area.
    let active = chapters[0];
    for (const chapter of chapters) {
      if (chapter.target.getBoundingClientRect().top > innerHeight * .34) break;
      active = chapter;
    }
    if (active !== current) {
      for (const chapter of chapters) {
        for (const link of [chapter.menuLink, chapter.link]) {
          if (chapter === active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        }
      }
      current = active;
    }
    nav.classList.toggle('scrolled', scrollY > 15);
    rail.classList.toggle('on-paper', paper.top < middle && paper.bottom > middle);
    art.classList.toggle('changed', motion && stepIndex >= 2);
    if (motion) {
      if (scrollY <= heroHeight) {
        heroTapes.style.setProperty('--tape-shift', scrollY * .32 + 'px');
        stage.style.setProperty('--lift', scrollY * .12 + 'px');
      }
      if (blade.top < innerHeight && blade.bottom > 0) {
        const p = clamp(-blade.top / Math.max(1, blade.height - innerHeight));
        interlude.style.setProperty('--draw', p);
        interlude.style.setProperty('--cut', clamp((p - .4) / .2));
      }
      if (paper.top < innerHeight && paper.bottom > 0) {
        steps.forEach((step, i) => step.classList.toggle('active', i === stepIndex));
        art.style.setProperty('--turn', (clamp((middle - paper.top) / paper.height) - .5) * 14 + 'deg');
      }
      if (reflection.top < innerHeight && reflection.bottom > 0) {
        eye.style.setProperty('--gaze', clamp((innerHeight - reflection.top) / (innerHeight + reflection.height)));
      }
    }
    const fraction = bottom > 0 ? Math.max(0, Math.min(1, scrollY / bottom)) : 0;
    progress.style.transform = `scaleX(${fraction})`;
  }
  function schedule() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(update);
    }
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', schedule);
  // Font loading and the enhanced layout can shift a fragment after Chrome
  // restores the saved scroll offset. Leave a manual scroll position alone.
  const fragment = location.hash;
  const target = byId(fragment.slice(1));
  if (target) {
    window.addEventListener('pageshow', async () => {
      await document.fonts.ready;
      if (location.hash !== fragment) return;
      const offset = target.getBoundingClientRect().top - nav.offsetHeight;
      if (scrollY === 0 || Math.abs(offset) < nav.offsetHeight) {
        target.scrollIntoView({ behavior: 'instant' });
      }
    }, { once: true });
  }
  document.addEventListener('motionchange', () => {
    for (const el of [stage, heroTapes, art]) el.removeAttribute('style');
    schedule();
  });
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(document.body);
  update();
}

function setupPortrait() {
  const portrait = byId('heroStage');
  const button = byId('maskToggle');
  const label = byId('maskToggleLabel');
  const sound = byId('audioToggle');
  const ambient = byId('ambientAudio');
  const effect = byId('shingAudio');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  let revealed = false;

  sound.hidden = false;
  ambient.volume = .45;
  effect.volume = .5;
  function syncAudio() {
    const playing = !ambient.paused && !ambient.error;
    sound.setAttribute('aria-pressed', String(playing));
    sound.title = playing ? 'Mute sound' : 'Enable sound';
    if (!playing) effect.pause();
  }
  for (const event of ['playing', 'pause', 'error']) ambient.addEventListener(event, syncAudio);
  sound.addEventListener('click', async () => {
    if (!ambient.paused) {
      ambient.pause();
      syncAudio();
      return;
    }
    try {
      await ambient.play();
    } catch {
      syncAudio();
      sound.title = 'Sound unavailable. Try again';
    }
  });

  const edge = byId('ember');
  const path = byId('revealPath');
  let amount = 0;
  let preview = false;
  let wipe;
  function updateLabel() {
    label.textContent = revealed ? 'Show mask' : hover.matches ? 'Hover to reveal' : 'Tap to reveal';
    button.setAttribute('aria-pressed', String(revealed));
    byId('warrior').alt = revealed || preview ? 'Sayed Aqib in a black kimono' : 'Sayed Aqib wearing a black samurai mask';
  }

  // The two halves of the sprite share a pose. Expand an irregular ink edge
  // from the eyes, using the same curve for the clip and the bright red rim.
  function render(value) {
    amount = value;
    portrait.classList.toggle('revealed', value === 1);
    portrait.classList.toggle('revealing', value > 0 && value < 1);
    if (value === 0 || value === 1) {
      edge.removeAttribute('d');
      return;
    }
    let d = '';
    for (let i = 0; i < 100; i++) {
      const a = i * Math.PI / 50;
      const wave = Math.sin(a * 7 + value * 12) * 9 + Math.cos(a * 19 - value * 16) * 5;
      const r = value * 880 + Math.min(1, value * 20) * wave;
      d += (i ? 'L' : 'M') + Math.round(384 + r * Math.cos(a)) + ' ' + Math.round(265 + r * Math.sin(a));
    }
    path.setAttribute('d', d + 'Z');
    edge.setAttribute('d', d + 'Z');
  }
  function syncReveal() {
    updateLabel();
    cancelAnimationFrame(wipe);
    const target = revealed || preview ? 1 : 0;
    if (!motionEnabled() || amount === target) return render(target);
    const initial = amount;
    const start = performance.now();
    const duration = 810 * Math.abs(target - initial);
    function step(now) {
      const t = clamp((now - start) / duration);
      if (t === 1) return render(target);
      render(initial + (target - initial) * t * (1.55 - .55 * t));
      wipe = requestAnimationFrame(step);
    }
    wipe = requestAnimationFrame(step);
  }
  function togglePortrait() {
    revealed = !revealed;
    preview = false;
    syncReveal();
    if (!ambient.paused) {
      effect.currentTime = 0;
      effect.play().catch(() => {});
    }
  }
  function enableReveal() {
    for (const control of [portrait, button]) {
      control.addEventListener('click', togglePortrait);
      control.addEventListener('pointerenter', event => {
        if (hover.matches && event.pointerType === 'mouse' && !revealed && byId('intro').hidden) {
          preview = true;
          syncReveal();
        }
      });
      control.addEventListener('pointerleave', () => {
        if (!preview) return;
        preview = false;
        syncReveal();
      });
    }
    hover.addEventListener('change', updateLabel);
    document.addEventListener('motionchange', syncReveal);
    const hero = byId('top');
    hero.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || !motionEnabled()) return;
      const tilt = 2 * event.clientX / innerWidth - 1;
      portrait.style.setProperty('--pan', tilt * 9 + 'px');
    });
    hero.addEventListener('pointerleave', () => portrait.style.removeProperty('--pan'));
    updateLabel();
    portrait.classList.add('ready');
    button.hidden = false;
  }
  const face = byId('warrior');
  if (face.complete && face.naturalWidth) enableReveal();
  else face.addEventListener('load', enableReveal, { once: true });
}

function setupJourney() {
  const slides = [...document.querySelectorAll('.journey-slides article')];
  const controls = document.querySelector('.journey-nav');
  const [previous, next] = controls.querySelectorAll('button');
  const counter = controls.querySelector('span');
  let index = 0;
  function show(i) {
    index = (i + slides.length) % slides.length;
    slides.forEach((slide, n) => { slide.hidden = index !== n; });
    counter.textContent = `0${index + 1} / 0${slides.length}`;
  }
  previous.addEventListener('click', () => show(index - 1));
  next.addEventListener('click', () => show(index + 1));
  controls.hidden = false;
  show(0);
}

function setupFilters() {
  const filters = document.querySelector('.filters');
  const buttons = filters.querySelectorAll('button');
  const projects = document.querySelectorAll('#projectGrid article');
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const category = button.dataset.filter;
      buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      let count = 0;
      for (const project of projects) {
        project.hidden = category !== 'all' && category !== project.dataset.cat;
        if (!project.hidden) count++;
      }
      byId('resultCount').textContent = `${count} projects shown`;
    });
  }
  filters.hidden = false;
}


function setupBooking() {
  const book = byId('book');
  const grid = byId('dayRow');
  const times = byId('timeRow');
  const link = byId('bookLink');
  const recipient = link.href.split('?')[0];
  const purposes = book.querySelectorAll('[data-purpose]');
  const slots = ['12:30 PM', '1:00 PM', '1:30 PM', '2:00 PM', '2:30 PM', '3:00 PM', '4:00 PM', '6:30 PM'];
  let time = slots[0];
  let purpose = purposes[0].dataset.purpose;

  // Represent Indian calendar dates as UTC midnights so the visitor's time zone
  // and daylight-saving transitions never change a date or its weekday.
  const indianDate = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: 'numeric', day: 'numeric'
  });
  const fullDate = new Intl.DateTimeFormat('en-IN', { timeZone: 'UTC', dateStyle: 'full' });
  const monthName = new Intl.DateTimeFormat('en-IN', { timeZone: 'UTC', month: 'long', year: 'numeric' });
  function firstDay() {
    const parts = Object.fromEntries(indianDate.formatToParts(new Date()).map(p => [p.type, Number(p.value)]));
    const tomorrow = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + 1));
    if (tomorrow.getUTCDay() === 0) tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
    return tomorrow;
  }
  function monthStart(date, shift = 0) {
    return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + shift, 1));
  }
  let earliest = firstDay();
  let selected = earliest;
  let view = monthStart(selected);

  function updateDraft() {
    const when = `${fullDate.format(selected)} at ${time} IST`;
    byId('bookSummary').textContent = `${purpose} · ${when}`;
    const subject = `30-minute call request — ${purpose}`;
    const body = `Hi Sayed,\r\n\r\nCould we meet for 30 minutes on Google Meet on ${when}?\r\n\r\nTopic — ${purpose}\r\n\r\nI would like to discuss …\r\n\r\nThanks!`;
    link.href = `${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
  function setPurpose(value) {
    purpose = value;
    purposes.forEach(item => item.setAttribute('aria-pressed', String(item.dataset.purpose === value)));
    updateDraft();
  }
  function dayButton(date) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'cal-day';
    button.textContent = date.getUTCDate();
    button.disabled = date < earliest || date.getUTCDay() === 0;
    button.setAttribute('aria-label', fullDate.format(date));
    button.setAttribute('aria-pressed', String(+date === +selected));
    button.addEventListener('click', () => {
      // A midnight refresh may have replaced the pressed button in the grid.
      if (!button.isConnected) return;
      selected = date;
      grid.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-pressed', 'true');
      updateDraft();
    });
    return button;
  }
  function renderMonth() {
    byId('calMonth').textContent = monthName.format(view);
    byId('calPrev').disabled = view <= monthStart(earliest);
    grid.replaceChildren();
    const end = monthStart(view, 1);
    for (let date = view; date < end; date = new Date(+date + 86400000)) {
      const button = dayButton(date);
      if (date === view) button.style.gridColumnStart = date.getUTCDay() + 1;
      grid.append(button);
    }
    updateDraft();
  }
  function changeMonth(shift) {
    view = monthStart(view, shift);
    selected = view < earliest ? earliest : new Date(view);
    if (selected.getUTCDay() === 0) selected.setUTCDate(2);
    renderMonth();
  }
  function refreshDay() {
    const first = firstDay();
    if (+first === +earliest) return;
    earliest = first;
    if (selected < earliest) {
      selected = earliest;
      view = monthStart(selected);
    }
    renderMonth();
  }
  byId('calPrev').addEventListener('click', () => changeMonth(-1));
  byId('calNext').addEventListener('click', () => changeMonth(1));
  window.addEventListener('focus', refreshDay);
  document.addEventListener('visibilitychange', refreshDay);
  book.addEventListener('click', refreshDay, true);
  purposes.forEach(item => item.addEventListener('click', () => setPurpose(item.dataset.purpose)));
  for (const service of document.querySelectorAll('[data-book-purpose]')) {
    service.href = '#book';
    service.addEventListener('click', () => setPurpose(service.dataset.bookPurpose));
  }
  for (const slot of slots) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'time-btn';
    button.textContent = slot;
    button.setAttribute('aria-pressed', String(time === slot));
    button.addEventListener('click', () => {
      time = slot;
      times.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-pressed', 'true');
      updateDraft();
    });
    times.append(button);
  }
  renderMonth();
  book.hidden = false;
}

function setupNumbers() {
  const numbers = [...document.querySelectorAll('.stats dt')].map(el => {
    const node = el.firstChild;
    return { node, end: node.textContent, decimals: node.textContent.includes('.') ? 1 : 0 };
  });
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    if (!motionEnabled()) return;
    const start = performance.now();
    function tally(now) {
      const t = motionEnabled() ? clamp((now - start) / 1250) : 1;
      for (const { node, end, decimals } of numbers) {
        node.textContent = t === 1 ? end : (Number(end) * (1 - (1 - t) ** 3)).toFixed(decimals);
      }
      if (t < 1) requestAnimationFrame(tally);
    }
    requestAnimationFrame(tally);
  }, { threshold: .16 });
  observer.observe(byId('numbers'));
}

setupMotion();
setupNavigation();
setupPortrait();
setupJourney();
setupFilters();
setupBooking();
setupNumbers();
setupAtmosphere();
