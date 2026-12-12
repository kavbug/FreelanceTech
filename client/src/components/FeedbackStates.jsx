import { Loader2 } from 'lucide-react';

export function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-[#747B85]">
      <Loader2 className="animate-spin text-[#5243C2]" size={28} />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="card-surface p-10 text-center flex flex-col items-center justify-center">
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-[#E9E5FF] text-[#292D32] flex items-center justify-center mb-3">
          <Icon size={22} />
        </div>
      )}
      <h3 className="text-base font-semibold text-[#292D32]">{title}</h3>
      {description && <p className="text-sm text-[#747B85] mt-1 max-w-md">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
