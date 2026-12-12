import { motion } from 'framer-motion';
import { EASE_OUT_EXPO } from './MotionPrimitives';

export function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center py-16 gap-4 text-[var(--text-muted)]"
    >
      <div className="relative w-12 h-12 flex items-center justify-center">
        <motion.span
          animate={{ rotate: 360 }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 rounded-2xl border-2 border-transparent border-t-[#6344F5] border-r-[#0EA5E9]"
        />
        <motion.span
          animate={{ rotate: -360 }}
          transition={{ duration: 2.1, repeat: Infinity, ease: 'linear' }}
          className="w-7 h-7 rounded-xl border-2 border-transparent border-b-[#FF5C39] border-l-[#6344F5]"
        />
      </div>
      <p className="text-sm font-medium">{label}</p>
    </motion.div>
  );
}

export function CardSkeleton({ count = 3, grid = false }) {
  return (
    <div className={grid ? 'grid md:grid-cols-2 xl:grid-cols-3 gap-5' : 'grid gap-4'}>
      {Array.from({ length: count }).map((_, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.05, duration: 0.35, ease: EASE_OUT_EXPO }}
          className="card-surface p-6 space-y-4"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2.5 flex-1">
              <div className="h-3.5 w-32 rounded-full skeleton-shimmer" />
              <div className="h-5 w-3/4 rounded-lg skeleton-shimmer" />
            </div>
            <div className="h-8 w-24 rounded-xl skeleton-shimmer shrink-0" />
          </div>
          <div className="space-y-2">
            <div className="h-3.5 w-full rounded-full skeleton-shimmer" />
            <div className="h-3.5 w-5/6 rounded-full skeleton-shimmer" />
          </div>
          <div className="flex gap-2 pt-1">
            <div className="h-6 w-16 rounded-lg skeleton-shimmer" />
            <div className="h-6 w-20 rounded-lg skeleton-shimmer" />
            <div className="h-6 w-14 rounded-lg skeleton-shimmer" />
          </div>
        </motion.div>
      ))}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
      className="card-surface p-12 text-center flex flex-col items-center justify-center"
    >
      {Icon && (
        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#6344F5]/15 via-[#FF5C39]/10 to-[#0EA5E9]/15 border border-[var(--border-strong)] text-[#6344F5] flex items-center justify-center mb-4 shadow-sm"
        >
          <Icon size={24} />
        </motion.div>
      )}
      <h3 className="font-heading text-lg font-semibold text-[var(--text-main)]">{title}</h3>
      {description && <p className="text-sm text-[var(--text-muted)] mt-1.5 max-w-md">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </motion.div>
  );
}
