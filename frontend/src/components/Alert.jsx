import { AlertIcon, CheckCircleIcon, ClockIcon, XCircleIcon } from './Icons.jsx';

const ICONS = { success: CheckCircleIcon, error: XCircleIcon, warning: ClockIcon, info: AlertIcon };

// Banner status (berhasil, gagal, peringatan) di atas konten halaman
export default function Alert({ tone = 'info', title, children, onClose }) {
  const Icon = ICONS[tone] ?? AlertIcon;
  return (
    <div className={`alert alert--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <span className="alert__icon">
        <Icon size={20} />
      </span>
      <div className="alert__body">
        {title && <strong>{title}</strong>}
        {children && <div>{children}</div>}
      </div>
      {onClose && (
        <button type="button" className="icon-btn icon-btn--plain" aria-label="Tutup pesan" onClick={onClose}>
          ×
        </button>
      )}
    </div>
  );
}
