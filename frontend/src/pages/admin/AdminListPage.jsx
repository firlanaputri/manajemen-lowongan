import { useCallback, useEffect, useState } from 'react';
import { api } from '../../lib/api.js';
import { useFlash } from '../../lib/flash.js';
import PageHeading from '../../components/PageHeading.jsx';
import Alert from '../../components/Alert.jsx';
import { AdminApprovalTable } from '../../components/JobTable.jsx';
import { ClockIcon } from '../../components/Icons.jsx';

// Filter mengikuti status ApprovalLowongan. Default backend: Need Approval + Kadaluarsa.
const TABS = [
  { key: 'need_approval,kadaluarsa', label: 'Perlu Ditinjau' },
  { key: 'need_approval', label: 'Need Approval' },
  { key: 'kadaluarsa', label: 'Kadaluarsa' },
  { key: 'disetujui', label: 'Disetujui' },
  { key: 'ditolak', label: 'Ditolak' },
  { key: 'need_approval,disetujui,ditolak,kadaluarsa', label: 'Semua' },
];
const TAB_KEY = 'ml.adminTab';

export default function AdminListPage() {
  const [tab, setTab] = useState(() => sessionStorage.getItem(TAB_KEY) ?? TABS[0].key);
  const [rows, setRows] = useState(null);
  const [error, setError] = useState(null);
  const [flash, setFlash] = useFlash();
  const [running, setRunning] = useState(false);

  const load = useCallback(async () => {
    setRows(null);
    try {
      setRows(await api.admin.approvals(tab));
      setError(null);
    } catch (err) {
      setError(err.message);
      setRows([]);
    }
  }, [tab]);

  useEffect(() => {
    sessionStorage.setItem(TAB_KEY, tab);
    load();
  }, [tab, load]);

  // Demo: jalankan cek Kadaluarsa sekarang tanpa menunggu cron harian
  const runExpire = async () => {
    setRunning(true);
    try {
      const r = await api.admin.runExpire();
      const n = r.ditandaiKadaluarsa?.length ?? 0;
      setFlash({
        tone: n ? 'warning' : 'success',
        title: 'Cek Kadaluarsa selesai',
        text: n
          ? `${n} lowongan melewati batas waktu dan ditandai Kadaluarsa (dari ${r.diperiksa} yang diperiksa). Merchant sudah dikirimi notifikasi.`
          : `Tidak ada lowongan yang melewati batas waktu (${r.diperiksa} diperiksa).`,
      });
      load();
    } catch (err) {
      setFlash({ tone: 'error', title: 'Cek Kadaluarsa gagal', text: err.message });
    } finally {
      setRunning(false);
    }
  };

  return (
    <>
      <PageHeading
        title="Approval Lowongan"
        subtitle="Tinjau lowongan yang diajukan Merchant. Lowongan tayang di job portal setelah Anda approve."
        actions={
          <button type="button" className="btn btn--outline" onClick={runExpire} disabled={running}>
            <ClockIcon size={18} />
            {running ? 'Memeriksa…' : 'Jalankan Cek Kadaluarsa'}
          </button>
        }
      />

      {flash && (
        <Alert tone={flash.tone} title={flash.title} onClose={() => setFlash(null)}>
          {flash.text}
        </Alert>
      )}
      {error && (
        <Alert tone="error" title="Gagal memuat daftar approval">
          {error}
        </Alert>
      )}

      <div className="tabs" role="tablist" aria-label="Filter status">
        {TABS.map((t) => (
          <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} className="tab" onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {rows === null ? <div className="card loading-card">Memuat daftar approval…</div> : <AdminApprovalTable rows={rows} />}
    </>
  );
}
