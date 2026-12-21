import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const select = (selector: string) => document.querySelector<HTMLElement>(selector)!;
const all = (selector: string) => Array.from(document.querySelectorAll<HTMLElement>(selector));

// Use the same curved edge for both photos, the red highlight and the lower crop.
function drawPortrait(progress: number) {
  const shape = document.getElementById('wipe-shape')!;
  const line = document.getElementById('wipe-line')!;
  const height = 1340 * progress - 40;
  const arc = 86 * Math.sin(progress * Math.PI) ** 2;
  let boundary = '';
  const crop: string[] = [];
  for (let x = 0; x <= 630; x += 7) {
    const texture = 10 * Math.sin(x * .022 + progress * 11) + 4 * Math.cos(x * .11) + 3 * Math.sin(x * .41);
    const y = Math.round(height + arc * Math.cos((x - 315) * .009) + texture);
    boundary += (x ? 'L' : 'M') + x + ' ' + y;
    crop.push((x / 6.27).toFixed(2) + '% ' + ((y - 2) / 12.54).toFixed(2) + '%');
  }
  shape.setAttribute('d', boundary + 'L630 -80H0Z');
  line.setAttribute('d', boundary);
  select('.portrait-pair').classList.toggle('is-suited', progress >= .5);
  select('.portrait-base').style.clipPath = 'polygon(' + crop.join(',') + ',100% 100%,0 100%)';
}

function setupCursor() {
  const dot = select('.pointer-dot');
  const ring = select('.pointer-ring');
  const root = document.documentElement;
  const x = gsap.quickTo(ring, 'x', { duration: .24, ease: 'power3.out' });
  const y = gsap.quickTo(ring, 'y', { duration: .24, ease: 'power3.out' });
  function move(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return;
    if (!root.hasAttribute('data-cursor')) {
      gsap.set(ring, { x: event.clientX, y: event.clientY });
      root.setAttribute('data-cursor', '');
    }
    dot.style.transform = 'translate3d(' + event.clientX + 'px,' + event.clientY + 'px,0)';
    x(event.clientX);
    y(event.clientY);
    ring.classList.toggle('over', !!(event.target as Element).closest('button,a,summary,input,textarea'));
  }
  const leave = () => root.removeAttribute('data-cursor');
  document.addEventListener('pointermove', move);
  root.addEventListener('pointerleave', leave);
  window.addEventListener('blur', leave);
  return () => {
    leave();
    document.removeEventListener('pointermove', move);
    root.removeEventListener('pointerleave', leave);
    window.removeEventListener('blur', leave);
  };
}

