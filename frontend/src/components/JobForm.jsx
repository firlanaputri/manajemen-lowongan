// Form "Informasi Lowongan" untuk Tambah dan Edit Lowongan.
// Validasi di browser meniru Verify Fields di backend; error dari backend tetap ditampilkan
// di bawah field yang sama (prop serverErrors).
import { useEffect, useMemo, useState } from 'react';
import { formatThousands, toIsoDate, todayIso } from '../lib/format.js';
import { AlertIcon } from './Icons.jsx';

const OPTIONS = {
  industri_lowongan: [
    'Teknologi Informasi', 'Keuangan & Perbankan', 'Pendidikan', 'Kesehatan', 'Manufaktur',
    'Retail & E-Commerce', 'Logistik & Transportasi', 'Media & Kreatif', 'Pemerintahan', 'Lainnya',
  ],
  jenis_pekerjaan: ['Full Time', 'Part Time', 'Kontrak', 'Magang', 'Freelance'],
  sistem_kerja: ['WFO', 'Hybrid', 'Remote', 'WFH'],
  lokasi: [
    'Jakarta', 'Surabaya', 'Bandung', 'Yogyakarta', 'Semarang', 'Medan', 'Denpasar', 'Makassar',
    'Malang', 'Balikpapan', 'Remote / Seluruh Indonesia',
  ],
};

export const EMPTY = {
  nama_lowongan: '', jumlah_lowongan: '', gaji_minimum: '', industri_lowongan: '', batas_waktu: '',
  gaji_maksimum: '', jenis_pekerjaan: '', sistem_kerja: '', lokasi: '', deskripsi_lowongan: '',
};

// Data dari backend -> nilai form (semua string)
export function toFormValues(l) {
  if (!l) return { ...EMPTY };
  const v = {};
  for (const k of Object.keys(EMPTY)) v[k] = l[k] === null || l[k] === undefined ? '' : String(l[k]);
  v.batas_waktu = toIsoDate(l.batas_waktu);
  return v;
}

// Nilai form -> body request
export function toPayload(v) {
  const num = (s) => (s === '' ? null : Number(s));
  const str = (s) => (s.trim() === '' ? null : s.trim());
  return {
    nama_lowongan: v.nama_lowongan.trim(),
    batas_waktu: v.batas_waktu,
    jenis_pekerjaan: v.jenis_pekerjaan,
    sistem_kerja: v.sistem_kerja,
    deskripsi_lowongan: v.deskripsi_lowongan.trim(),
    jumlah_lowongan: num(v.jumlah_lowongan),
    gaji_minimum: num(v.gaji_minimum),
    gaji_maksimum: num(v.gaji_maksimum),
    industri_lowongan: str(v.industri_lowongan),
    lokasi: str(v.lokasi),
  };
}

export function validate(v) {
  const e = {};
  const wajib = [
    ['nama_lowongan', 'Nama Lowongan'],
    ['batas_waktu', 'Batas Waktu'],
    ['jenis_pekerjaan', 'Jenis Pekerjaan'],
    ['sistem_kerja', 'Sistem Kerja'],
    ['deskripsi_lowongan', 'Deskripsi Lowongan'],
  ];
  for (const [k, label] of wajib) if (!v[k].trim()) e[k] = `${label} wajib diisi`;
  if (v.batas_waktu && v.batas_waktu < todayIso()) e.batas_waktu = 'Batas Waktu tidak boleh sebelum hari ini';
  if (v.jumlah_lowongan !== '' && Number(v.jumlah_lowongan) < 1) e.jumlah_lowongan = 'Jumlah Lowongan minimal 1';
  if (v.gaji_minimum !== '' && v.gaji_maksimum !== '' && Number(v.gaji_minimum) > Number(v.gaji_maksimum)) {
    e.gaji_maksimum = 'Maksimum Gaji harus lebih besar atau sama dengan Minimum Gaji';
  }
  return e;
}

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <span className="field__error" id={id}>
      <AlertIcon size={16} />
      {message}
    </span>
  );
}

function Label({ htmlFor, children, required }) {
  return (
    <label htmlFor={htmlFor} className="field__label">
      {children}
      {required && (
        <span className="req" title="Wajib diisi" aria-label="wajib diisi">
          *)
        </span>
      )}
    </label>
  );
}

