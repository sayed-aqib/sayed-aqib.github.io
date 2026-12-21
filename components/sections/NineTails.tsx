import type { CSSProperties } from 'react';
import { projects } from '@/data/portfolio.json';
import WorkIndex from './WorkIndex';
import SectionLabel from '../SectionLabel';

// Each brush stroke has a common root and a separate angle, length and ink edge.
const strokes = [-78, -59, -41, -24, -6, 22, 40, 58, 77];

function InkFox() {
  return <div className="ink-fox" aria-hidden="true">
    <div className="sun"/>
    <svg viewBox="0 0 400 420" fill="currentColor">
      {strokes.map((angle, index) => {
        const length = 1 - Math.abs(angle) * .0033;
        return <g key={angle} transform={'translate(200 290) rotate(' + angle + ') scale(' + (angle < 0 ? -1 : 1) + ' ' + length + ')'}>
          <g className="brush-tail" data-angle={angle}>
            <path d="M0 5 Q-8 -74 19 -114 C62 -181 38 -234 9 -221 C-12 -211 -9 -186 6 -180 C-2 -209 23 -203 14 -164 Q12 -149 6 -129 Q-18 -69 0 5Z" />
            <path d="M-1 -8Q-22 -86 10 -150M19 -109Q83 -207 21 -225" stroke="currentColor" fill="none" strokeWidth={index%2 ? '1.2' : '2'} />
            <path d="M-3 -3Q-22 -92 6 -137L-3 -99Z" opacity=".45"/>
            {index%2 === 1 && <circle cx="32" cy="-234" r="3" fill="#d6202b"/>}
          </g>
        </g>;
      })}
    </svg>
    <img src="/kitsune.webp" alt="" loading="lazy" width="540" height="1172"/>
  </div>;
}

export default function NineTails() {
  return <section id="skills" className="scene paper" aria-label="Skills and selected projects"
    style={{ '--pages': projects.length + 1 } as CSSProperties}>
    <div id="projects" className="project-start" />
    <div className="stage">
      <div className="inner">
        <div className="chapter-line">
          <span><b lang="ja" aria-hidden="true">九</b> Kitsune · Selected work</span>
          <a href="/work/#projects">All projects ↗</a>
        </div>
        <div className="folio">
          <InkFox />
          <div className="folio-page folio-intro">
            <div className="folio-title">
              <SectionLabel kanji="九" label="Nine tails" />
              <h2>Nine tails,<br/>one hand.</h2>
            </div>
            <div className="folio-description">
              <p>React · Next.js · Python · ML<br/>FastAPI · Flutter · Power BI</p>
              <p>Each tail earned — on purpose.</p>
              <div className="folio-links"><a href="#projects">Explore projects <span aria-hidden="true">↓</span></a></div>
            </div>
          </div>
          <WorkIndex />
        </div>
        <nav className="project-nav" aria-label="Choose a project">
          {projects.map(({ id, title }, i) => (
            <button type="button" className="micro" key={id} title={title}
              aria-label={String(i + 1).padStart(2, '0') + ' ' + title}>{String(i + 1).padStart(2, '0')}</button>
          ))}
        </nav>
        <a className="next-scene micro" href="#experience">Next &nbsp; the road ↓</a>
      </div>
    </div>
  </section>;
}
