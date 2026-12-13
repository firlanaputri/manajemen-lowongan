import { Link } from 'react-router';
import { BriefcaseIcon, MenuIcon } from './Icons.jsx';
import MerchantPicker from './MerchantPicker.jsx';
import NotificationBell from './NotificationBell.jsx';
import UserSwitcher from './UserSwitcher.jsx';

// Header atas. Menu navigasi ada di Sidebar; tombol menu hanya tampil di layar kecil.
export default function Header({ user, menuOpen, onMenuToggle }) {
  const isAdmin = user.role === 'SUPER_ADMIN';

  return (
    <header className="header">
      <div className="header__inner">
        <button
          type="button"
          className="header__icon-btn header__menu-btn"
          onClick={onMenuToggle}
          aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={menuOpen}
          aria-controls="sidebar"
        >
          <MenuIcon />
        </button>
        <Link to={isAdmin ? '/admin' : '/merchant'} className="brand">
          <span className="brand__logo">
            <BriefcaseIcon />
          </span>
          <span className="brand__text">
            <span className="brand__name">Job Vacancy</span>
            <span className="brand__sub">{isAdmin ? 'Panel Admin' : 'Portal Merchant'}</span>
          </span>
        </Link>
        <div className="header__right">
          {!isAdmin && <MerchantPicker user={user} />}
          {!isAdmin && <NotificationBell key={user.id} user={user} />}
          <UserSwitcher user={user} />
        </div>
      </div>
    </header>
  );
}
