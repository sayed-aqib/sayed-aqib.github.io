import SectionLabel from '../SectionLabel';

export default function Observe() {
  return <section className="scene observe" id="observe">
    <div className="stage">
      <div className="inner">
        <div className="observe-copy">
          <SectionLabel kanji="観" label="Observe"/>
          <h2>Watch the<br/>masters.</h2>
        </div>
        <div className="eye">
          <img src="/eye.webp" loading="lazy" width="800" height="400" alt="Close-up of an eye reflecting a red light"/>
        </div>
        <p>Awwwards, FWA, Dribbble, Linear, Vercel, Rauno. <em>Studying how the greats move.</em></p>
        <a href="#contact" className="next-scene micro">Next &nbsp; get in touch ↓</a>
      </div>
    </div>
  </section>;
}
