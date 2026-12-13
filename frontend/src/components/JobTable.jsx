import { Link } from 'react-router';
import { formatDate, isPastDeadline, jobMeta } from '../lib/format.js';
import StatusBadge from './StatusBadge.jsx';
import { EyeIcon, PencilIcon, TrashIcon } from './Icons.jsx';

function Deadline({ value, showLate }) {
  const late = showLate && isPastDeadline(value);
  return (
    <span className="cell-stack">
      <span className={`cell-date${late ? ' is-late' : ''}`}>{formatDate(value)}</span>
      {late && <span className="cell-late">Lewat batas waktu</span>}
    </span>
  );
}

function Name({ l }) {
  return (
    <span className="cell-stack cell-name">
      <span className="cell-title">{l.nama_lowongan}</span>
      <span className="cell-meta">{jobMeta(l) || '-'}</span>
    </span>
  );
}

function Empty({ children }) {
  return <div className="table-empty">{children}</div>;
}

// Tabel lowongan: "Lowongan Saya" (Merchant) dan "Manajemen Lowongan" (Super Admin, dengan kolom Perusahaan)
export function LowonganTable({ rows, onDelete, paths, showCompany = false }) {
  return (
    <section className="table-card" aria-label="Daftar lowongan">
      <div className="table-scroll">
        <div className={`table ${showCompany ? 'table--lowongan-admin' : 'table--merchant'}`} role="table">
          <div className="table__head" role="row">
            <span role="columnheader">Id</span>
            <span role="columnheader">Nama Lowongan</span>
            {showCompany && <span role="columnheader">Perusahaan</span>}
            <span role="columnheader">Batas Waktu</span>
            <span role="columnheader">Status Lowongan</span>
            <span role="columnheader" className="ta-right">
              Aksi
            </span>
          </div>
          {rows.map((l) => (
            <div className="table__row" role="row" key={l.id}>
              <span className="cell-id" role="cell">
                #{l.id}
              </span>
              <span role="cell">
                <Name l={l} />
              </span>
              {showCompany && (
                <span className="cell-company" role="cell">
                  {l.nama_perusahaan}
                </span>
              )}
              <span role="cell">
                <Deadline value={l.batas_waktu} showLate={l.status !== 'DITOLAK'} />
              </span>
              <span role="cell">
                <StatusBadge status={l.status} />
              </span>
              <span className="cell-actions" role="cell">
                <Link to={paths.detail(l.id)} className="icon-btn icon-btn--view" aria-label={`Lihat detail ${l.nama_lowongan}`} title="Lihat detail">
                  <EyeIcon />
                </Link>
                <Link to={paths.edit(l.id)} className="icon-btn" aria-label={`Edit ${l.nama_lowongan}`} title="Edit">
                  <PencilIcon />
                </Link>
                <button type="button" className="icon-btn icon-btn--danger" aria-label={`Hapus ${l.nama_lowongan}`} title="Hapus" onClick={() => onDelete(l)}>
                  <TrashIcon />
                </button>
              </span>
            </div>
          ))}
        </div>
      </div>
      {rows.length === 0 && <Empty>Belum ada lowongan pada daftar ini.</Empty>}
      <div className="table__foot">
        <span>Menampilkan {rows.length} lowongan</span>
      </div>
    </section>
  );
}

// Tabel "Approval Lowongan" (Super Admin). Baris = ApprovalLowongan beserta lowongannya.
export function AdminApprovalTable({ rows }) {
  return (
    <section className="table-card" aria-label="Daftar approval lowongan">
      <div className="table-scroll">
        <div className="table table--admin" role="table">
          <div className="table__head" role="row">
            <span role="columnheader">Id</span>
            <span role="columnheader">Nama Lowongan</span>
            <span role="columnheader">Diajukan Oleh</span>
            <span role="columnheader">Batas Waktu</span>
            <span role="columnheader">Status</span>
            <span role="columnheader" className="ta-right">
              Aksi
            </span>
          </div>
          {rows.map((a) => (
            <div className="table__row" role="row" key={a.id}>
              <span className="cell-id" role="cell">
                #{a.lowongan.id}
              </span>
              <span role="cell">
                <Name l={a.lowongan} />
              </span>
              <span className="cell-company" role="cell">
                {a.lowongan.nama_perusahaan}
              </span>
              <span role="cell">
                <Deadline value={a.lowongan.batas_waktu} showLate={a.status === 'NEED_APPROVAL' || a.status === 'KADALUARSA'} />
              </span>
              <span role="cell">
                <StatusBadge status={a.status} />
              </span>
              <span className="cell-actions" role="cell">
                <Link to={`/admin/approval/${a.id}`} className="btn btn--outline btn--sm">
                  <EyeIcon size={18} />
                  Lihat Detail
                </Link>
              </span>
            </div>
          ))}
        </div>
      </div>
      {rows.length === 0 && <Empty>Tidak ada pengajuan pada daftar ini.</Empty>}
      <div className="table__foot">
        <span>Menampilkan {rows.length} pengajuan</span>
      </div>
    </section>
  );
}
