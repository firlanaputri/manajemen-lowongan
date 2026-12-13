// Format tanggal, uang, dan label status sesuai desain.

// "2026-12-31T00:00:00.000Z" -> "2026-12-31"
export const toIsoDate = (value) => (value ? String(value).slice(0, 10) : '');

// "2026-12-31" -> "31-12-2026"
export function formatDate(value) {
  const iso = toIsoDate(value);
  if (!iso) return '-';
  const [y, m, d] = iso.split('-');
  return `${d}-${m}-${y}`;
}

// sep: pemisah tanggal dan jam, notifikasi memakai ' · ' sesuai desain
export function formatDateTime(value, sep = ' ') {
  if (!value) return '-';
  const d = new Date(value);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}${sep}${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// Tanggal hari ini (zona waktu browser), YYYY-MM-DD
export function todayIso() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export const isPastDeadline = (batasWaktu) => !!batasWaktu && toIsoDate(batasWaktu) < todayIso();

export function formatRupiah(value) {
  if (value === null || value === undefined || value === '') return '-';
  return `Rp ${Number(value).toLocaleString('id-ID')}`;
}

// Angka dengan pemisah ribuan untuk input: 5000000 -> "5.000.000"
export const formatThousands = (digits) =>
  digits ? Number(digits).toLocaleString('id-ID') : '';

// Badge status. Merchant melihat status Lowongan, Super Admin melihat status ApprovalLowongan.
export const BADGES = {
  PENDING_APPROVAL: { label: 'Pending Approval', tone: 'pending' },
  NEED_APPROVAL: { label: 'Need Approval', tone: 'need' },
  AKTIF: { label: 'Aktif', tone: 'aktif' },
  DISETUJUI: { label: 'Disetujui', tone: 'aktif' },
  DITOLAK: { label: 'Ditolak', tone: 'ditolak' },
  KADALUARSA: { label: 'Kadaluarsa', tone: 'kadaluarsa' },
};

export const jobMeta = (l) =>
  [l.industri_lowongan, l.jenis_pekerjaan, l.sistem_kerja].filter(Boolean).join(' · ');
