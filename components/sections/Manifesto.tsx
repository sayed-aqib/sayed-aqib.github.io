import SectionLabel from '../SectionLabel';

const sentence = 'I was drawn to a world where design meets code.';
export default function Manifesto() {
  return <section className="scene manifesto" id="manifesto">
    <div className="stage">
      <div className="inner">
        <SectionLabel kanji="一" label="Manifesto" />
        <h2>What pulled me in.</h2>
        <p className="statement">
          {sentence.split(' ').map(word => <span key={word}>
            {word === 'code.' ? <em>{word}</em> : word}{' '}
          </span>)}
        </p>
        <p className="signature micro">Sayed Aqib <span>侍</span> N 26</p>
      </div>
    </div>
  </section>;
}
