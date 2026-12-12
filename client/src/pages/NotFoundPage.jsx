import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar';
import { AuroraOrbs, Magnetic, SpotlightCard } from '../components/MotionPrimitives';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen ambient-hero flex flex-col relative overflow-hidden">
      <AuroraOrbs variant="hero" />
      <Navbar />
      <div className="relative z-10 flex-1 flex items-center justify-center px-4 py-16">
        <SpotlightCard className="p-10 text-center max-w-md w-full">
          <motion.span
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            className="inline-block px-4 py-1.5 rounded-full bg-[#FFEAE2] text-[#C2410C] border border-[#FDBA74] text-xs font-bold font-mono-num mb-4"
          >
            404 Error
          </motion.span>
          <h1 className="font-heading text-3xl font-bold text-[var(--text-main)]">Page Not Found</h1>
          <p className="text-sm text-[var(--text-muted)] mt-2">
            The page you are looking for does not exist or has been moved.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Magnetic>
              <Link to="/" className="btn-prism px-5 py-2.5 text-sm inline-block">
                Go Home
              </Link>
            </Magnetic>
            <Magnetic>
              <Link to="/jobs" className="btn-sky px-5 py-2.5 text-sm inline-block">
                Browse Jobs
              </Link>
            </Magnetic>
          </div>
        </SpotlightCard>
      </div>
    </div>
  );
}
