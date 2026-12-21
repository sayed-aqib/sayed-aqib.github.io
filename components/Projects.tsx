'use client';

import { useState } from 'react';
import { profile } from '@/data/profile';

type Project = { id: string; title: string; summary: string; category: string; tags: string[]; href: string | null };
const filters = [['all','All'],['nlp','NLP & GenAI'],['ml','Machine learning'],['data','Data']];

export default function Projects({ projects }: { projects: Project[] }) {
  const [selected, setSelected] = useState('all');
  const results = projects.filter(item => selected === 'all' || item.category === selected);
  return <section id="projects">
    <div className="index-kicker mb-5">
      <h2>Projects</h2>
      <a className="text-link" href={profile.github} target="_blank" rel="noopener noreferrer">GitHub profile <span aria-hidden="true">↗</span></a>
    </div>
    <div className="filters flex flex-wrap gap-2" role="group" aria-label="Project filters">
      {filters.map(([category, name]) =>
        <button type="button" key={category} aria-pressed={selected === category} onClick={() => setSelected(category)}>{name}</button>)}
    </div>
    <p role="status" className="sr-only">{results.length} projects</p>
    <div className="project-archive">
      {results.map(item => <article id={item.id} key={item.id}>
        <div>
          <span className="micro">{String(projects.indexOf(item) + 1).padStart(2, '0')} &nbsp; / &nbsp; {filters.find(([key]) => key === item.category)?.[1]}</span>
          <h3>{item.title}</h3>
        </div>
        <div>
          <p>{item.summary}</p>
          <p className="tools">{item.tags.join(' · ')}</p>
          {item.href && <a href={item.href} className="text-link" target="_blank" rel="noopener noreferrer"
            aria-label={'View on GitHub — ' + item.title}>View on GitHub <span aria-hidden="true">↗</span></a>}
        </div>
      </article>)}
    </div>
  </section>;
}
