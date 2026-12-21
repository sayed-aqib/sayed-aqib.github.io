import SectionLabel from '../SectionLabel';
import { profile } from '@/data/profile';
import { projects } from '@/data/portfolio.json';

const stats = [
  { value: 82.8, unit: '%', label: 'Clause classification accuracy', note: 'DistilBERT · Five-fold validation' },
  { value: 10, unit: '+', label: 'Dashboard KPIs', note: 'HayahCare Foods' },
  { value: projects.length, unit: '', label: 'Selected projects', note: 'AI, analytics and software' },
];

export default function Bio() {
  return <section id="about" className="scene bio">
    <div className="stage">
      <img className="dragon" src="/dragon.webp" alt="" loading="lazy" width="520" height="520"/>
      <div className="inner">
        <SectionLabel kanji="二" label="About" />
        <h2>Behind the mask.</h2>
        <div className="profile-grid">
          <div>
            <p>I’m Sayed Aqib, an AI engineer at Novox Technology in Calicut. I build machine learning tools that explain their predictions. I also mentor students and take on freelance web and mobile projects.</p>
            <div className="flex flex-wrap gap-x-6">
              <a className="text-link" href="#projects">Projects <span aria-hidden="true">↓</span></a>
              <a className="text-link" href="#experience">Experience <span aria-hidden="true">↓</span></a>
            </div>
          </div>
          <dl className="spec">
            <div><dt>Base</dt><dd>{profile.location}</dd></div>
            <div><dt>Role</dt><dd>{profile.role}</dd></div>
            <div><dt>Years in the craft</dt><dd>Since 2023</dd></div>
            <div><dt>Status</dt><dd><i/>Available for work</dd></div>
          </dl>
        </div>
        <h3 className="micro">By the numbers</h3>
        <dl className="statistics">
          {stats.map(stat => <div key={stat.label}>
            <dt><span data-count={stat.value}>{stat.value}</span><sup>{stat.unit}</sup></dt>
            <dd>{stat.label}<small>{stat.note}</small></dd>
          </div>)}
        </dl>
      </div>
    </div>
  </section>;
}
