import { Link } from 'react-router';
import { homePathFor, useSession } from '../lib/session.jsx';

export default function NotFoundPage() {
  const { user } = useSession();
  return (
    <div className="screen-center">
      <div className="card empty-card">
        <h1>Halaman tidak ditemukan</h1>
        <p>Alamat yang Anda buka tidak tersedia.</p>
        <Link className="btn btn--primary" to={user ? homePathFor(user) : '/'}>
          Kembali ke beranda
        </Link>
      </div>
    </div>
  );
}
