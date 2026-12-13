// Pengurai deskripsi lowongan (format seperti LinkedIn): paragraf, judul bagian,
// dan daftar poin. Deskripsi disimpan sebagai teks biasa, dengan aturan penulisan:
//   - baris kosong memisahkan paragraf
//   - baris yang diawali "-", "*", "•" atau "1." menjadi poin
//   - baris pendek yang diakhiri ":" (mis. "Kualifikasi:") menjadi judul bagian
// Deskripsi lama yang ditulis dalam satu baris ("... Kualifikasi: ... Benefit: ...")
// juga dipecah otomatis per judul bagian yang umum.

const JUDUL_UMUM = [
  'Tentang Pekerjaan', 'Deskripsi Pekerjaan', 'Tanggung Jawab', 'Tugas', 'Job Description',
  'Kualifikasi', 'Persyaratan', 'Syarat', 'Requirements', 'Benefit', 'Benefits', 'Fasilitas',
  'Keuntungan', 'Yang Kami Tawarkan', 'Catatan',
];
// Hanya judul di tengah kalimat pada baris yang sama (dipisah spasi, bukan baris baru)
const POLA_JUDUL = new RegExp(`([.!?])[ \\t]+(${JUDUL_UMUM.join('|')})[ \\t]*:[ \\t]*`, 'gi');
const POIN = /^\s*(?:[-*•]|\d+[.)])\s+/;
const JUDUL = /^(.{2,60}):\s*$/;
const JUDUL_DENGAN_ISI = new RegExp(`^(${JUDUL_UMUM.join('|')})\\s*:\\s*(.+)$`, 'i');

// Teks -> daftar blok { type: 'heading' | 'paragraph' | 'list', text | items }
export function parseDeskripsi(raw) {
  const text = String(raw ?? '')
    .replace(/\r\n?/g, '\n')
    // "... web. Kualifikasi: S1" -> "... web.\nKualifikasi: S1"
    .replace(POLA_JUDUL, (_m, titik, judul) => `${titik}\n${judul}: `);

  const blocks = [];
  let paragraf = [];
  let poin = null;

  const tutupParagraf = () => {
    // Baris baru tunggal tetap dipertahankan sebagai pemisah baris di dalam paragraf
    if (paragraf.length) blocks.push({ type: 'paragraph', text: paragraf.join('\n') });
    paragraf = [];
  };
  const tutupPoin = () => {
    if (poin?.length) blocks.push({ type: 'list', items: poin });
    poin = null;
  };

  for (const baris of text.split('\n')) {
    const line = baris.trim();
    if (/^(?:[-*•]|\d+[.)])$/.test(line)) continue; // poin kosong (mis. sisa template)
    if (!line) {
      tutupParagraf();
      tutupPoin();
      continue;
    }
    if (POIN.test(line)) {
      tutupParagraf();
      (poin ??= []).push(line.replace(POIN, ''));
      continue;
    }
    tutupPoin();
    const judul = line.match(JUDUL);
    if (judul) {
      tutupParagraf();
      blocks.push({ type: 'heading', text: judul[1] });
      continue;
    }
    const judulIsi = line.match(JUDUL_DENGAN_ISI);
    if (judulIsi) {
      tutupParagraf();
      blocks.push({ type: 'heading', text: judulIsi[1] });
      paragraf.push(judulIsi[2]);
      continue;
    }
    paragraf.push(line);
  }
  tutupParagraf();
  tutupPoin();
  return blocks;
}

// Template awal untuk kolom Deskripsi Lowongan di form
export const TEMPLATE_DESKRIPSI = `Ringkasan singkat tentang posisi ini dan tim yang akan diikuti.

Tanggung Jawab:
-
-

Kualifikasi:
-
-

Benefit:
-
- `;