export function startMotion(anchor: HTMLElement | null) {
  const lenis = new Lenis({ lerp: .105, smoothWheel: true, syncTouch: false, anchors: true });
  const tick = (seconds: number) => lenis.raf(seconds * 1000);
  gsap.ticker.add(tick);
  lenis.on('scroll', ScrollTrigger.update);

  const media = gsap.matchMedia();
  media.add('(hover: hover) and (pointer: fine)', setupCursor);
  media.add({ tall: '(min-height: 570px)', compact: '(max-height: 569px)' }, context => {
    const abort = new AbortController();
    const options = { signal: abort.signal };

    // Give each scene its final scroll distance up front so bookmarks and deep links
    // stay put while the timelines initialize just before their sections enter view.
    type Timeline = gsap.core.Timeline;
    const panels = new Map<Element, () => void>();
    const observer = new IntersectionObserver(entries => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        context.add(panels.get(target)!);
      }
    }, { rootMargin: '75% 0px' });

    function scene(id: string, animate: (timeline: Timeline) => void) {
      const section = select('#' + id);
      const panel = section.querySelector<HTMLElement>('.stage')!;
      panels.set(section, () => {
        const timeline = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            // Keep the hero sticky in CSS so pinning never restarts the intro or tapes.
            id, trigger: section, pin: id === 'top' ? false : panel, pinSpacing: false, start: 'top top',
            end: () => '+=' + (section.offsetHeight - panel.offsetHeight),
            scrub: true, anticipatePin: 1,
          },
        });
        animate(timeline);
        timeline.scrollTrigger!.refresh();
      });
      observer.observe(section);
    }

    const clearScenes = () => {
      observer.disconnect();
      abort.abort();
      drawPortrait(0);
      all('[data-count]').forEach(node => { node.textContent = node.dataset.count!; });
      all('.spirit, .folio-page').forEach(node => node.removeAttribute('aria-hidden'));
      all('.brush-tail').forEach(node => node.classList.remove('highlight'));
      all('.project-nav button, .phase-nav button').forEach(node => node.removeAttribute('aria-pressed'));
    };

    scene('top', hero => {
      hero.to('.portrait-crop', { yPercent: -2, scale: 1.055, duration: 1 }, 0)
        .to('.tapes', { yPercent: 8, scale: 1.04, duration: 1 }, 0)
        .to('.hero .ghost-text span', { xPercent: -5, duration: 1 }, 0);
      hero.eventCallback('onUpdate', () => drawPortrait(gsap.utils.clamp(0, 1, (hero.progress() - .05) / .8)));
    });
    if (context.conditions?.compact) return clearScenes;

    // A scrubbed fade can stop indefinitely on a blank frame. Switch the copy
    // together at each boundary, then animate the new line at full contrast.
    function switchCopy(timeline: Timeline, items: HTMLElement[], interval: number) {
      gsap.set(items.slice(1), { autoAlpha: 0 });
      items.forEach((item, i) => {
        if (!i) return;
        timeline.set(items[i - 1], { autoAlpha: 0 }, i * interval)
          .set(item, { autoAlpha: 1 }, i * interval);
      });
    }

    scene('manifesto', timeline => {
      timeline.from('.statement span', { opacity: 0, y: 10, stagger: .07, duration: .12 }, 0)
        .from('.signature', { opacity: 0, duration: .18 }, .71);
    });

    scene('fear', blade => {
      const lines = all('.fear-lines span');
      blade.fromTo('.blade', { rotation: -10, xPercent: -5 }, { rotation: 38, xPercent: 8, duration: 1 }, 0)
        .to('.fear .ghost-text span', { xPercent: -13, duration: 1 }, 0)
        .to('.blade', { '--heat': 1, yoyo: true, repeat: 1, duration: .5 }, 0);
      switchCopy(blade, lines, 1 / lines.length);
      lines.forEach((line, i) => {
        const at = i / lines.length;
        blade.fromTo(line, { x: -3 }, { x: 2, duration: .01, repeat: 3, yoyo: true }, at)
          .to(line, { x: 0, duration: .018 }, at + .04);
      });
    });

    scene('about', bio => {
      bio.from('.profile-grid', { opacity: .65, y: 12, duration: .45 }, 0);
      all('[data-count]').forEach((node, i) => {
        const amount = { value: 0 };
        const end = Number(node.dataset.count);
        bio.to(amount, { value: end, duration: .58, ease: 'power1.out',
          onUpdate: () => { node.textContent = amount.value.toFixed(Number.isInteger(end) ? 0 : 1); },
        }, .05 + i * .06);
      });
    });

    // Each numbered control seeks to the middle of a chapter. The illustration
    // introduces the projects, so its controls skip the introductory page.
    function chapters(timeline: Timeline, selector: string, offset: number, show: (i: number) => void) {
      const controls = all(selector);
      const count = controls.length + offset;
      controls.forEach((button, i) => {
        button.addEventListener('click', () => {
          const { start, end } = timeline.scrollTrigger!;
          lenis.scrollTo(start + (end - start) * ((i + offset + .5) / count), { immediate: true });
        }, options);
      });
      let current = -1;
      function update() {
        const index = Math.min(count - 1, Math.floor(timeline.progress() * count));
        if (current === index) return;
        current = index;
        controls.forEach((button, i) => button.setAttribute('aria-pressed', String(i + offset === index)));
        show(index);
      }
      timeline.eventCallback('onUpdate', update);
      update();
    }

    scene('skills', fox => {
      const pages = all('.folio-page');
      const tails = all('.brush-tail');
      tails.forEach((tail, index) => {
        // Rotate around local (0,0), the common root inside each SVG group.
        const rotation = -Math.abs(Number(tail.dataset.angle)) * .87;
        fox.fromTo(tail, { attr: { transform: 'rotate(' + rotation + ') scale(.4)' }, opacity: 0 },
          { attr: { transform: 'rotate(0) scale(1)' }, opacity: 1,
            duration: .64, ease: 'power2.out' }, Math.abs(index - 4) * .045);
      });
      fox.from('.ink-fox img', { yPercent: 7, scale: .9, duration: .8 }, 0)
        .from('.ink-fox .sun', { scale: .77, duration: .7 }, 0)
        .to('.ink-fox', { scale: 1.045, duration: pages.length }, 0);
      chapters(fox, '.project-nav button', 1, index => {
        pages.forEach((page, i) => page.setAttribute('aria-hidden', String(i !== index)));
        tails.forEach((tail, i) => tail.classList.toggle('highlight', i === index - 1));
      });
    });

    scene('journey', road => {
      const phases = all('.phase');
      switchCopy(road, all('.phase-copy'), 1);
      const spirits = all('.spirit');
      phases.forEach((phase, i) => {
        if (i) {
          road.from(phase.querySelector('.phase-copy'), { y: 14, duration: .18, ease: 'power2.out' }, i);
        }
        road.fromTo(phase.querySelector('img'), { scale: .94 }, { scale: 1.035, duration: 1 }, i);
      });
      chapters(road, '.phase-nav button', 0, index => {
        spirits.forEach((portrait, i) => portrait.setAttribute('aria-hidden', String(i !== index)));
      });
    });

    scene('observe', timeline => {
      timeline
        .fromTo('.eye', { clipPath: 'inset(47% 0 47% 0)' }, { clipPath: 'inset(0% 0 0% 0)', duration: .72 }, 0)
        .from('.eye img', { scale: 1.32, opacity: .4, duration: 1 }, 0)
        .from('.observe p', { y: 16, opacity: .8, duration: .48 }, .43);
    });

    // Keep the tall calendar in normal flow for keyboard and touch navigation.
    gsap.from('.contact h2', { opacity: .35, y: 28, scrollTrigger: {
      trigger: '.contact', start: 'top 90%', end: 'top 20%', scrub: true,
    } });

    return clearScenes;
  });

  let active = true;
  const hash = location.hash;
  document.fonts.ready.then(() => {
    if (!active) return;
    lenis.resize();
    const target = anchor || document.getElementById(hash.slice(1));
    if (target && hash === location.hash) lenis.scrollTo(target, { immediate: true, force: true });
  });
  return () => {
    active = false;
    media.revert();
    gsap.ticker.remove(tick);
    lenis.destroy();
  };
}
