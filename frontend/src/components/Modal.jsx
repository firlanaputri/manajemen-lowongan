import { useEffect, useId, useRef } from 'react';

// Dialog konfirmasi. tone: primary | danger | warning
export default function Modal({ open, tone = 'primary', icon, title, children, onClose, actions }) {
  const titleId = useId();
  const ref = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Fokus ke dialog hanya sekali saat dibuka. onClose disimpan di ref supaya
  // efek ini tidak jalan ulang tiap render (mis. tiap ketikan di textarea),
  // yang tadinya merebut fokus dari input di dalam modal.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onCloseRef.current?.();
    document.addEventListener('keydown', onKey);
    ref.current?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open) return null;
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} ref={ref}>
        {icon && <span className={`modal__icon modal__icon--${tone}`}>{icon}</span>}
        <h2 id={titleId} className="modal__title">
          {title}
        </h2>
        <div className="modal__content">{children}</div>
        <div className="modal__actions">{actions}</div>
      </div>
    </div>
  );
}

// Ringkasan kecil di dalam modal (label: nilai)
export function ModalSummary({ items }) {
  return (
    <dl className="modal-summary">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
