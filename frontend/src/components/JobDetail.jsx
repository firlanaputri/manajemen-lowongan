import { formatDate, formatRupiah, isPastDeadline } from '../lib/format.js';
import { AlertIcon } from './Icons.jsx';
import StatusBadge from './StatusBadge.jsx';
import Deskripsi from './Deskripsi.jsx';

function Item({ label, value, late, wide }) {
  return (
    <div className={`dl-item${wide ? ' dl-item--wide' : ''}`}>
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
// status (opsional, dipakai Super Admin) = status approval; bila diisi, "Diajukan oleh" dan
// "Status" ditampilkan tepat setelah Nama Lowongan, sesuai desain.
export default function JobDetail({ lowongan: l, footer, flagLate = true, status }) {
  const p = l.merchant ?? {}; // data perusahaan Merchant dari backend
  return (
    <section className="card detail" aria-label="Detail lowongan">
      <div className="detail__section">
        <h2>Detail Lowongan</h2>
        <dl className="dl-grid">
          <Item label="Nama Lowongan" value={l.nama_lowongan} />
          {status && (
            <>
              <Item label="Diajukan oleh" value={l.nama_perusahaan} />
              <Item label="Status" value={<StatusBadge status={status} />} />
            </>
          )}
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
        <Deskripsi text={l.deskripsi_lowongan} />
      </div>
      <div className="detail__section">
        <h2>Detail Perusahaan</h2>
        <dl className="dl-grid">
          <Item label="Nama Perusahaan" value={l.nama_perusahaan} />
          <Item label="Jenis Industri" value={p.industri_perusahaan || '-'} />
          <Item label="Company Email" value={p.email_perusahaan || '-'} />
          <Item label="Company Telp" value={p.telp_perusahaan || '-'} />
          <Item label="Company Address" value={p.alamat_perusahaan || '-'} wide />
        </dl>
      </div>
      {footer && <div className="card__footer">{footer}</div>}
    </section>
  );
}
