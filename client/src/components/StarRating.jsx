import { Star } from 'lucide-react';
import { motion } from 'framer-motion';

export default function StarRating({ value = 0, onChange, size = 16, showValue = false }) {
  const interactive = typeof onChange === 'function';
  const rounded = Math.round(value * 10) / 10;

  return (
    <div className="inline-flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(value);
        return (
          <motion.button
            key={star}
            type="button"
            disabled={!interactive}
            whileHover={interactive ? { scale: 1.25, rotate: 8 } : undefined}
            whileTap={interactive ? { scale: 0.88 } : undefined}
            onClick={() => interactive && onChange(star)}
            className={`${interactive ? 'cursor-pointer' : 'cursor-default'} focus:outline-none`}
            aria-label={`${star} star${star > 1 ? 's' : ''}`}
          >
            <Star
              size={size}
              className={
                filled
                  ? 'fill-[#F59E0B] text-[#F59E0B] drop-shadow-[0_0_6px_rgba(245,158,11,0.35)]'
                  : 'fill-transparent text-[#94A3B8]/55'
              }
            />
          </motion.button>
        );
      })}
      {showValue && (
        <span className="ml-1 text-sm font-semibold font-mono-num text-[var(--text-main)]">
          {rounded.toFixed(1)}
        </span>
      )}
    </div>
  );
}
