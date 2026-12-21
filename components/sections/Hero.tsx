'use client';

import { useEffect, useState } from 'react';
import RedTape from '../RedTape';
import GhostText from '../GhostText';
import { profile } from '@/data/profile';

export default function Hero() {
  const [preview, setPreview] = useState(false);
  useEffect(() => {
    if (!preview) return;
    const reset = () => setPreview(false);
    window.addEventListener('scroll', reset, { once: true });
    return () => window.removeEventListener('scroll', reset);
  }, [preview]);
  return <section id="top" className="scene hero" aria-label="Introduction">
    <div className="stage">
      <h1 className="sr-only">{profile.name} — {profile.role}, mentor and freelance developer</h1>
      <div className="hero-light" />
      <div className="tapes"><RedTape reverse/><RedTape/></div>
      <GhostText text={profile.name}/>
      <button type="button" className="portrait-pair" aria-label="Switch portrait" aria-pressed={preview}
        onClick={() => setPreview(value => !value)}>
        <span className="portrait-crop">
          <img className="portrait-base" src="/portrait-pair.avif" alt="Sayed Aqib in a dark kimono and half mask" width="1254" height="1254" fetchPriority="high"/>
          <svg className="suit" viewBox="0 0 627 1254" aria-hidden="true">
            <defs>
              <clipPath id="portrait-wipe"><path id="wipe-shape" d="M0 0H627V0H0Z"/></clipPath>
              <mask id="silhouette" style={{maskType:'alpha'}} maskUnits="userSpaceOnUse" x="0" y="0" width="627" height="1254">
                <image href="/portrait-pair.avif" x="-627" width="1254" height="1254" />
              </mask>
            </defs>
            <image href="/portrait-pair.avif" x="-627" width="1254" height="1254" clipPath="url(#portrait-wipe)"/>
            <path id="wipe-line" mask="url(#silhouette)" fill="none" stroke="#d6202b" strokeWidth="2"/>
          </svg>
        </span>
      </button>
      <a href="#contact" className="availability micro">Available for work — 2026 <i /></a>
      <div className="intro-slash" aria-hidden="true"/>
    </div>
  </section>;
}
