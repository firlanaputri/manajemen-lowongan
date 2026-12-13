// Menampilkan deskripsi lowongan dengan format seperti LinkedIn (aturan di lib/deskripsi.js)
import { parseDeskripsi } from '../lib/deskripsi.js';

export default function Deskripsi({ text }) {
  const blocks = parseDeskripsi(text);
  if (!blocks.length) return <p className="rich-desc__empty">-</p>;
  return (
    <div className="rich-desc">
      {blocks.map((b, i) => {
        if (b.type === 'heading') return <h3 key={i}>{b.text}</h3>;
        if (b.type === 'list') {
          return (
            <ul key={i}>
              {b.items.map((item, j) => (
                <li key={j}>{item}</li>
              ))}
            </ul>
          );
        }
        return <p key={i}>{b.text}</p>;
      })}
    </div>
  );
}
