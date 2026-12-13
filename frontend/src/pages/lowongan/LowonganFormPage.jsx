// Tambah Lowongan (mode="add") dan Edit Lowongan (mode="edit").
// Alur: isi form -> validasi -> konfirmasi -> kirim -> kembali ke daftar dengan pesan.
// Edit selalu mengajukan ulang lowongan untuk approval (status Pending Approval).
// Teks dan banner mengikuti desain M2-M6 (tambah), E1-E7 (edit, kadaluarsa), R3-R5 (ditolak).
// Dipakai Merchant dan Super Admin; Super Admin punya field tambahan "Nama Perusahaan"
// untuk memilih Merchant pemilik lowongan.
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { api } from '../../lib/api.js';
import { useScope } from '../../lib/scope.jsx';
import { formatDate, isPastDeadline } from '../../lib/format.js';
import PageHeading from '../../components/PageHeading.jsx';
import Alert from '../../components/Alert.jsx';
import Modal, { ModalSummary } from '../../components/Modal.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import JobForm, { EMPTY, toFormValues, toPayload, useDirty, validate } from '../../components/JobForm.jsx';
import { AlertIcon, CheckIcon, RefreshIcon } from '../../components/Icons.jsx';

const pending = <StatusBadge key="p" status="PENDING_APPROVAL" />;

// "15-11-2026 → 15-12-2026" bila batas waktu diubah
const batasWaktuBerubah = (lama, baru) =>
  lama && lama !== baru ? `${formatDate(lama)} → ${formatDate(baru)}` : formatDate(baru);

