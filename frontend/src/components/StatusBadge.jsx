import { BADGES } from '../lib/format.js';
import { CheckIcon } from './Icons.jsx';

export default function StatusBadge({ status }) {
  const b = BADGES[status] ?? { label: status, tone: 'pending' };
  return (
    <span className={`badge badge--${b.tone}`}>
      {b.tone === 'aktif' && <CheckIcon size={14} strokeWidth={3} />}
      {b.label}
    </span>
  );
}
