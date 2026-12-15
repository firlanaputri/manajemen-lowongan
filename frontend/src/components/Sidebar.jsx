// Sidebar navigasi. Merchant: Lowongan Saya. Super Admin: Manajemen Lowongan dan Approval Lowongan.
// Desktop: hanya ikon, melebar menampilkan nama menu saat kursor diarahkan (atau saat fokus keyboard);
// konten di sebelahnya ikut menyempit sehingga tidak ada yang tertutup.
// Di layar kecil sidebar menjadi laci (drawer) yang dibuka lewat tombol menu di header.
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { BriefcaseIcon, ClipboardCheckIcon, XIcon } from './Icons.jsx';

const MENU = {
  MERCHANT: [
    {
      to: '/merchant',
      label: 'Lowongan Saya',
      Icon: BriefcaseIcon,
      match: (p) => p === '/merchant' || p.startsWith('/merchant/'),
    },
  ],
  SUPER_ADMIN: [
    {
      to: '/admin/lowongan',
      label: 'Manajemen Lowongan',
      Icon: BriefcaseIcon,
      match: (p) => p.startsWith('/admin/lowongan'),
    },
    {
      to: '/admin',
      label: 'Approval Lowongan',
      Icon: ClipboardCheckIcon,
      match: (p) => p === '/admin' || p === '/admin/' || p.startsWith('/admin/approval'),
    },
  ],
};

export default function Sidebar({ role, open, onClose }) {
  const { pathname } = useLocation();

  // Tutup laci setelah pindah halaman
  useEffect(() => {
    onClose();
  }, [pathname, onClose]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <>
      {open && <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />}
      <aside id="sidebar" className={`sidebar${open ? ' is-open' : ''}`} aria-label="Menu utama">
        <div className="sidebar__panel">
          <div className="sidebar__top">
            <span className="sidebar__label">Menu</span>
            <button type="button" className="sidebar__close" onClick={onClose} aria-label="Tutup menu">
              <XIcon size={20} />
            </button>
          </div>
          <nav>
            <ul className="sidebar__list">
              {MENU[role].map(({ to, label, Icon, match }) => {
                const active = match(pathname);
                return (
                  <li key={to}>
                    <Link
                      to={to}
                      className={`sidebar__link${active ? ' active' : ''}`}
                      aria-current={active ? 'page' : undefined}
                    >
                      <Icon size={20} />
                      <span className="sidebar__text">{label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </aside>
    </>
  );
}
