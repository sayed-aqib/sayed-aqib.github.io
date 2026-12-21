'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { preload } from 'react-dom';

const links = [
  ['Home', '#top'], ['Manifesto', '#manifesto'], ['Philosophy', '#fear'],
  ['About', '#about'], ['Work', '#work'], ['Projects', '#projects'],
  ['Experience', '#experience'], ['Inspiration', '#observe'],
  ['Full portfolio', '/work/'], ['Contact', '#contact'],
];

const track = 'The End Of The World (From “Avengers: Doomsday”) — Sienna Spiro';

function MusicPlayer() {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [message, setMessage] = useState('');

  function playbackFailed() {
    setPlaying(false);
    setMessage('Music couldn’t load. Tap the speaker to retry.');
  }

  async function toggleSound() {
    const player = audio.current;
    if (!player) return;
    if (message || player.error) {
      setMessage('');
      player.load();
    } else if (!player.paused) return player.pause();
    player.volume = .29;
    try {
      await player.play();
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      if (error instanceof DOMException && error.name === 'NotAllowedError') {
        setMessage('Playback blocked. Allow sound for this site and try again.');
      } else playbackFailed();
    }
  }

  return <div className="music">
    <audio ref={audio} loop preload="none"
      onPlaying={() => { setPlaying(true); setMessage(''); }} onPause={() => setPlaying(false)}
      onError={event => { if (event.target === event.currentTarget) playbackFailed(); }}>
      <source src="/doomsday.mp3" type="audio/mpeg" />
      <source src="/doomsday.m4a" type="audio/mp4" onError={playbackFailed} />
    </audio>
    <button type="button" className="sound" aria-label={`Background music — ${track}`} aria-pressed={playing}
      title={`${playing ? 'Pause' : 'Play'} ${track}`} onClick={toggleSound}>
      <svg width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 10v4h4l5 4V6l-5 4H3Z"/>
        {playing ? <path d="M16 8q4 4 0 8m3-11q7 7 0 14"/> : <path d="m16 10 5 5m-5 0 5-5"/>}
      </svg>
    </button>
    {message && <p className="sound-error" role="status">{message}</p>}
  </div>;
}

export default function Shell({ children, archive = false }: { children: ReactNode; archive?: boolean }) {
  preload('/fonts/kanji.woff2', { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' });
  const menu = useRef<HTMLDialogElement>(null);
  const anchor = useRef<HTMLElement | null>(null);
  const [paused, setPaused] = useState<boolean | null>(null);

  useEffect(() => {
    const paper = document.querySelector('.paper');
    if (!paper) return;
    const updateHeader = () => {
      const bounds = paper.getBoundingClientRect();
      const baseline = Math.max(45, innerHeight * .065);
      paper.classList.toggle('in-view', bounds.top <= baseline && bounds.bottom > baseline);
    };
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
    window.addEventListener('resize', updateHeader);
    return () => {
      window.removeEventListener('scroll', updateHeader);
      window.removeEventListener('resize', updateHeader);
    };
  }, []);

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      let choice = null;
      try { choice = sessionStorage.getItem(motionKey()); } catch {}
      setPaused(choice === null ? motion.matches : choice === 'true');
    };
    sync();
    motion.addEventListener('change', sync);
    return () => motion.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (archive || paused === null) return;
    if (paused) {
      anchor.current?.scrollIntoView();
      anchor.current = null;
      return;
    }
    let disposed = false;
    let cleanup: (() => void) | undefined;
    const root = document.documentElement;
    const intent = new AbortController();
    // The intro and tapes are CSS. Load scroll and pointer controls on first use.
    root.setAttribute('data-cinema', '');
    function begin() {
      intent.abort();
      import('@/lib/motion').then(({ startMotion }) => {
        if (disposed) return;
        cleanup = startMotion(anchor.current);
        anchor.current = null;
      }).catch(() => root.removeAttribute('data-cinema'));
    }
    if (anchor.current || location.hash || scrollY > 0) begin();
    else for (const event of ['wheel','pointermove','pointerdown','touchstart','keydown','scroll','hashchange']) {
      window.addEventListener(event, begin, { signal: intent.signal, passive: true });
    }
    return () => {
      disposed = true;
      intent.abort();
      cleanup?.();
      root.removeAttribute('data-cinema');
    };
  }, [archive, paused]);

  const home = archive ? '/' : '#top';
  return <div className={archive ? 'archive-shell' : 'story-shell'} data-paused={paused || undefined}>
    <header className="masthead">
      <a className="wordmark" href={home}>
        Sayed <span>Aqib</span>
        <small>Portfolio <i /> N 26</small><span className="sr-only">Home</span>
      </a>
      <nav className="work-shortcuts" aria-label="Portfolio sections">
        <a href="#projects">Projects</a>
        <a href="#experience">Experience</a>
      </nav>
      <button className="menu-button" aria-label="Open menu" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
        <span /><span />
      </button>
    </header>
    <dialog ref={menu} className="menu" aria-label="Portfolio menu" data-lenis-prevent=""
      onClick={event => { if (event.target === event.currentTarget) menu.current?.close(); }}>
      <div className="menu-panel">
        <div className="flex items-center justify-between">
          <span className="micro">Sayed Aqib &nbsp; / &nbsp; Index</span>
          <button className="close-button" aria-label="Close menu" onClick={() => menu.current?.close()}>×</button>
        </div>
        <nav>{links.map(([label, url], i) => (
          <a key={url} href={archive && url.startsWith('#') && url !== '#projects' && url !== '#experience' ? '/' + url : url}
            onClick={() => menu.current?.close()}>
            <span className="micro" aria-hidden="true">{String(i).padStart(2, '0')}</span>{label}
          </a>
        ))}</nav>
        {!archive &&
          <button className="micro py-4" aria-pressed={!paused} onClick={() => {
            anchor.current = Array.from(document.querySelectorAll<HTMLElement>('.scene'))
              .find(scene => scene.getBoundingClientRect().bottom > innerHeight / 2) || null;
            try { sessionStorage.setItem(motionKey(), String(!paused)); } catch {}
            setPaused(!paused);
          }}>Motion &nbsp; {paused ? 'Off' : 'On'} &nbsp; ↻</button>}
      </div>
    </dialog>
    {children}
    <MusicPlayer />
    {!archive && <><div className="pointer-dot" aria-hidden="true"/><div className="pointer-ring" aria-hidden="true"/></>}
  </div>;
}

function motionKey() {
  return matchMedia('(prefers-reduced-motion: reduce)').matches ? 'motion-reduced-paused' : 'motion-paused';
}
