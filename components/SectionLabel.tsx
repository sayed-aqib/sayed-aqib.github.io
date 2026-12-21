export default function SectionLabel({ kanji, label }: { kanji: string; label: string }) {
  return <span className="section-label micro">
    <b lang="ja" aria-hidden="true">{kanji}</b>{label}
  </span>;
}
