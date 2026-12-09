// Pilih user dummy (pengganti modul login yang di luar scope)
import { Navigate, useNavigate } from 'react-router';
import { homePathFor, useSession } from '../lib/session.jsx';
import { BriefcaseIcon, BuildingIcon, CheckCircleIcon } from '../components/Icons.jsx';
import { initialsOf, roleLabel } from '../components/UserSwitcher.jsx';
import Alert from '../components/Alert.jsx';

export default function LoginPage() {
  const { users, user, loading, error, login, reload } = useSession();
  const navigate = useNavigate();

  if (user) return <Navigate to={homePathFor(user)} replace />;

  return (
    <div className="login">
      <div className="login__card card">
        <div className="brand brand--dark">
          <span className="brand__logo">
            <BriefcaseIcon />
          </span>
          <span className="brand__text">
            <span className="brand__name">Job Vacancy</span>
            <span className="brand__sub">Modul Manajemen Lowongan</span>
          </span>
        </div>
        <div>
          <h1>Masuk sebagai</h1>
          <p className="muted">
            Login di luar scope modul ini, jadi pilih salah satu user dummy. Anda bisa berganti user kapan saja lewat
            menu di pojok kanan atas.
          </p>
        </div>

        {loading && <p className="muted">Memuat daftar user…</p>}
        {error && (
          <Alert tone="error" title="Tidak bisa memuat user">
            {error}{' '}
            <button type="button" className="link-btn" onClick={reload}>
              Coba lagi
            </button>
          </Alert>
        )}
        {!loading && !error && users.length === 0 && (
          <Alert tone="warning" title="Belum ada user">
            Jalankan <code>npm run db:seed</code> di folder backend lalu muat ulang halaman ini.
          </Alert>
        )}

        <ul className="user-list">
          {users.map((u) => (
            <li key={u.id}>
              <button
                type="button"
                className="user-card"
                onClick={() => {
                  login(u.id);
                  navigate(homePathFor(u));
                }}
              >
                <span className={`avatar ${u.role === 'SUPER_ADMIN' ? 'avatar--admin' : ''}`} aria-hidden="true">
                  {initialsOf(u)}
                </span>
                <span className="user-card__text">
                  <strong>{u.nama_perusahaan ?? u.nama}</strong>
                  <span>
                    {u.nama} · {u.email}
                  </span>
                </span>
                <span className={`role-chip ${u.role === 'SUPER_ADMIN' ? 'role-chip--admin' : ''}`}>
                  {u.role === 'SUPER_ADMIN' ? <CheckCircleIcon size={14} /> : <BuildingIcon size={14} />}
                  {roleLabel(u)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
