import { chapters } from '@/data/profile';
import { experience } from '@/data/portfolio.json';

export default function Journey() {
  return <section id="journey" className="scene journey" aria-label="Career journey and experience">
    <div className="stage">
      <div className="inner">
        <div className="chapter-line">
          <span><b lang="ja" aria-hidden="true">道</b> The road · Experience</span>
          <a href="/work/#experience">Full history ↗</a>
        </div>
        <div className="phases">
          {chapters.map(({ place, theme, copy, years, spirit, roles }, i) =>
            <article className="phase" key={place}>
              <div className="phase-copy">
                <p className="micro"><b aria-hidden="true" lang="ja">{['技','智','心'][i]}</b> Chapter &nbsp; 0{i + 1}</p>
                <h2>{place}</h2>
                <h3 className="micro">{years} &nbsp; · &nbsp; {theme}</h3>
                <p className="phase-story">{copy}</p>
                <div className="phase-roles">
                  {roles.map(id => {
                    const role = experience.find(job => job.id === id)!;
                    return <a key={id} href={'/work/#' + id}>
                      <strong>{role.org} <span aria-hidden="true">↗</span></strong>
                      <span>{role.title} · {role.dates.split(' · ')[0]}</span>
                    </a>;
                  })}
                </div>
              </div>
              <div className="spirit">
                <img src="/spirits.webp" loading="lazy" width="1881" height="836" alt={spirit + ' in bronze armor'} style={{objectPosition: i * 50 + '% center'}} />
              </div>
            </article>)}
        </div>
        <nav className="phase-nav" aria-label="Career chapters">
          {chapters.map(({place}, i) => <button type="button" key={place} aria-label={'0' + (i + 1) + ' ' + place} className="micro">0{i + 1}</button>)}
        </nav>
      </div>
    </div>
  </section>;
}
