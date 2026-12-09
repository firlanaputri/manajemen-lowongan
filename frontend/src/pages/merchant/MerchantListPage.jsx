import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { api } from '../../lib/api.js';
import { useFlash } from '../../lib/flash.js';
import { formatDate } from '../../lib/format.js';
import PageHeading from '../../components/PageHeading.jsx';
import Alert from '../../components/Alert.jsx';
import Modal, { ModalSummary } from '../../components/Modal.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { MerchantJobTable } from '../../components/JobTable.jsx';
import { PlusIcon, TrashIcon } from '../../components/Icons.jsx';

const TABS = [
  { key: 'ALL', label: 'Semua' },
  { key: 'PENDING_APPROVAL', label: 'Pending Approval' },
  { key: 'AKTIF', label: 'Aktif' },
  { key: 'DITOLAK', label: 'Ditolak' },
  { key: 'KADALUARSA', label: 'Kadaluarsa' },
];

export default function MerchantListPage() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('ALL');
  const [flash, setFlash] = useFlash();
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      setRows(await api.merchant.list());
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(() => {
    const c = { ALL: rows?.length ?? 0 };
    for (const r of rows ?? []) c[r.status] = (c[r.status] ?? 0) + 1;
    return c;
  }, [rows]);

  const visible = (rows ?? []).filter((r) => tab === 'ALL' || r.status === tab);

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api.merchant.remove(toDelete.id);
      setFlash({ tone: 'success', title: 'Lowongan berhasil dihapus', text: `${toDelete.nama_lowongan} sudah dihapus dari daftar.` });
      setToDelete(null);
      load();
    } catch (err) {
      setFlash({ tone: 'error', title: 'Lowongan tidak berhasil dihapus', text: err.message });
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <PageHeading
        title="Daftar Lowongan"
        subtitle="Kelola lowongan yang Anda ajukan. Lowongan baru tayang di job portal setelah disetujui Super Admin."
        actions={
          <Link to="/merchant/tambah" className="btn btn--primary">
            <PlusIcon size={18} />
            Tambah Lowongan
          </Link>
        }
      />

      {flash && (
        <Alert tone={flash.tone} title={flash.title} onClose={() => setFlash(null)}>
          {flash.text}
        </Alert>
      )}
      {error && (
        <Alert tone="error" title="Gagal memuat lowongan">
          {error}
        </Alert>
      )}

      <div className="tabs" role="tablist" aria-label="Filter status">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            className="tab"
            onClick={() => setTab(t.key)}
          >
            {t.label}
            <span className="tab__count">{counts[t.key] ?? 0}</span>
          </button>
        ))}
      </div>

      {rows === null && !error ? (
        <div className="card loading-card">Memuat lowongan…</div>
      ) : (
        <MerchantJobTable rows={visible} onDelete={setToDelete} />
      )}

      <Modal
        open={!!toDelete}
        tone="danger"
        icon={<TrashIcon size={24} />}
        title={`Hapus lowongan ${toDelete?.nama_lowongan ?? ''}?`}
        onClose={() => !deleting && setToDelete(null)}
        actions={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setToDelete(null)} disabled={deleting}>
              Batal
            </button>
            <button type="button" className="btn btn--danger" onClick={confirmDelete} disabled={deleting}>
              <TrashIcon size={18} />
              {deleting ? 'Menghapus…' : 'Ya, Hapus'}
            </button>
          </>
        }
      >
        <p>Lowongan dan riwayat approval-nya akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.</p>
        {toDelete && (
          <ModalSummary
            items={[
              ['Nama Lowongan', toDelete.nama_lowongan],
              ['Batas Waktu', formatDate(toDelete.batas_waktu)],
              ['Status', <StatusBadge key="s" status={toDelete.status} />],
            ]}
          />
        )}
      </Modal>
    </>
  );
}
