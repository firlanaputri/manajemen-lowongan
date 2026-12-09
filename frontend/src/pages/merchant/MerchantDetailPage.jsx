import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { api } from '../../lib/api.js';
import { formatDate, formatDateTime, isPastDeadline } from '../../lib/format.js';
import PageHeading from '../../components/PageHeading.jsx';
import Alert from '../../components/Alert.jsx';
import JobDetail from '../../components/JobDetail.jsx';
import Modal, { ModalSummary } from '../../components/Modal.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { PencilIcon, TrashIcon } from '../../components/Icons.jsx';

// Banner sesuai status lowongan
function StatusNotice({ lowongan }) {
  const last = lowongan.approvals?.[0];
  switch (lowongan.status) {
    case 'DITOLAK': {
      const ditolak = lowongan.approvals?.find((a) => a.status === 'DITOLAK');
      return (
        <Alert tone="error" title="Lowongan ditolak oleh Super Admin">
          {ditolak?.diputuskan_at && <span className="block">Diputuskan {formatDate(ditolak.diputuskan_at)}. Notifikasi beserta alasan sudah dikirim ke email Anda.</span>}
          <span className="block">
            <strong>Alasan penolakan:</strong> {ditolak?.alasan_penolakan ?? '-'}
          </span>
        </Alert>
      );
    }
    case 'KADALUARSA':
      return (
        <Alert tone="warning" title="Lowongan sudah kadaluarsa">
          Batas waktu {formatDate(lowongan.batas_waktu)} sudah lewat sehingga lowongan tidak tayang. Perbarui batas
          waktu lewat Edit Lowongan untuk mengajukan ulang.
        </Alert>
      );
    case 'PENDING_APPROVAL':
      return (
        <Alert tone="info" title="Menunggu persetujuan Super Admin">
          Diajukan {formatDateTime(last?.created_at ?? lowongan.updated_at)}. Lowongan tayang di job portal setelah
          disetujui.
        </Alert>
      );
    case 'AKTIF':
      return (
        <Alert tone="success" title="Lowongan sedang tayang">
          Lowongan bisa dilihat Job Seeker sampai {formatDate(lowongan.batas_waktu)}. Mengubah lowongan akan
          mengajukannya ulang untuk approval.
        </Alert>
      );
    default:
      return null;
  }
}

const APPROVAL_TEXT = {
  NEED_APPROVAL: 'Menunggu keputusan',
  DISETUJUI: 'Disetujui',
  DITOLAK: 'Ditolak',
  KADALUARSA: 'Kadaluarsa sebelum diputuskan',
};

function ApprovalHistory({ approvals }) {
  if (!approvals?.length) return null;
  return (
    <section className="card history" aria-label="Riwayat approval">
      <h2>Riwayat Approval</h2>
      <ol>
        {approvals.map((a, i) => (
          <li key={a.id}>
            <span className={`history__dot tone--${a.status.toLowerCase()}`} aria-hidden="true" />
            <div>
              <strong>
                Pengajuan ke-{approvals.length - i}: {APPROVAL_TEXT[a.status] ?? a.status}
              </strong>
              <span className="muted">
                Diajukan {formatDateTime(a.created_at)}
                {a.diputuskan_at && ` · diputuskan ${formatDateTime(a.diputuskan_at)}`}
              </span>
              {a.alasan_penolakan && <span>Alasan: {a.alasan_penolakan}</span>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function MerchantDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lowongan, setLowongan] = useState(null);
  const [error, setError] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  const load = useCallback(async () => {
    try {
      setLowongan(await api.merchant.get(id));
    } catch (err) {
      setError(err);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const doDelete = async () => {
    setDeleting(true);
    try {
      await api.merchant.remove(id);
      navigate('/merchant', {
        state: { flash: { tone: 'success', title: 'Lowongan berhasil dihapus', text: `${lowongan.nama_lowongan} sudah dihapus dari daftar.` } },
      });
    } catch (err) {
      setDeleteError(err.message);
      setConfirmDelete(false);
      setDeleting(false);
    }
  };

  const crumbs = [{ label: 'Lowongan Saya', to: '/merchant' }, { label: 'Detail Lowongan' }];

  if (error) {
    return (
      <>
        <PageHeading crumbs={crumbs} title="Detail Lowongan" />
        <Alert tone="error" title={error.status === 404 ? 'Lowongan tidak ditemukan' : 'Gagal memuat lowongan'}>
          {error.message}
        </Alert>
      </>
    );
  }
  if (!lowongan) return <div className="card loading-card">Memuat lowongan…</div>;

  const needsResubmit = lowongan.status === 'DITOLAK' || lowongan.status === 'KADALUARSA';
  const subtitle = {
    DITOLAK: 'Lowongan ini tidak tayang. Perbaiki sesuai alasan penolakan lalu ajukan ulang.',
    KADALUARSA: 'Lowongan ini tidak tayang karena batas waktu sudah lewat.',
    PENDING_APPROVAL: 'Lowongan sedang ditinjau Super Admin.',
    AKTIF: 'Lowongan sedang tayang di job portal.',
  }[lowongan.status];

  return (
    <>
      <PageHeading
        crumbs={crumbs}
        title="Detail Lowongan"
        subtitle={subtitle}
        meta={
          <span className="meta-item">
            Status <StatusBadge status={lowongan.status} />
          </span>
        }
      />
      <StatusNotice lowongan={lowongan} />
      {deleteError && (
        <Alert tone="error" title="Lowongan tidak berhasil dihapus" onClose={() => setDeleteError(null)}>
          {deleteError}
        </Alert>
      )}
      <JobDetail
        lowongan={lowongan}
        flagLate={lowongan.status !== 'DITOLAK' || isPastDeadline(lowongan.batas_waktu)}
        footer={
          <>
            <button type="button" className="btn btn--danger-outline" onClick={() => setConfirmDelete(true)}>
              <TrashIcon size={18} />
              Hapus Lowongan
            </button>
            <Link to={`/merchant/lowongan/${lowongan.id}/edit`} className="btn btn--primary btn--lg">
              <PencilIcon size={18} />
              {needsResubmit ? 'Edit & Ajukan Ulang' : 'Edit Lowongan'}
            </Link>
          </>
        }
      />
      <ApprovalHistory approvals={lowongan.approvals} />

      <Modal
        open={confirmDelete}
        tone="danger"
        icon={<TrashIcon size={24} />}
        title={`Hapus lowongan ${lowongan.nama_lowongan}?`}
        onClose={() => !deleting && setConfirmDelete(false)}
        actions={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setConfirmDelete(false)} disabled={deleting}>
              Batal
            </button>
            <button type="button" className="btn btn--danger" onClick={doDelete} disabled={deleting}>
              <TrashIcon size={18} />
              {deleting ? 'Menghapus…' : 'Ya, Hapus'}
            </button>
          </>
        }
      >
        <p>Lowongan dan riwayat approval-nya akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.</p>
        <ModalSummary
          items={[
            ['Nama Lowongan', lowongan.nama_lowongan],
            ['Batas Waktu', formatDate(lowongan.batas_waktu)],
            ['Status', <StatusBadge key="s" status={lowongan.status} />],
          ]}
        />
      </Modal>
    </>
  );
}