export default function JobForm({ values, onChange, errors = {}, footer, idPrefix = 'f' }) {
  const set = (k) => (e) => onChange({ ...values, [k]: e.target.value });
  const setDigits = (k) => (e) => onChange({ ...values, [k]: e.target.value.replace(/\D/g, '').slice(0, 12) });

  const fieldProps = (k) => ({
    id: `${idPrefix}-${k}`,
    name: k,
    'aria-invalid': errors[k] ? true : undefined,
    'aria-describedby': errors[k] ? `${idPrefix}-${k}-err` : undefined,
    className: `input${errors[k] ? ' input--error' : ''}`,
  });

  // Nilai lama yang tidak ada di daftar pilihan tetap ditampilkan
  const opts = useMemo(() => {
    const o = {};
    for (const [k, list] of Object.entries(OPTIONS)) {
      o[k] = values[k] && !list.includes(values[k]) ? [values[k], ...list] : list;
    }
    return o;
  }, [values]);

  const select = (k, label, required, placeholder) => (
    <div className="field">
      <Label htmlFor={`${idPrefix}-${k}`} required={required}>
        {label}
      </Label>
      <select {...fieldProps(k)} value={values[k]} onChange={set(k)} required={required}>
        <option value="">{placeholder}</option>
        {opts[k].map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <FieldError id={`${idPrefix}-${k}-err`} message={errors[k]} />
    </div>
  );

  const money = (k, label) => (
    <div className="field">
      <Label htmlFor={`${idPrefix}-${k}`}>{label}</Label>
      <div className="input-affix">
        <span aria-hidden="true">Rp</span>
        <input {...fieldProps(k)} inputMode="numeric" placeholder="0" value={formatThousands(values[k])} onChange={setDigits(k)} />
      </div>
      <FieldError id={`${idPrefix}-${k}-err`} message={errors[k]} />
    </div>
  );

  return (
    <section className="card form-card" aria-label="Informasi lowongan">
      <div className="form-card__head">
        <h2>Informasi Lowongan</h2>
        <p>
          Kolom bertanda <span className="req">*)</span> wajib diisi
        </p>
      </div>
      <div className="form-grid">
        <div className="field">
          <Label htmlFor={`${idPrefix}-nama_lowongan`} required>
            Nama Lowongan
          </Label>
          <input {...fieldProps('nama_lowongan')} placeholder="Contoh: Backend Developer" value={values.nama_lowongan} onChange={set('nama_lowongan')} maxLength={150} />
          <FieldError id={`${idPrefix}-nama_lowongan-err`} message={errors.nama_lowongan} />
        </div>
        <div className="field">
          <Label htmlFor={`${idPrefix}-jumlah_lowongan`}>Jumlah Lowongan</Label>
          <input {...fieldProps('jumlah_lowongan')} inputMode="numeric" placeholder="Contoh: 2" value={values.jumlah_lowongan} onChange={setDigits('jumlah_lowongan')} />
          <FieldError id={`${idPrefix}-jumlah_lowongan-err`} message={errors.jumlah_lowongan} />
        </div>
        {money('gaji_minimum', 'Minimum Gaji')}
        {select('industri_lowongan', 'Industri Lowongan', false, 'Pilih industri')}
        <div className="field">
          <Label htmlFor={`${idPrefix}-batas_waktu`} required>
            Batas Waktu
          </Label>
          <input {...fieldProps('batas_waktu')} type="date" min={todayIso()} value={values.batas_waktu} onChange={set('batas_waktu')} />
          <FieldError id={`${idPrefix}-batas_waktu-err`} message={errors.batas_waktu} />
        </div>
        {money('gaji_maksimum', 'Maksimum Gaji')}
        {select('jenis_pekerjaan', 'Jenis Pekerjaan', true, 'Pilih jenis pekerjaan')}
        {select('sistem_kerja', 'Sistem Kerja', true, 'Pilih sistem kerja')}
        {select('lokasi', 'Lokasi', false, 'Pilih lokasi')}
      </div>
      <div className="form-card__desc field">
        <Label htmlFor={`${idPrefix}-deskripsi_lowongan`} required>
          Deskripsi Lowongan
        </Label>
        <textarea
          {...fieldProps('deskripsi_lowongan')}
          className={`input textarea${errors.deskripsi_lowongan ? ' input--error' : ''}`}
          placeholder="Tuliskan tanggung jawab, kualifikasi, dan benefit untuk kandidat"
          value={values.deskripsi_lowongan}
          onChange={set('deskripsi_lowongan')}
          rows={6}
        />
        <FieldError id={`${idPrefix}-deskripsi_lowongan-err`} message={errors.deskripsi_lowongan} />
        <span className="field__hint">Jelaskan tanggung jawab, kualifikasi, dan benefit kandidat.</span>
      </div>
      {footer && <div className="card__footer">{footer}</div>}
    </section>
  );
}

// Simpan apakah form sudah diubah (untuk konfirmasi Batal)
export function useDirty(values, initial) {
  const [base, setBase] = useState(() => JSON.stringify(initial));
  useEffect(() => setBase(JSON.stringify(initial)), [initial]);
  return JSON.stringify(values) !== base;
}
