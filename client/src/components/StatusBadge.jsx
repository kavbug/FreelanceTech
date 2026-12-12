import { STATUS_STYLES, formatLabel } from '../utils/constants';

export default function StatusBadge({ status, className = '' }) {
  const style = STATUS_STYLES[status] || 'bg-[#F3F4F6] text-[#4B5563] border-[#E3E5E8]';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style} ${className}`}
    >
      {formatLabel(status)}
    </span>
  );
}
