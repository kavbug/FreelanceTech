import { resolveFileUrl } from '../api/client';

export default function Avatar({ src, name = 'User', size = 'md', tone = 'lavender' }) {
  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-lg',
    xl: 'w-20 h-20 text-2xl',
  };

  const tones = {
    lavender: 'bg-[#E9E5FF] text-[#3F318C]',
    sky: 'bg-[#CFE8FF] text-[#1D4E7A]',
    mint: 'bg-[#D9F5E5] text-[#175B3A]',
  };

  const initials = String(name || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const resolvedSrc = resolveFileUrl(src);

  if (resolvedSrc) {
    return (
      <img
        src={resolvedSrc}
        alt={name}
        className={`${sizes[size] || sizes.md} rounded-full object-cover border border-[#E3E5E8] shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${sizes[size] || sizes.md} ${tones[tone] || tones.lavender} rounded-full flex items-center justify-center font-semibold border border-[#E3E5E8] shrink-0`}
    >
      {initials || 'U'}
    </div>
  );
}
