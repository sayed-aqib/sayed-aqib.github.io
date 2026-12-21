import SectionLabel from '../SectionLabel';
import { profile } from '@/data/profile';
import Booking from '../Booking';

const socials = [
  ['Email', 'mailto:' + profile.email, profile.email],
  ['LinkedIn', profile.linkedin, 'Sayed Aqib'],
  ['GitHub', profile.github, 'sayed-aqib'],
  ['Instagram', profile.instagram, '@neural.aqib'],
];

export default function Contact() {
  return <section id="contact" className="scene contact">
    <div className="stage">
      <div className="inner">
        <div className="chapter-line">
          <SectionLabel kanji="連" label="Book a call"/>
          <span className="micro">Pick a time</span>
        </div>
        <h2>Let’s create<br/>something<br/>together.</h2>
        <p className="contact-info">Choose a time for a 30-minute call about a project or mentoring. I’ll confirm by email.</p>
        <Booking />
        <nav className="socials" aria-label="Contact links">
          {socials.map(([title, href, name]) => <a href={href} key={title}>
            <strong>{title}</strong><span>{name}</span><b aria-hidden="true">↗</b>
          </a>)}
        </nav>
        <footer className="micro flex justify-between items-center">
          <span>© 2026 · {profile.name}</span><a href="#top" className="py-4">Back to top ↑</a>
        </footer>
      </div>
    </div>
  </section>;
}
