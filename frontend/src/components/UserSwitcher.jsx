// Pengganti login: pilih user dummy (Merchant / Super Admin)
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { homePathFor, useSession } from '../lib/session.jsx';
import { ChevronDownIcon, LogoutIcon } from './Icons.jsx';

export const initialsOf = (u) =>
  (u.nama_perusahaan ?? u.nama)
    .replace(/^(PT|CV)\s+/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

export const roleLabel = (u) => (u.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Merchant');

export default function UserSwitcher() {
  const { user, users, login, logout } = useSession();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const pick = (u) => {
    setOpen(false);
    login(u.id);
    navigate(homePathFor(u));
  };

  return (
    <div className="switcher" ref={ref}>
      <button
        type="button"
        className="switcher__btn"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="avatar" aria-hidden="true">
          {initialsOf(user)}
        </span>
        <span className="switcher__who">
          <span className="switcher__name">Halo, {user.nama_perusahaan ?? user.nama}</span>
          <span className="switcher__role">
            {roleLabel(user)}
            {user.nama !== roleLabel(user) && ` · ${user.nama}`}
          </span>
        </span>
        <ChevronDownIcon size={18} />
      </button>
      {open && (
        <div className="switcher__menu" role="menu">
          <p className="switcher__caption">Ganti user (demo)</p>
          {users.map((u) => (
            <button
              key={u.id}
              type="button"
              role="menuitemradio"
              aria-checked={u.id === user.id}
              className="switcher__item"
              onClick={() => pick(u)}
            >
              <span className="avatar avatar--sm" aria-hidden="true">
                {initialsOf(u)}
              </span>
              <span className="switcher__who">
                <span className="switcher__name">{u.nama_perusahaan ?? u.nama}</span>
                <span className="switcher__role">
                  #{u.id} · {roleLabel(u)} · {u.email}
                </span>
              </span>
            </button>
          ))}
          <button
            type="button"
            role="menuitem"
            className="switcher__item switcher__logout"
            onClick={() => {
              setOpen(false);
              logout();
              navigate('/');
            }}
          >
            <LogoutIcon size={18} /> Keluar
          </button>
        </div>
      )}
    </div>
  );
}
