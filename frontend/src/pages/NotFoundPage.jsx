import { Link } from 'react-router';

export default function NotFoundPage() {
  return (
    <div className="screen-center">
      <div className="card empty-card">
        <h1>Halaman tidak ditemukan</h1>
        <p>Alamat yang Anda buka tidak tersedia.</p>
        <Link className="btn btn--primary" to="/">
          Kembali ke beranda
        </Link>
      </div>
    </div>
  );
}