export default function LowonganFormPage({ mode }) {
  const isEdit = mode === 'edit';
  const { id } = useParams();
  const navigate = useNavigate();
  const scope = useScope();
  const { isAdmin } = scope;

  const [original, setOriginal] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState(null);
  const [confirmSave, setConfirmSave] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [saving, setSaving] = useState(false);
  // Khusus Super Admin: Merchant pemilik lowongan
  const [merchantId, setMerchantId] = useState('');
  const [merchants, setMerchants] = useState(null);

  useEffect(() => {
    if (!isAdmin) return;
    api.admin
      .merchants()
      .then(setMerchants)
      .catch((err) => {
        setMerchants([]);
        setBanner({ tone: 'error', title: 'Gagal memuat daftar perusahaan', text: err.message });
      });
  }, [isAdmin]);

  useEffect(() => {
    if (!isEdit) return;
    scope.api
      .get(id)
      .then((l) => {
        setOriginal(l);
        setValues(toFormValues(l));
        setMerchantId(String(l.merchant_id));
        if (l.status === 'KADALUARSA' || isPastDeadline(l.batas_waktu)) {
          setErrors({ batas_waktu: 'Batas waktu sudah lewat. Pilih tanggal baru untuk mengajukan ulang.' });
        }
      })
      .catch(setLoadError);
  }, [isEdit, id, scope]);

  const initial = useMemo(() => (isEdit ? toFormValues(original) : EMPTY), [isEdit, original]);
  const formDirty = useDirty(values, initial);
  const pilihPerusahaan = isAdmin && !isEdit; // field Nama Perusahaan bisa diisi
  const dirty = formDirty || (pilihPerusahaan && merchantId !== '');
  const namaPerusahaan =
    merchants?.find((m) => String(m.id) === merchantId)?.nama_perusahaan ?? original?.nama_perusahaan ?? '-';
  const status = original?.status;
  const isKadaluarsa = isEdit && (status === 'KADALUARSA' || isPastDeadline(original?.batas_waktu));
  const isDitolak = isEdit && status === 'DITOLAK';
  const resubmitLike = isKadaluarsa || isDitolak;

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

  // Banner validasi gagal (desain M5)
  const validationBanner = (found) => {
    const msgs = Object.values(found);
    const n = msgs.length;
    const semuaWajib = msgs.every((m) => /wajib (diisi|dipilih)$/.test(m));
    return {
      tone: 'error',
      title: 'Lowongan tidak berhasil disimpan',
      text: semuaWajib
        ? `Lengkapi ${n} kolom wajib yang ditandai di bawah, lalu simpan lagi.`
        : `Periksa ${n} kolom yang ditandai di bawah, lalu simpan lagi.`,
    };
  };

  const onMerchantChange = (value) => {
    setMerchantId(value);
    if (errors.merchant_id) {
      const { merchant_id: _removed, ...rest } = errors;
      setErrors(rest);
    }
  };

  const validateAll = () => {
    const found = {};
    if (pilihPerusahaan && !merchantId) found.merchant_id = 'Nama Perusahaan wajib dipilih';
    return { ...found, ...validate(values) };
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const found = validateAll();
    setErrors(found);
    if (Object.keys(found).length) {
      setBanner(validationBanner(found));
      document.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }
    setBanner(null);
    setConfirmSave(true);
  };

  const pesanBerhasil = (payload) => {
    const nama = payload.nama_lowongan;
    if (!isEdit) {
      return {
        title: 'Data lowongan berhasil disimpan',
        text: isAdmin
          ? `${nama} untuk ${namaPerusahaan} sudah masuk Approval Lowongan dan menunggu persetujuan (Pending Approval).`
          : `${nama} sudah dikirim ke admin dan menunggu persetujuan (Pending Approval).`,
      };
    }
    if (isKadaluarsa) {
      return {
        title: 'Lowongan berhasil diajukan ulang',
        text: `${nama} kini berbatas waktu ${formatDate(payload.batas_waktu)} dan menunggu persetujuan Super Admin (Pending Approval).`,
      };
    }
    if (isDitolak) {
      return {
        title: 'Lowongan berhasil diajukan ulang',
        text: `${nama} kembali berstatus Pending Approval dan masuk antrean approval Super Admin.`,
      };
    }
    return {
      title: 'Perubahan lowongan berhasil disimpan',
      text: `${nama} diajukan ulang dan menunggu persetujuan Super Admin (Pending Approval).`,
    };
  };

  const save = async () => {
    setSaving(true);
    const payload = toPayload(values);
    try {
      if (isEdit) await scope.api.update(id, payload);
      else await scope.api.create(pilihPerusahaan ? { ...payload, merchantId: Number(merchantId) } : payload);
      navigate(scope.paths.list, { state: { flash: { tone: 'success', ...pesanBerhasil(payload) } } });
    } catch (err) {
      setConfirmSave(false);
      setSaving(false);
      if (err.errors) setErrors(err.errors);
      setBanner(
        err.errors
          ? validationBanner(err.errors)
          : { tone: 'error', title: 'Lowongan tidak berhasil disimpan', text: err.message },
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const leave = () => navigate(scope.paths.list);
  const cancel = () => (dirty ? setConfirmCancel(true) : leave());

  const crumbs = [
    { label: scope.menuLabel, to: scope.paths.list },
    { label: isEdit ? 'Edit Lowongan' : 'Tambah Lowongan' },
  ];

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

  const title = isEdit ? 'Edit Lowongan' : 'Tambah Lowongan';
  const subtitle = isAdmin
    ? isEdit
      ? `Perbarui data lowongan ${original.nama_perusahaan}. Perubahan masuk Approval Lowongan lagi sebelum tayang.`
      : 'Pilih perusahaan lalu lengkapi data lowongan. Lowongan masuk Approval Lowongan sebelum tayang.'
    : isEdit
      ? 'Perbarui data lowongan. Perubahan akan diajukan ulang ke Super Admin sebelum tayang.'
      : 'Lengkapi data lowongan. Lowongan akan ditinjau Super Admin sebelum tayang.';
  const submitLabel = isEdit ? (resubmitLike ? 'Simpan & Ajukan Ulang' : 'Simpan Perubahan') : 'Tambah Lowongan';
  const nama = values.nama_lowongan.trim() || original?.nama_lowongan || '';

  // Isi dialog konfirmasi simpan: tambah (M4), edit (E2), ajukan ulang kadaluarsa (E6) / ditolak (R4)
  let confirm;
  if (!isEdit) {
    confirm = {
      title: `Simpan lowongan ${nama}?`,
      text: isAdmin
        ? 'Lowongan akan masuk Approval Lowongan dengan status Pending Approval. Lowongan belum tayang di job portal sampai disetujui.'
        : 'Lowongan akan dikirim ke admin dengan status Pending Approval. Lowongan belum tayang di job portal sampai disetujui Super Admin.',
      items: [
        ...(isAdmin ? [['Nama Perusahaan', namaPerusahaan]] : []),
        ['Nama Lowongan', nama],
        ['Batas Waktu', formatDate(values.batas_waktu)],
        ['Status setelah disimpan', pending],
      ],
      back: 'Kembali',
      ok: 'Ya, Simpan',
    };
  } else if (resubmitLike) {
    confirm = {
      title: 'Sudah yakin mengajukan ulang lowongan?',
      text: isKadaluarsa
        ? `${nama} akan dikirim ulang ke Super Admin dengan batas waktu baru dan status Pending Approval.`
        : `${nama} akan dikirim ulang ke Super Admin dengan status Pending Approval. Approval baru akan dibuat.`,
      items: [
        ['Nama Lowongan', nama],
        isKadaluarsa
          ? ['Batas Waktu', batasWaktuBerubah(toFormValues(original).batas_waktu, values.batas_waktu)]
          : ['Status saat ini', <StatusBadge key="s" status={status} />],
        ['Status setelah disimpan', pending],
      ],
      back: 'Batal',
      ok: 'Ya, Ajukan Ulang',
    };
  } else {
    confirm = {
      title: `Simpan perubahan ${nama}?`,
      text:
        status === 'AKTIF'
          ? 'Lowongan akan dikirim ulang ke admin dengan status Pending Approval dan berhenti tayang sampai disetujui Super Admin.'
          : 'Lowongan akan dikirim ulang ke admin dengan status Pending Approval.',
      items: [
        ['Nama Lowongan', nama],
        ['Batas Waktu', batasWaktuBerubah(toFormValues(original).batas_waktu, values.batas_waktu)],
        ['Status setelah disimpan', pending],
      ],
      back: 'Kembali',
      ok: 'Ya, Simpan',
    };
  }

  const terisi =
    Object.keys(EMPTY).filter((k) => String(values[k]).trim() !== '').length + (pilihPerusahaan && merchantId ? 1 : 0);
  const totalKolom = Object.keys(EMPTY).length + (pilihPerusahaan ? 1 : 0);

  return (
    <form onSubmit={onSubmit} noValidate className="stack">
      <PageHeading crumbs={crumbs} title={title} subtitle={subtitle} />

      {isEdit && status === 'AKTIF' && (
        <Alert tone="warning" title="Lowongan ini sedang tayang">
          Setelah perubahan disimpan, status menjadi Pending Approval dan lowongan tidak tampil di job portal sampai
          disetujui Super Admin.
        </Alert>
      )}
      {isKadaluarsa && (
        <Alert tone="error" title="Lowongan kadaluarsa">
          Batas waktu {formatDate(original.batas_waktu)} sudah lewat. Pilih batas waktu baru lalu simpan untuk mengajukan
          ulang ke Super Admin.
        </Alert>
      )}
      {isDitolak && (
        <Alert tone="error" title="Perbaiki sesuai alasan penolakan">
          {original.approvals?.find((a) => a.status === 'DITOLAK')?.alasan_penolakan ?? '-'}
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
        perusahaan={
          isAdmin
            ? {
                options: merchants ?? [],
                loading: merchants === null,
                value: merchantId,
                onChange: onMerchantChange,
                disabled: isEdit,
              }
            : undefined
        }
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
        title={confirm.title}
        onClose={() => !saving && setConfirmSave(false)}
        actions={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setConfirmSave(false)} disabled={saving}>
              {confirm.back}
            </button>
            <button type="button" className="btn btn--primary" onClick={save} disabled={saving}>
              <CheckIcon size={18} />
              {saving ? 'Menyimpan…' : confirm.ok}
            </button>
          </>
        }
      >
        <p>{confirm.text}</p>
        <ModalSummary items={confirm.items} />
      </Modal>

      <Modal
        open={confirmCancel}
        tone="warning"
        icon={<AlertIcon size={24} />}
        title={isEdit ? 'Buang perubahan?' : 'Buang isian lowongan?'}
        onClose={() => setConfirmCancel(false)}
        actions={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setConfirmCancel(false)}>
              Kembali ke Form
            </button>
            <button type="button" className="btn btn--danger" onClick={leave}>
              {isEdit ? 'Ya, Buang Perubahan' : 'Ya, Buang Isian'}
            </button>
          </>
        }
      >
        {isEdit ? (
          <p>
            Perubahan pada lowongan {original.nama_lowongan} belum disimpan dan akan hilang.{' '}
            {status === 'AKTIF' ? 'Lowongan tetap tayang dengan data lama.' : 'Lowongan tetap tersimpan dengan data lama.'}
          </p>
        ) : (
          <>
            <p>
              Isian form Tambah Lowongan belum disimpan. Jika Anda keluar sekarang, semua data yang sudah diisi akan
              hilang.
            </p>
            <ModalSummary
              items={[
                ...(pilihPerusahaan ? [['Nama Perusahaan', merchantId ? namaPerusahaan : '-']] : []),
                ['Nama Lowongan', values.nama_lowongan.trim() || '-'],
                ['Kolom terisi', `${terisi} dari ${totalKolom}`],
              ]}
            />
          </>
        )}
      </Modal>
    </form>
  );
}
