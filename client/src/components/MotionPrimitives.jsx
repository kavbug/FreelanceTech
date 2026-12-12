import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  animate,
} from 'framer-motion';

export const SPRING_SNAPPY = { type: 'spring', stiffness: 420, damping: 32, mass: 0.8 };
export const SPRING_GENTLE = { type: 'spring', stiffness: 260, damping: 26, mass: 0.9 };
export const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];

/**
 * Top viewport scroll progress indicator with spring smoothing.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 240, damping: 32, restDelta: 0.001 });
  const reduced = useReducedMotion();

  if (reduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[3px] origin-left z-50 pointer-events-none bg-gradient-to-r from-[#6344F5] via-[#FF5C39] to-[#0EA5E9]"
    />
  );
}

/**
 * Ambient drifting aurora orbs that give depth without obstructing content.
 */
export function AuroraOrbs({ variant = 'hero' }) {
  const reduced = useReducedMotion();

  if (reduced) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <motion.div
        animate={{
          x: [0, 36, -18, 0],
          y: [0, -28, 16, 0],
          scale: [1, 1.08, 0.96, 1],
        }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute -top-24 -left-24 rounded-full blur-3xl ${
          variant === 'hero' ? 'w-[28rem] h-[28rem] opacity-40' : 'w-80 h-80 opacity-25'
        }`}
        style={{
          background: 'radial-gradient(circle, rgba(99,68,245,0.45) 0%, rgba(99,68,245,0) 70%)',
        }}
      />
      <motion.div
        animate={{
          x: [0, -40, 24, 0],
          y: [0, 30, -20, 0],
          scale: [1, 0.94, 1.09, 1],
        }}
        transition={{ duration: 19, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
        className={`absolute top-12 -right-24 rounded-full blur-3xl ${
          variant === 'hero' ? 'w-[26rem] h-[26rem] opacity-35' : 'w-72 h-72 opacity-20'
        }`}
        style={{
          background: 'radial-gradient(circle, rgba(14,165,233,0.42) 0%, rgba(14,165,233,0) 70%)',
        }}
      />
      <motion.div
        animate={{
          x: [0, 26, -32, 0],
          y: [0, 20, -24, 0],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
        className="absolute -bottom-24 left-1/3 w-[22rem] h-[22rem] rounded-full blur-3xl opacity-25"
        style={{
          background: 'radial-gradient(circle, rgba(255,92,57,0.38) 0%, rgba(255,92,57,0) 70%)',
        }}
      />
    </div>
  );
}

/**
 * Scroll-triggered or immediate entrance animation wrapper.
 */
export function Reveal({
  children,
  className = '',
  delay = 0,
  direction = 'up',
  once = true,
  immediate = false,
}) {
  const reduced = useReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;

  const offsets = {
    up: { y: 22, x: 0 },
    down: { y: -22, x: 0 },
    left: { x: 26, y: 0 },
    right: { x: -26, y: 0 },
    none: { x: 0, y: 0 },
  };
  const offset = offsets[direction] || offsets.up;

  if (immediate) {
    return (
      <motion.div
        initial={{ opacity: 0, ...offset }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.52, delay, ease: EASE_OUT_EXPO }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once, amount: 0.14 }}
      transition={{ duration: 0.55, delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Staggered container & item for grids, lists, KPI strips, and timelines.
 */
export function StaggerContainer({
  children,
  className = '',
  stagger = 0.06,
  delay = 0,
  immediate = false,
}) {
  const reduced = useReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;

  const variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: stagger,
        delayChildren: delay,
      },
    },
  };

  if (immediate) {
    return (
      <motion.div
        variants={variants}
        initial="hidden"
        animate="visible"
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = '' }) {
  const reduced = useReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 18, scale: 0.98 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.48, ease: EASE_OUT_EXPO },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Word-by-word kinetic headline animation.
 */
export function KineticWords({ text, className = '', delay = 0 }) {
  const reduced = useReducedMotion();
  if (reduced) return <span className={className}>{text}</span>;

  const words = text.split(' ');
  return (
    <span className={className}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom mr-[0.26em] last:mr-0">
          <motion.span
            className="inline-block"
            initial={{ y: '105%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{
              duration: 0.55,
              delay: delay + idx * 0.055,
              ease: EASE_OUT_EXPO,
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/**
 * Interactive card with mouse-tracking radial prism spotlight + gentle 3D tilt.
 */
export function SpotlightCard({
  children,
  className = '',
  tilt = true,
  glowColor = 'rgba(99, 68, 245, 0.16)',
  ...props
}) {
  const cardRef = useRef(null);
  const reduced = useReducedMotion();
  const [coords, setCoords] = useState({ x: 50, y: 50, active: false });

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [4.5, -4.5]), {
    stiffness: 280,
    damping: 28,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-4.5, 4.5]), {
    stiffness: 280,
    damping: 28,
  });

  const handleMouseMove = (e) => {
    if (reduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setCoords({ x: px * 100, y: py * 100, active: true });
    if (tilt) {
      mouseX.set(px - 0.5);
      mouseY.set(py - 0.5);
    }
  };

  const handleMouseLeave = () => {
    setCoords((prev) => ({ ...prev, active: false }));
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        reduced || !tilt
          ? undefined
          : {
              rotateX,
              rotateY,
              transformPerspective: 950,
            }
      }
      whileHover={reduced ? undefined : { y: -4 }}
      transition={SPRING_SNAPPY}
      className={`relative overflow-hidden card-surface ${className}`}
      {...props}
    >
      {/* Dynamic cursor prism spotlight */}
      {!reduced && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: coords.active ? 1 : 0,
            background: `radial-gradient(420px circle at ${coords.x}% ${coords.y}%, ${glowColor}, transparent 65%)`,
          }}
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}

/**
 * Subtle magnetic cursor attraction for primary CTA buttons & badges.
 */
export function Magnetic({ children, strength = 0.22, className = '' }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 320, damping: 22 });
  const sy = useSpring(y, { stiffness: 320, damping: 22 });

  const handleMove = (e) => {
    if (reduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={reduced ? undefined : { x: sx, y: sy }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Animated numeric counter triggered once when entering viewport.
 */
export function AnimatedCounter({ value = 0, decimals = 0, prefix = '', suffix = '' }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });
  const reduced = useReducedMotion();
  const numeric = Number(value) || 0;
  const [display, setDisplay] = useState(reduced ? numeric : 0);

  useEffect(() => {
    if (!isInView) return;
    if (reduced) {
      setDisplay(numeric);
      return;
    }
    const controls = animate(0, numeric, {
      duration: 0.9,
      ease: EASE_OUT_EXPO,
      onUpdate: (latest) => setDisplay(latest),
    });
    return () => controls.stop();
  }, [isInView, numeric, reduced]);

  const formatted =
    decimals > 0
      ? display.toFixed(decimals)
      : Math.round(display).toLocaleString();

  return (
    <span ref={ref} className="font-mono-num">
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/**
 * Shared layoutId morphing tab/pill bar.
 */
export function MorphingTabs({
  items,
  activeKey,
  onChange,
  layoutId = 'morph-tab-pill',
  className = '',
  size = 'md',
}) {
  const paddingClass = size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-xs sm:text-sm';

  return (
    <div
      className={`inline-flex flex-wrap items-center gap-1 p-1.5 rounded-2xl border border-[var(--border-light)] bg-[var(--bg-subtle)] ${className}`}
    >
      {items.map((item) => {
        const active = item.key === activeKey;
        const Icon = item.icon;
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onChange(item.key)}
            className={`relative ${paddingClass} rounded-xl font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
              active ? 'text-white' : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={SPRING_SNAPPY}
                className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#6344F5] to-[#4F46E5] shadow-[0_6px_16px_-4px_rgba(99,68,245,0.5)]"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {Icon && <Icon size={14} />}
              {item.label}
              {item.badge !== undefined && item.badge !== null && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] leading-none ${
                    active ? 'bg-white/20 text-white' : 'bg-[var(--accent-lavender)] text-[var(--prism-violet)]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Smooth page transition wrapper for routes.
 */
export function PageTransition({ children, className = '' }) {
  const reduced = useReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.36, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
