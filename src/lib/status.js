// Normalisasi status dari query/body: "need_approval" -> "NEED_APPROVAL"
export const STATUS_LOWONGAN = ['PENDING_APPROVAL', 'AKTIF', 'DITOLAK', 'KADALUARSA'];
export const STATUS_APPROVAL = ['NEED_APPROVAL', 'DISETUJUI', 'DITOLAK', 'KADALUARSA'];

export function parseStatusList(raw, allowed) {
  if (!raw) return undefined;
  const list = String(raw)
    .split(',')
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean);
  const invalid = list.filter((s) => !allowed.includes(s));
  return { list, invalid };
}

export const normalizeStatus = (s) => (s ? String(s).trim().toUpperCase() : s);
