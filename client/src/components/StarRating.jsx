import { Star } from 'lucide-react';

export default function StarRating({ value = 0, onChange, size = 16, showValue = false }) {
  const interactive = typeof onChange === 'function';
  const rounded = Math.round(value * 10) / 10;

  return (
    <div className="inline-flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(value);
        return (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onChange(star)}
            className={`${interactive ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'} focus:outline-none`}
            aria-label={`${star} star${star > 1 ? 's' : ''}`}
          >
            <Star
              size={size}
              className={
                filled ? 'fill-[#F59E0B] text-[#F59E0B]' : 'fill-transparent text-[#D1D5DB]'
              }
            />
          </button>
        );
      })}
      {showValue && (
        <span className="ml-1 text-sm font-semibold text-[#292D32]">{rounded.toFixed(1)}</span>
      )}
    </div>
  );
}
