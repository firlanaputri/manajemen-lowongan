// Menampilkan user aktif (diambil dari database) dan tautan pindah portal Merchant / Super Admin
import { Link } from 'react-router';

export const initialsOf = (u) =>
  (u.nama_perusahaan ?? u.nama)
    .replace(/^(PT|CV)\s+/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

export const roleLabel = (u) => (u.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Merchant');

export default function UserSwitcher({ user }) {
  const isAdmin = user.role === 'SUPER_ADMIN';
  return (
    <div className="switcher">
      <div className="switcher__btn">
        <span className="avatar" aria-hidden="true">
          {initialsOf(user)}
        </span>
        <span className="switcher__who">
          <span className="switcher__name">Halo, {user.nama_perusahaan ?? user.nama}</span>
          <span className="switcher__role">
            {roleLabel(user)}
            {user.nama !== roleLabel(user) && ` · ${user.nama}`}
            {' · '}
            <Link className="switcher__link" to={isAdmin ? '/merchant' : '/admin'}>
              {isAdmin ? 'Buka Portal Merchant' : 'Buka Panel Admin'}
            </Link>
          </span>
        </span>
      </div>
    </div>
  );
}
