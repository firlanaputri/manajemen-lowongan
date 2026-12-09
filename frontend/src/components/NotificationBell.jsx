// Lonceng notifikasi Merchant. Backend menyimpan log notifikasi per email
// (GET /portal/merchant/notifikasi). Status "sudah dibaca" disimpan di browser.
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../lib/api.js';
import { formatDateTime } from '../lib/format.js';
import { BellIcon, CheckCircleIcon, ClockIcon, XCircleIcon } from './Icons.jsx';

const POLL_MS = 15000;
const seenKey = (userId) => `ml.notifSeen.${userId}`;

function toneOf(n) {
  if (/ditolak/i.test(n.judul)) return { tone: 'ditolak', Icon: XCircleIcon };
  if (/kadaluarsa/i.test(n.judul)) return { tone: 'kadaluarsa', Icon: ClockIcon };
  return { tone: 'aktif', Icon: CheckCircleIcon };
}

export default function NotificationBell({ user }) {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(null);
  const [seenAt, setSeenAt] = useState(() => Number(localStorage.getItem(seenKey(user.id))) || 0);
  const wrapRef = useRef(null);

  const load = useCallback(async () => {
    try {
      setItems(await api.merchant.notifikasi());
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    setSeenAt(Number(localStorage.getItem(seenKey(user.id))) || 0);
    load();
    const t = setInterval(load, POLL_MS);
    return () => clearInterval(t);
  }, [user.id, load]);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => !wrapRef.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const isUnread = (n) => new Date(n.created_at).getTime() > seenAt;
  const unread = items.filter(isUnread).length;

  const markAllRead = () => {
    const now = Date.now();
    localStorage.setItem(seenKey(user.id), String(now));
    setSeenAt(now);
  };

  return (
    <div className="notif" ref={wrapRef}>
      <button
        type="button"
        className="header__icon-btn"
        aria-label={unread ? `Notifikasi, ${unread} belum dibaca` : 'Notifikasi'}
        aria-expanded={open}
        onClick={() => {
          setOpen((o) => !o);
          if (!open) load();
        }}
      >
        <BellIcon />
        {unread > 0 && <span className="notif__count">{unread > 9 ? '9+' : unread}</span>}
      </button>

      {open && (
        <section className="notif__panel" aria-label="Notifikasi">
          <div className="notif__head">
            <h2>Notifikasi</h2>
            <button type="button" className="link-btn" onClick={markAllRead} disabled={!unread}>
              Tandai semua dibaca
            </button>
          </div>
          {error && <p className="notif__empty">{error}</p>}
          {!error && items.length === 0 && <p className="notif__empty">Belum ada notifikasi.</p>}
          <ul className="notif__list">
            {items.map((n) => {
              const { tone, Icon } = toneOf(n);
              return (
                <li key={n.id} className={isUnread(n) ? 'is-unread' : undefined}>
                  <span className={`notif__icon tone--${tone}`}>
                    <Icon size={18} />
                  </span>
                  <div className="notif__text">
                    <strong>{n.judul}</strong>
                    <span>{n.isi}</span>
                    <time dateTime={n.created_at}>{formatDateTime(n.created_at)}</time>
                  </div>
                  {isUnread(n) && <span className="notif__dot" aria-label="Belum dibaca" />}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
