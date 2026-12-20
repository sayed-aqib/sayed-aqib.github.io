'use strict';

const byId = id => document.getElementById(id);
const year = new Date().getFullYear();
byId('year').textContent = year;
byId('footerYear').textContent = year;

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
  const thirdStep = kitsune.querySelector('.steps article:nth-child(3)');
  const wide = window.matchMedia('(min-width: 741px)');
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  let current;
  let pending = false;
  function update() {
    pending = false;
    const middle = innerHeight / 2;
    const bottom = document.documentElement.scrollHeight - innerHeight;
    const paper = kitsune.getBoundingClientRect();
    const secondHalf = wide.matches && motion.matches && thirdStep.getBoundingClientRect().top < middle;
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
    art.classList.toggle('changed', secondHalf);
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
  motion.addEventListener('change', schedule);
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

  function updateLabel() {
    label.textContent = revealed ? 'Show mask' : hover.matches ? 'Hover to reveal' : 'Tap to reveal';
    button.setAttribute('aria-pressed', String(revealed));
    portrait.querySelector('img').alt = revealed ? 'Sayed Aqib in a white kimono' : 'Sayed Aqib wearing a white samurai mask';
  }
  function togglePortrait() {
    revealed = !revealed;
    portrait.classList.remove('preview');
    portrait.classList.toggle('revealed', revealed);
    updateLabel();
    if (!ambient.paused) {
      effect.currentTime = 0;
      effect.play().catch(() => {});
    }
  }
  function enableReveal() {
    // A click fires after a completed tap. Swiping must not change the portrait.
    for (const control of [portrait, button]) {
      control.addEventListener('click', togglePortrait);
      control.addEventListener('pointerenter', event => {
        if (hover.matches && event.pointerType === 'mouse' && !revealed) portrait.classList.add('preview');
      });
      control.addEventListener('pointerleave', () => portrait.classList.remove('preview'));
    }
    hover.addEventListener('change', updateLabel);
    updateLabel();
    portrait.classList.add('ready');
    button.hidden = false;
  }
  const face = portrait.querySelector('.unmasked');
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

setupNavigation();
setupPortrait();
setupJourney();
setupFilters();
setupBooking();
