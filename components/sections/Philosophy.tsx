import GhostText from '../GhostText';

export default function Philosophy() {
  return <section className="scene fear" id="fear" aria-label="Philosophy">
    <div className="stage">
      <GhostText text="Fear × Tremble × Flinch ×"/>
      <figure className="blade">
        <img src="/sword.webp" width="600" height="800" alt="" loading="lazy"/>
      </figure>
      <h2 className="fear-lines">
        <span>Our deepest<br/><em>fear</em> is not…</span>
        <span>It is our <em>light,</em></span>
        <span>…not our <em>darkness.</em></span>
      </h2>
      <p className="micro quote-credit">Marianne Williamson</p>
    </div>
  </section>;
}
