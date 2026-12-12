import { STATUS_STYLES, formatLabel } from '../utils/constants';

const LIVE_STATUSES = new Set(['open', 'in_progress', 'submitted_for_review', 'shortlisted']);

export default function StatusBadge({ status, className = '' }) {
  const style = STATUS_STYLES[status] || 'bg-[#F3F4F6] text-[#4B5563] border-[#E3E5E8]';
  const isLive = LIVE_STATUSES.has(status);
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style} ${className}`}
    >
      {isLive && (
        <span className="relative flex h-1.5 w-1.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-75" />
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-current" />
        </span>
      )}
      {formatLabel(status)}
    </span>
  );
}
