import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  Sparkles,
  Sun,
  Moon,
  Search,
  Layers,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import NotificationDropdown from './NotificationDropdown';
import Avatar from './Avatar';
import { SPRING_SNAPPY } from './MotionPrimitives';

export default function Navbar() {
  const { user, profile, logout, getHomePath } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const openCommandStudio = () => {
    window.dispatchEvent(new CustomEvent('ft:open-command'));
  };

  const navLinks = [
    { to: '/jobs', label: 'Browse Jobs' },
    { to: '/freelancers', label: 'Find Freelancers' },
    ...(user ? [{ to: getHomePath(), label: 'Dashboard' }] : []),
    ...(user?.role === 'job_poster' ? [{ to: '/poster/post-job', label: 'Post a Job' }] : []),
  ];

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'glass-panel border-b border-[var(--border-light)] shadow-sm'
          : 'bg-[var(--bg-glass)] backdrop-blur-xl border-b border-[var(--border-light)]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Signature */}
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <motion.div
            whileHover={{ rotate: [0, -8, 8, 0], scale: 1.08 }}
            transition={{ duration: 0.45 }}
            className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#6344F5] via-[#FF5C39] to-[#0EA5E9] p-[1.5px] shadow-[0_6px_16px_-6px_rgba(99,68,245,0.65)]"
          >
            <div className="w-full h-full rounded-[10.5px] bg-[var(--bg-card-solid)] flex items-center justify-center text-[#6344F5]">
              <Layers size={17} />
            </div>
          </motion.div>
          <div className="flex items-center gap-1.5">
            <span className="font-heading font-bold text-lg tracking-tight text-[var(--text-main)]">
              Freelance<span className="prism-gradient-text">Tech</span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--accent-lavender)] border border-[var(--border-strong)] text-[10px] font-bold text-[#6344F5]">
              <Sparkles size={10} /> Prism
            </span>
          </div>
        </Link>

        {/* Center Morphing Nav Links */}
        <nav className="hidden md:flex items-center gap-1 p-1 rounded-2xl bg-[var(--bg-subtle)]/80 border border-[var(--border-light)]">
          {navLinks.map((item) => {
            const active = location.pathname === item.to;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={`relative px-3.5 py-1.5 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                  active ? 'text-white font-semibold' : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="navbar-active-pill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#6344F5] to-[#4F46E5] shadow-[0_4px_14px_-4px_rgba(99,68,245,0.55)]"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="hidden md:flex items-center gap-2">
          {/* Quick Command Palette Trigger */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={openCommandStudio}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-light)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors cursor-pointer"
            title="Open Command Studio (Ctrl+K)"
          >
            <Search size={13} />
            <span className="hidden lg:inline">Quick Jump</span>
            <kbd className="px-1.5 py-0.5 rounded-md bg-[var(--bg-card-solid)] border border-[var(--border-light)] text-[10px] font-mono-num">
              ⌘K
            </kbd>
          </motion.button>

          {/* Animated Prism Theme Switcher */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.92 }}
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to Daylight Prism' : 'Switch to Midnight Prism'}
            title={isDark ? 'Daylight Prism Mode' : 'Midnight Prism Mode'}
            className="w-9 h-9 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-light)] hover:border-[var(--border-strong)] flex items-center justify-center text-[var(--text-main)] cursor-pointer transition-colors"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={isDark ? 'moon' : 'sun'}
                initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.2 }}
                className="flex items-center justify-center"
              >
                {isDark ? <Sun size={16} className="text-[#FBBF24]" /> : <Moon size={16} className="text-[#6344F5]" />}
              </motion.span>
            </AnimatePresence>
          </motion.button>

          {user ? (
            <>
              <NotificationDropdown />
              <Link
                to={getHomePath()}
                className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-light)] hover:border-[var(--border-strong)] transition-all"
              >
                <Avatar
                  src={profile?.avatarUrl || profile?.logoUrl}
                  name={user.name}
                  size="sm"
                />
                <div className="text-left leading-tight">
                  <p className="text-xs font-semibold text-[var(--text-main)]">{user.name}</p>
                  <p className="text-[10px] text-[var(--text-muted)] capitalize">
                    {user.role?.replace('_', ' ')}
                  </p>
                </div>
              </Link>
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={handleLogout}
                className="p-2 rounded-xl border border-[var(--border-light)] text-[var(--text-muted)] hover:text-[#FF5C39] hover:border-[#FF5C39]/40 transition-colors cursor-pointer"
                title="Logout"
              >
                <LogOut size={16} />
              </motion.button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3.5 py-2 text-sm font-semibold whitespace-nowrap text-[var(--text-main)] hover:bg-[var(--bg-subtle)] rounded-xl transition-colors"
              >
                Log In
              </Link>
              <Link to="/register" className="btn-prism px-4 py-2 text-sm whitespace-nowrap">
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex md:hidden items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle Theme"
            className="p-2 rounded-xl border border-[var(--border-light)] bg-[var(--bg-subtle)] text-[var(--text-main)]"
          >
            {isDark ? <Sun size={18} className="text-[#FBBF24]" /> : <Moon size={18} className="text-[#6344F5]" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="p-2 rounded-xl border border-[var(--border-light)] text-[var(--text-main)] bg-[var(--bg-card-solid)]"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Animated Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="md:hidden overflow-hidden border-t border-[var(--border-light)] bg-[var(--bg-card-solid)] px-4 py-4 space-y-2"
          >
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openCommandStudio();
              }}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-[var(--bg-subtle)] text-xs font-semibold text-[var(--text-muted)]"
            >
              <span className="flex items-center gap-2">
                <Search size={14} /> Quick Command Studio
              </span>
              <kbd className="font-mono-num">⌘K</kbd>
            </button>
            <Link
              to="/jobs"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 rounded-xl text-sm font-medium text-[var(--text-main)] hover:bg-[var(--bg-subtle)]"
            >
              Browse Jobs
            </Link>
            <Link
              to="/freelancers"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 rounded-xl text-sm font-medium text-[var(--text-main)] hover:bg-[var(--bg-subtle)]"
            >
              Find Freelancers
            </Link>
            {user ? (
              <>
                <Link
                  to={getHomePath()}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#6344F5] to-[#4F46E5]"
                >
                  <LayoutDashboard size={16} />
                  Go to Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    handleLogout();
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-sm font-medium text-[#FF5C39] hover:bg-[#FF5C39]/10"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="flex gap-2 pt-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-xl border border-[var(--border-light)] text-sm font-semibold text-[var(--text-main)]"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 btn-prism text-sm"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
