// Konfirmasi hapus lowongan (desain D1). Dipakai di daftar dan detail lowongan, oleh Merchant
// maupun Super Admin (Manajemen Lowongan).
import { formatDate } from '../lib/format.js';
import { useScope } from '../lib/scope.jsx';
import Modal, { ModalSummary } from './Modal.jsx';
import StatusBadge from './StatusBadge.jsx';
import { TrashIcon } from './Icons.jsx';

export default function HapusLowonganModal({ lowongan, busy, onConfirm, onClose }) {
  const { isAdmin } = useScope();
  if (!lowongan) return null;
  const text =
    (lowongan.status === 'AKTIF'
      ? 'Lowongan yang sedang tayang akan langsung hilang dari job portal dan tidak bisa dilamar lagi oleh Job Seeker.'
      : 'Lowongan beserta riwayat approval-nya akan dihapus dari sistem.') +
    (isAdmin ? ` ${lowongan.nama_perusahaan} akan menerima notifikasi penghapusan.` : '');
  return (
    <Modal
      open
      tone="danger"
      icon={<TrashIcon size={24} />}
      title={`Hapus lowongan ${lowongan.nama_lowongan}?`}
      onClose={() => !busy && onClose()}
      actions={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose} disabled={busy}>
            Kembali
          </button>
          <button type="button" className="btn btn--danger" onClick={onConfirm} disabled={busy}>
            <TrashIcon size={18} />
            {busy ? 'Menghapus…' : 'Ya, Hapus'}
          </button>
        </>
      }
    >
      <p>{text}</p>
      <ModalSummary
        items={[
          ['Nama Lowongan', lowongan.nama_lowongan],
          ['Batas Waktu', formatDate(lowongan.batas_waktu)],
          ['Status saat ini', <StatusBadge key="s" status={lowongan.status} />],
        ]}
      />
      <p className="modal__warn">Tindakan ini tidak dapat dibatalkan.</p>
    </Modal>
  );
}

// Pesan setelah berhasil dihapus (desain D2)
export const pesanDihapus = (l) => ({
  tone: 'success',
  title: 'Lowongan berhasil dihapus',
  text:
    l.status === 'AKTIF'
      ? `${l.nama_lowongan} sudah dihapus dan tidak lagi tayang di job portal.`
      : `${l.nama_lowongan} sudah dihapus.`,
});
