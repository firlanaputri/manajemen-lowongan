// Detail pengajuan untuk Super Admin: Approve, Reject (dengan alasan), Hapus.
// Approve pada lowongan yang lewat batas waktu ditolak backend (422) dan lowongan
// ditandai Kadaluarsa, lalu halaman menampilkan pesan gagal.
import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { api } from '../../lib/api.js';
import { formatDate, formatDateTime } from '../../lib/format.js';
import PageHeading from '../../components/PageHeading.jsx';
import Alert from '../../components/Alert.jsx';
import JobDetail from '../../components/JobDetail.jsx';
import Modal, { ModalSummary } from '../../components/Modal.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { BuildingIcon, CheckIcon, TrashIcon, XIcon } from '../../components/Icons.jsx';

export default function AdminDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [approval, setApproval] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [dialog, setDialog] = useState(null); // 'approve' | 'reject' | 'delete'
  const [alasan, setAlasan] = useState('');
  const [alasanError, setAlasanError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);

  const load = useCallback(async () => {
    try {
      setApproval(await api.admin.approval(id));
    } catch (err) {
      setLoadError(err);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const close = () => {
    if (busy) return;
    setDialog(null);
    setAlasanError(null);
  };

  const backWith = (flash) => navigate('/admin', { state: { flash } });
  const l = approval?.lowongan;

  const approve = async () => {
    setBusy(true);
    try {
      await api.admin.approve(id);
      backWith({ tone: 'success', title: 'Lowongan berhasil di-approve', text: `${l.nama_lowongan} sekarang tayang di job portal. ${l.nama_perusahaan} sudah menerima notifikasi.` });
    } catch (err) {
      setDialog(null);
      setBusy(false);
      if (err.status === 422) {
        setNotice({
          tone: 'warning',
          title: 'Lowongan tidak berhasil di-approve',
          text: `Saat approve diproses, sistem mendapati batas waktu ${formatDate(l.batas_waktu)} sudah lewat. Status diubah menjadi Kadaluarsa dan ${l.nama_perusahaan} menerima notifikasi untuk memperbarui batas waktu lewat Edit Lowongan.`,
        });
      } else {
        setNotice({ tone: 'error', title: 'Approve gagal', text: err.message });
      }
      load();
    }
  };

  const reject = async () => {
    if (!alasan.trim()) {
      setAlasanError('Alasan penolakan wajib diisi');
      return;
    }
    setBusy(true);
    try {
      await api.admin.reject(id, alasan.trim());
      backWith({ tone: 'success', title: 'Lowongan ditolak', text: `Alasan penolakan untuk ${l.nama_lowongan} sudah dikirim ke ${l.nama_perusahaan}.` });
    } catch (err) {
      setBusy(false);
      if (err.status === 400) {
        setAlasanError(err.message);
        return;
      }
      setDialog(null);
      setNotice({ tone: 'error', title: 'Reject gagal', text: err.message });
      load();
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await api.admin.removeLowongan(l.id);
      backWith({ tone: 'success', title: 'Lowongan berhasil dihapus', text: `${l.nama_lowongan} dari ${l.nama_perusahaan} sudah dihapus.` });
    } catch (err) {
      setDialog(null);
      setBusy(false);
      setNotice({ tone: 'error', title: 'Lowongan tidak berhasil dihapus', text: err.message });
    }
  };

  const crumbs = [{ label: 'Approval Lowongan', to: '/admin' }, { label: 'Detail Lowongan' }];

  if (loadError) {
    return (
      <>
        <PageHeading crumbs={crumbs} title="Detail Lowongan" />
        <Alert tone="error" title={loadError.status === 404 ? 'Pengajuan tidak ditemukan' : 'Gagal memuat pengajuan'}>
          {loadError.message}
        </Alert>
      </>
    );
  }
  if (!approval) return <div className="card loading-card">Memuat pengajuan…</div>;

  const { status } = approval;
  const canDecide = status === 'NEED_APPROVAL';

  let statusInfo = null;
  if (!notice && status === 'KADALUARSA') {
    statusInfo = (
      <Alert tone="warning" title="Lowongan kadaluarsa">
        Batas waktu {formatDate(l.batas_waktu)} sudah lewat sebelum diputuskan. Approve tidak tersedia; Merchant perlu
        memperbarui batas waktu lewat Edit Lowongan.
      </Alert>
    );
  } else if (status === 'DISETUJUI') {
    statusInfo = (
      <Alert tone="success" title="Pengajuan ini sudah di-approve">
        Diputuskan {formatDateTime(approval.diputuskan_at)}.
      </Alert>
    );
  } else if (status === 'DITOLAK') {
    statusInfo = (
      <Alert tone="error" title="Pengajuan ini sudah ditolak">
        <span className="block">Diputuskan {formatDateTime(approval.diputuskan_at)}.</span>
        <span className="block">
          <strong>Alasan penolakan:</strong> {approval.alasan_penolakan}
        </span>
      </Alert>
    );
  }

  return (
    <>
      <PageHeading
        crumbs={crumbs}
        title="Detail Lowongan"
        subtitle="Periksa isi lowongan sebelum memberi keputusan. Data hanya dapat diubah oleh Merchant."
        meta={
          <>
            <span className="meta-item">
              <BuildingIcon size={16} />
              Diajukan oleh <strong>{l.nama_perusahaan}</strong>
            </span>
            <span className="meta-sep" aria-hidden="true" />
            <span className="meta-item">
              Status <StatusBadge status={status} />
            </span>
          </>
        }
        actions={
          <button type="button" className="btn btn--danger-text" onClick={() => setDialog('delete')}>
            <TrashIcon size={18} />
            Hapus Lowongan
          </button>
        }
      />

      {notice && (
        <Alert tone={notice.tone} title={notice.title} onClose={() => setNotice(null)}>
          {notice.text}
        </Alert>
      )}
      {statusInfo}

      <JobDetail
        lowongan={l}
        flagLate={status === 'NEED_APPROVAL' || status === 'KADALUARSA'}
        footer={
          canDecide ? (
            <>
              <button type="button" className="btn btn--danger-outline" onClick={() => setDialog('reject')}>
                <XIcon size={18} />
                Reject
              </button>
              <button type="button" className="btn btn--primary btn--lg" onClick={() => setDialog('approve')}>
                <CheckIcon size={18} />
                Approve
              </button>
            </>
          ) : status === 'KADALUARSA' ? (
            <>
              <span />
              <span className="footer-note">
                Approve tidak tersedia untuk lowongan kadaluarsa
                <button type="button" className="btn btn--disabled btn--lg" disabled>
                  <CheckIcon size={18} />
                  Approve
                </button>
              </span>
            </>
          ) : null
        }
      />

      <Modal
        open={dialog === 'approve'}
        tone="primary"
        icon={<CheckIcon size={24} />}
        title={`Approve lowongan ${l.nama_lowongan}?`}
        onClose={close}
        actions={
          <>
            <button type="button" className="btn btn--ghost" onClick={close} disabled={busy}>
              Kembali
            </button>
            <button type="button" className="btn btn--primary" onClick={approve} disabled={busy}>
              <CheckIcon size={18} />
              {busy ? 'Memproses…' : 'Ya, Approve'}
            </button>
          </>
        }
      >
        <p>
          Lowongan akan langsung tayang di job portal dan dapat dilihat Job Seeker. {l.nama_perusahaan} akan menerima
          notifikasi approval.
        </p>
        <ModalSummary
          items={[
            ['Nama Lowongan', l.nama_lowongan],
            ['Diajukan oleh', l.nama_perusahaan],
            ['Status setelah approve', 'Aktif'],
          ]}
        />
      </Modal>

      <Modal
        open={dialog === 'reject'}
        tone="danger"
        icon={<XIcon size={24} />}
        title={`Tolak lowongan ${l.nama_lowongan}?`}
        onClose={close}
        actions={
          <>
            <button type="button" className="btn btn--ghost" onClick={close} disabled={busy}>
              Kembali
            </button>
            <button type="button" className="btn btn--danger" onClick={reject} disabled={busy}>
              <XIcon size={18} />
              {busy ? 'Memproses…' : 'Ya, Reject'}
            </button>
          </>
        }
      >
        <p>Lowongan tidak akan tayang dan berstatus Ditolak. Alasan di bawah dikirim ke {l.nama_perusahaan} sebagai notifikasi.</p>
        <div className="field">
          <label htmlFor="alasan" className="field__label">
            Alasan Penolakan
            <span className="req" title="Wajib diisi" aria-label="wajib diisi">
              *)
            </span>
          </label>
          <textarea
            id="alasan"
            className={`input textarea${alasanError ? ' input--error' : ''}`}
            rows={4}
            value={alasan}
            aria-invalid={alasanError ? true : undefined}
            onChange={(e) => {
              setAlasan(e.target.value);
              setAlasanError(null);
            }}
            placeholder="Contoh: Deskripsi lowongan kurang lengkap, mohon tambahkan kualifikasi dan benefit kandidat."
          />
          {alasanError ? (
            <span className="field__error">{alasanError}</span>
          ) : (
            <span className="field__hint">Wajib diisi agar Merchant tahu apa yang perlu diperbaiki.</span>
          )}
        </div>
      </Modal>

      <Modal
        open={dialog === 'delete'}
        tone="danger"
        icon={<TrashIcon size={24} />}
        title={`Hapus lowongan ${l.nama_lowongan}?`}
        onClose={close}
        actions={
          <>
            <button type="button" className="btn btn--ghost" onClick={close} disabled={busy}>
              Batal
            </button>
            <button type="button" className="btn btn--danger" onClick={remove} disabled={busy}>
              <TrashIcon size={18} />
              {busy ? 'Menghapus…' : 'Ya, Hapus'}
            </button>
          </>
        }
      >
        <p>Lowongan beserta seluruh riwayat approval-nya akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.</p>
        <ModalSummary
          items={[
            ['Nama Lowongan', l.nama_lowongan],
            ['Diajukan oleh', l.nama_perusahaan],
            ['Batas Waktu', formatDate(l.batas_waktu)],
          ]}
        />
      </Modal>
    </>
  );
}
