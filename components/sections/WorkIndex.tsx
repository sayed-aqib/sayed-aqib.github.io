import { projects, experience } from '@/data/portfolio.json';
import SectionLabel from '../SectionLabel';

const categories: Record<string, string> = {
  nlp: 'NLP & GenAI',
  ml: 'Machine learning',
  data: 'Analytics',
};

export function ExperienceList() {
  return <div className="experience-list">
    {experience.map(role => (
      <article key={role.id} id={role.id}>
        <div className="role-heading">
          <p className="role-dates">{role.dates}</p>
          <h3>{role.title}</h3>
          <p className="role-company">{role.org}</p>
        </div>
        <div className="role-description">
          <p>{role.points[0]}</p>
          {role.points.length > 1 && <ul>{role.points.slice(1).map(point => <li key={point}>{point}</li>)}</ul>}
          <p className="tools">{role.tags.join(' · ')}</p>
        </div>
      </article>
    ))}
  </div>;
}

export default function WorkIndex() {
  return <>
    {projects.map((project, i) => (
      <article className="folio-page" key={project.id}>
        <div className="folio-title">
          <SectionLabel kanji="技" label={String(i + 1).padStart(2, '0') + ' · ' + categories[project.category]} />
          <h2>{project.title}</h2>
        </div>
        <div className="folio-description">
          <p>{project.highlight}</p>
          <div className="folio-links">
            <a href={'/work/#' + project.id} aria-label={'Details for ' + project.title}>Details <span aria-hidden="true">↗</span></a>
            {project.href && <a href={project.href} target="_blank" rel="noopener noreferrer"
              aria-label={'GitHub repository for ' + project.title}>
              GitHub <span aria-hidden="true">↗</span>
            </a>}
          </div>
        </div>
      </article>
    ))}
  </>;
}
