export default function RedTape({ reverse = false }: { reverse?: boolean }) {
  const words = reverse
    ? ['Machine learning', 'Data science', 'Analytics', 'Generative AI']
    : ['AI engineer', 'Mentor', 'Freelance developer'];
  return <div className={'tape ' + (reverse ? 'tape-dark' : 'tape-red')} aria-hidden="true">
    {Array.from({ length: 6 }, (_, n) => <div key={n}>
      {words.map((word, i) =>
        <span key={word}>{word}<b lang="ja">{['智', '技', '侍', '心'][i]}</b></span>)}
    </div>)}
  </div>;
}
