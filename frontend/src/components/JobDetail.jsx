import { formatDate, formatRupiah, isPastDeadline } from '../lib/format.js';
import { AlertIcon } from './Icons.jsx';

function Item({ label, value, late }) {
  return (
    <div className="dl-item">
      <dt>{label}</dt>
      <dd className={late ? 'is-late' : undefined}>{value ?? '-'}</dd>
      {late && (
        <dd className="dl-late">
          <AlertIcon size={16} />
          Sudah lewat batas waktu
        </dd>
      )}
    </div>
  );
}

// Kartu detail lowongan. footer = tombol aksi sesuai peran.
export default function JobDetail({ lowongan: l, footer, flagLate = true }) {
  return (
    <section className="card detail" aria-label="Detail lowongan">
      <div className="detail__section">
        <h2>Info Lowongan</h2>
        <dl className="dl-grid">
          <Item label="Nama Lowongan" value={l.nama_lowongan} />
          <Item label="Industri Lowongan" value={l.industri_lowongan || '-'} />
          <Item label="Jenis Pekerjaan" value={l.jenis_pekerjaan} />
          <Item label="Sistem Kerja" value={l.sistem_kerja} />
          <Item label="Jumlah Lowongan" value={l.jumlah_lowongan ? `${l.jumlah_lowongan} orang` : '-'} />
          <Item label="Lokasi" value={l.lokasi || '-'} />
          <Item label="Batas Waktu" value={formatDate(l.batas_waktu)} late={flagLate && isPastDeadline(l.batas_waktu)} />
        </dl>
      </div>
      <div className="detail__section">
        <h2>Gaji</h2>
        <dl className="dl-grid">
          <Item label="Minimum Gaji" value={formatRupiah(l.gaji_minimum)} />
          <Item label="Maksimum Gaji" value={formatRupiah(l.gaji_maksimum)} />
        </dl>
      </div>
      <div className="detail__section">
        <h2>Deskripsi</h2>
        <p className="detail__desc">{l.deskripsi_lowongan}</p>
      </div>
      <div className="detail__section">
        <h2>Perusahaan</h2>
        <dl className="dl-grid">
          <Item label="Nama Perusahaan" value={l.nama_perusahaan} />
          <Item label="Diajukan pada" value={formatDate(l.created_at)} />
        </dl>
      </div>
      {footer && <div className="card__footer">{footer}</div>}
    </section>
  );
}
