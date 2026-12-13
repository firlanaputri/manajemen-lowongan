import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { api } from '../../lib/api.js';
import { useFlash } from '../../lib/flash.js';
import PageHeading from '../../components/PageHeading.jsx';
import Alert from '../../components/Alert.jsx';
import HapusLowonganModal, { pesanDihapus } from '../../components/HapusLowonganModal.jsx';
import { MerchantJobTable } from '../../components/JobTable.jsx';
import { PlusIcon } from '../../components/Icons.jsx';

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
      setFlash(pesanDihapus(toDelete));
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

      <HapusLowonganModal
        lowongan={toDelete}
        busy={deleting}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />
    </>
  );
}
