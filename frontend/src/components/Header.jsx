import { Link, NavLink } from 'react-router';
import { useSession } from '../lib/session.jsx';
import { BriefcaseIcon } from './Icons.jsx';
import NotificationBell from './NotificationBell.jsx';
import UserSwitcher from './UserSwitcher.jsx';

export default function Header() {
  const { user } = useSession();
  const isAdmin = user.role === 'SUPER_ADMIN';
  const nav = isAdmin
    ? [{ to: '/admin', label: 'Approval Lowongan' }]
    : [{ to: '/merchant', label: 'Lowongan Saya' }];

  return (
    <header className="header">
      <div className="container header__inner">
        <Link to={isAdmin ? '/admin' : '/merchant'} className="brand">
          <span className="brand__logo">
            <BriefcaseIcon />
          </span>
          <span className="brand__text">
            <span className="brand__name">Job Vacancy</span>
            <span className="brand__sub">{isAdmin ? 'Panel Admin' : 'Portal Merchant'}</span>
          </span>
        </Link>
        <nav aria-label="Menu utama" className="header__nav">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} className="header__link">
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="header__right">
          {!isAdmin && <NotificationBell key={user.id} user={user} />}
          <UserSwitcher />
        </div>
      </div>
    </header>
  );
}
