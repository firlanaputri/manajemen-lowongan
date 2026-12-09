// Tambah Lowongan (mode="add") dan Edit Lowongan (mode="edit").
// Alur: isi form -> validasi -> konfirmasi -> kirim -> kembali ke daftar dengan pesan.
// Edit selalu mengajukan ulang lowongan untuk approval (status Pending Approval).
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { api } from '../../lib/api.js';
import { formatDate, formatRupiah, isPastDeadline } from '../../lib/format.js';
import PageHeading from '../../components/PageHeading.jsx';
import Alert from '../../components/Alert.jsx';
import Modal, { ModalSummary } from '../../components/Modal.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import JobForm, { EMPTY, toFormValues, toPayload, useDirty, validate } from '../../components/JobForm.jsx';
import { AlertIcon, CheckIcon, RefreshIcon } from '../../components/Icons.jsx';

export default function LowonganFormPage({ mode }) {
  const isEdit = mode === 'edit';
  const { id } = useParams();
  const navigate = useNavigate();

  const [original, setOriginal] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState(null);
  const [confirmSave, setConfirmSave] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    api.merchant
      .get(id)
      .then((l) => {
        setOriginal(l);
        setValues(toFormValues(l));
        if (l.status === 'KADALUARSA' || isPastDeadline(l.batas_waktu)) {
          setErrors({ batas_waktu: 'Batas waktu sudah lewat. Pilih tanggal baru untuk mengajukan ulang.' });
        }
      })
      .catch(setLoadError);
  }, [isEdit, id]);

  const initial = useMemo(() => (isEdit ? toFormValues(original) : EMPTY), [isEdit, original]);
  const dirty = useDirty(values, initial);
  const resubmitLike = isEdit && (original?.status === 'DITOLAK' || original?.status === 'KADALUARSA');

  const onChange = (next) => {
    // Hapus pesan error pada field yang sedang diubah
    const changed = Object.keys(next).filter((k) => next[k] !== values[k]);
    if (changed.some((k) => errors[k])) {
      const rest = { ...errors };
      changed.forEach((k) => delete rest[k]);
      setErrors(rest);
    }
    setValues(next);
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) {
      setBanner({ tone: 'error', title: 'Lowongan Tidak Berhasil Disimpan', text: 'Periksa kembali kolom yang ditandai merah.' });
      document.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }
    setBanner(null);
    setConfirmSave(true);
  };

  const save = async () => {
    setSaving(true);
    const payload = toPayload(values);
    try {
      if (isEdit) {
        await api.merchant.update(id, payload);
        navigate('/merchant', {
          state: {
            flash: {
              tone: 'success',
              title: resubmitLike ? 'Lowongan berhasil diajukan ulang' : 'Lowongan berhasil diperbarui',
              text: `${payload.nama_lowongan} dikirim ke admin dan menunggu persetujuan (Pending Approval).`,
            },
          },
        });
      } else {
        await api.merchant.create(payload);
        navigate('/merchant', {
          state: {
            flash: {
              tone: 'success',
              title: 'Data lowongan berhasil disimpan',
              text: `${payload.nama_lowongan} sudah dikirim ke admin dan menunggu persetujuan (Pending Approval).`,
            },
          },
        });
      }
    } catch (err) {
      setConfirmSave(false);
      setSaving(false);
      if (err.errors) setErrors(err.errors);
      setBanner({ tone: 'error', title: err.message || 'Lowongan Tidak Berhasil Disimpan', text: err.errors ? 'Periksa kembali kolom yang ditandai merah.' : null });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const cancel = () => {
    if (dirty) setConfirmCancel(true);
    else navigate(isEdit ? `/merchant/lowongan/${id}` : '/merchant');
  };

  const crumbs = isEdit
    ? [{ label: 'Lowongan Saya', to: '/merchant' }, { label: 'Detail Lowongan', to: `/merchant/lowongan/${id}` }, { label: 'Edit Lowongan' }]
    : [{ label: 'Lowongan Saya', to: '/merchant' }, { label: 'Tambah Lowongan' }];

  if (loadError) {
    return (
      <>
        <PageHeading crumbs={crumbs} title="Edit Lowongan" />
        <Alert tone="error" title="Gagal memuat lowongan">
          {loadError.message}
        </Alert>
      </>
    );
  }
  if (isEdit && !original) return <div className="card loading-card">Memuat lowongan…</div>;

  const title = isEdit ? (resubmitLike ? 'Edit & Ajukan Ulang' : 'Edit Lowongan') : 'Tambah Lowongan';
  const subtitle = isEdit
    ? 'Setiap perubahan akan diajukan ulang ke Super Admin. Lowongan tidak tayang sampai disetujui kembali.'
    : 'Isi informasi lowongan. Lowongan dikirim ke Super Admin untuk disetujui sebelum tayang.';
  const submitLabel = isEdit ? (resubmitLike ? 'Ajukan Ulang' : 'Simpan Perubahan') : 'Tambah Lowongan';

  return (
    <form onSubmit={onSubmit} noValidate className="stack">
      <PageHeading
        crumbs={crumbs}
        title={title}
        subtitle={subtitle}
        meta={
          isEdit && (
            <span className="meta-item">
              Status saat ini <StatusBadge status={original.status} />
            </span>
          )
        }
      />

      {isEdit && original.status === 'DITOLAK' && (
        <Alert tone="error" title="Alasan penolakan">
          {original.approvals?.find((a) => a.status === 'DITOLAK')?.alasan_penolakan ?? '-'}
        </Alert>
      )}
      {isEdit && original.status === 'KADALUARSA' && (
        <Alert tone="warning" title="Lowongan kadaluarsa">
          Batas waktu {formatDate(original.batas_waktu)} sudah lewat. Pilih batas waktu baru lalu ajukan ulang.
        </Alert>
      )}
      {banner && (
        <Alert tone={banner.tone} title={banner.title} onClose={() => setBanner(null)}>
          {banner.text}
        </Alert>
      )}

      <JobForm
        values={values}
        onChange={onChange}
        errors={errors}
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={cancel}>
              Batal
            </button>
            <button type="submit" className="btn btn--primary btn--lg">
              {isEdit ? <RefreshIcon size={18} /> : <CheckIcon size={18} />}
              {submitLabel}
            </button>
          </>
        }
      />

      <Modal
        open={confirmSave}
        tone="primary"
        icon={isEdit ? <RefreshIcon size={24} /> : <CheckIcon size={24} />}
        title={isEdit ? `${resubmitLike ? 'Ajukan ulang' : 'Simpan perubahan'} lowongan ${values.nama_lowongan}?` : `Simpan lowongan ${values.nama_lowongan}?`}
        onClose={() => !saving && setConfirmSave(false)}
        actions={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setConfirmSave(false)} disabled={saving}>
              Kembali
            </button>
            <button type="button" className="btn btn--primary" onClick={save} disabled={saving}>
              <CheckIcon size={18} />
              {saving ? 'Menyimpan…' : isEdit ? 'Ya, Ajukan' : 'Ya, Simpan'}
            </button>
          </>
        }
      >
        <p>
          Lowongan akan dikirim ke Super Admin dan berstatus <strong>Pending Approval</strong> sampai disetujui.
        </p>
        <ModalSummary
          items={[
            ['Nama Lowongan', values.nama_lowongan],
            ['Batas Waktu', formatDate(values.batas_waktu)],
            ['Gaji', values.gaji_minimum || values.gaji_maksimum ? `${formatRupiah(values.gaji_minimum || null)} – ${formatRupiah(values.gaji_maksimum || null)}` : '-'],
            ['Jenis · Sistem', `${values.jenis_pekerjaan} · ${values.sistem_kerja}`],
          ]}
        />
      </Modal>

      <Modal
        open={confirmCancel}
        tone="warning"
        icon={<AlertIcon size={24} />}
        title={isEdit ? 'Batalkan perubahan?' : 'Batalkan tambah lowongan?'}
        onClose={() => setConfirmCancel(false)}
        actions={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setConfirmCancel(false)}>
              Lanjut mengisi
            </button>
            <button
              type="button"
              className="btn btn--danger"
              onClick={() => navigate(isEdit ? `/merchant/lowongan/${id}` : '/merchant')}
            >
              Ya, Batalkan
            </button>
          </>
        }
      >
        <p>Data yang sudah Anda isi di form ini tidak akan disimpan.</p>
      </Modal>
    </form>
  );
}
