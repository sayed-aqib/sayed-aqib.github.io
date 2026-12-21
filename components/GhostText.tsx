export default function GhostText({ text }: { text: string }) {
  return <div className="ghost-text" aria-hidden="true">
    <span>{Array.from({length: 6}, (_, i) => <b key={i}>{text}</b>)}</span>
  </div>;
}
