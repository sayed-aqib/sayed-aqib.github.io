import Shell from '@/components/Shell';
import SectionLabel from '@/components/SectionLabel';
import Projects from '@/components/Projects';
import { ExperienceList } from '@/components/sections/WorkIndex';
import { projects, skills, education, certificates, services } from '@/data/portfolio.json';

export const metadata = { title: 'Selected work — Sayed Aqib', alternates: { canonical: '/work/' } };

export default function Work() {
  return <Shell archive>
    <main id="main" className="work-page inner">
      <SectionLabel kanji="技" label="Portfolio / 2026" />
      <h1>Selected work.</h1>
      <nav className="work-nav" aria-label="Work index">
        {['Projects','Experience','Skills','Services','Education'].map(item =>
          <a key={item} href={'#' + item.toLowerCase()}>{item}</a>)}
      </nav>
      <Projects projects={projects}/>
      <section id="experience">
        <h2>Experience</h2>
        <ExperienceList/>
      </section>
      <section id="skills">
        <h2>Skills</h2>
        {skills.map(skill => <details key={skill.title}>
          <summary>{skill.title}</summary><p>{skill.summary}</p><p className="tools">{skill.tags.join(' · ')}</p>
        </details>)}
      </section>
      <section id="services">
        <h2>Services</h2>
        {services.map(service => <article key={service.title}>
          <h3>{service.title}</h3>
          <p>{service.summary}</p>
          <a className="text-link" href={'/?topic=' + encodeURIComponent(service.purpose) + '#contact'}>Request a call ↗</a>
        </article>)}
      </section>
      <section id="education">
        <h2>Education</h2>
        {education.map(item => <article key={item.title}>
          <h3>{item.title}</h3><small>{item.org} · {item.dates}</small><p>{item.summary}</p>
        </article>)}
        <details><summary>Certificates &amp; job simulations</summary>
          <ul>{certificates.map(item => <li key={`${item.org}-${item.title}`}>{item.title} · {item.org}</li>)}</ul>
        </details>
      </section>
      <footer className="flex flex-wrap gap-6 justify-between"><a href="/">← Portfolio</a><a href="/#contact">Get in touch ↗</a></footer>
    </main>
  </Shell>;
}
