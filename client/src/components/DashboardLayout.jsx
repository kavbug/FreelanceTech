import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  UserCircle,
  Search,
  FileText,
  FolderKanban,
  Star,
  Bell,
  Settings,
  LogOut,
  PlusCircle,
  Briefcase,
  Users,
  CheckCircle2,
  Bookmark,
  Shield,
  Menu,
  X,
  Compass,
  Sun,
  Moon,
  Layers,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import NotificationDropdown from './NotificationDropdown';
import Avatar from './Avatar';
import { PageTransition, SPRING_SNAPPY } from './MotionPrimitives';

function SidebarContent({ user, profile, navItems, isLinkActive, handleLogout, onNavigate }) {
  return (
    <div className="flex flex-col h-full bg-[var(--bg-card-solid)]">
      <div className="h-16 px-5 flex items-center justify-between border-b border-[var(--border-light)]">
        <Link to="/" className="flex items-center gap-2.5 group" onClick={onNavigate}>
          <motion.div
            whileHover={{ rotate: 12, scale: 1.08 }}
            transition={SPRING_SNAPPY}
            className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#6344F5] via-[#FF5C39] to-[#0EA5E9] p-[1.5px] shadow-[0_6px_16px_-6px_rgba(99,68,245,0.55)]"
          >
            <div className="w-full h-full rounded-[10.5px] bg-[var(--bg-card-solid)] flex items-center justify-center text-[#6344F5]">
              <Layers size={17} />
            </div>
          </motion.div>
          <span className="font-heading font-bold text-lg text-[var(--text-main)]">
            Freelance<span className="prism-gradient-text">Tech</span>
          </span>
        </Link>
      </div>

      <div className="p-4 border-b border-[var(--border-light)]">
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-light)]">
          <Avatar
            src={profile?.avatarUrl || profile?.logoUrl}
            name={user?.name}
            size="md"
            tone={user?.role === 'job_poster' ? 'sky' : 'lavender'}
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[var(--text-main)] truncate">{user?.name}</p>
            <span className="inline-flex items-center gap-1.5 mt-0.5 text-[11px] font-semibold text-[#6344F5] capitalize">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
              {user?.role?.replace('_', ' ')}
            </span>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isLinkActive(item.to);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={`relative group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                active
                  ? 'text-white font-semibold'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-main)]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="sidebar-active-pill"
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#6344F5] to-[#4F46E5] shadow-[0_6px_16px_-4px_rgba(99,68,245,0.48)]"
                />
              )}
              <span className="relative z-10 flex items-center gap-3">
                <Icon
                  size={17}
                  className={active ? 'text-white' : 'text-[var(--text-muted)] group-hover:text-[var(--text-main)]'}
                />
                {item.label}
              </span>
              {item.badge > 0 && (
                <span
                  className={`relative z-10 px-2 py-0.5 text-[11px] font-semibold rounded-full ${
                    active ? 'bg-white/25 text-white' : 'bg-[#FF5C39] text-white'
                  }`}
                >
                  {item.badge > 99 ? '99+' : item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-[var(--border-light)] space-y-1">
        <Link
          to="/"
          onClick={onNavigate}
          className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-main)] transition-colors"
        >
          <Compass size={15} />
          Marketplace Home
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[var(--text-muted)] hover:bg-[#FF5C39]/12 hover:text-[#FF5C39] transition-colors cursor-pointer"
        >
          <LogOut size={17} />
          Logout
        </button>
      </div>
    </div>
  );
}

export default function DashboardLayout({ title, subtitle, actions, children }) {
  const { user, profile, logout, unreadNotifications } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const openCommandStudio = () => {
    window.dispatchEvent(new CustomEvent('ft:open-command'));
  };

  const seekerLinks = [
    { to: '/seeker/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/seeker/profile', label: 'My Profile', icon: UserCircle },
    { to: '/jobs', label: 'Find Jobs', icon: Search },
    { to: '/seeker/saved-jobs', label: 'Saved Jobs', icon: Bookmark },
    { to: '/seeker/applications', label: 'My Applications', icon: FileText },
    { to: '/seeker/projects', label: 'My Projects', icon: FolderKanban },
    { to: '/seeker/reviews', label: 'Reviews & Ratings', icon: Star },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadNotifications },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  const posterLinks = [
    { to: '/poster/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/poster/post-job', label: 'Post a Job', icon: PlusCircle },
    { to: '/poster/jobs', label: 'Manage Jobs', icon: Briefcase },
    { to: '/freelancers', label: 'Find Freelancers', icon: Users },
    { to: '/poster/applications', label: 'Applications', icon: FileText },
    { to: '/poster/projects?filter=active', label: 'Active Projects', icon: FolderKanban },
    { to: '/poster/projects?filter=completed', label: 'Completed Projects', icon: CheckCircle2 },
    { to: '/poster/reviews', label: 'Feedback & Reviews', icon: Star },
    { to: '/poster/profile', label: 'Company Profile', icon: UserCircle },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadNotifications },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  const adminLinks = [
    { to: '/admin', label: 'Admin Dashboard', icon: Shield },
    { to: '/jobs', label: 'Browse Jobs', icon: Search },
    { to: '/freelancers', label: 'Freelancers', icon: Users },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadNotifications },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  const navItems =
    user?.role === 'job_poster'
      ? posterLinks
      : user?.role === 'admin'
        ? adminLinks
        : seekerLinks;

  const isLinkActive = (to) => {
    if (to.includes('?')) {
      return `${location.pathname}${location.search}` === to;
    }
    return location.pathname === to;
  };

  return (
    <div className="min-h-screen ambient-canvas flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[var(--border-light)] z-30">
        <SidebarContent
          user={user}
          profile={profile}
          navItems={navItems}
          isLinkActive={isLinkActive}
          handleLogout={handleLogout}
        />
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/45 backdrop-blur-xs"
              onClick={() => setDrawerOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={SPRING_SNAPPY}
              className="relative w-72 max-w-[85vw] bg-[var(--bg-card-solid)] h-full border-r border-[var(--border-light)] z-10"
            >
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="absolute top-4 right-4 p-1.5 rounded-lg bg-[var(--bg-subtle)] text-[var(--text-main)]"
              >
                <X size={18} />
              </button>
              <SidebarContent
                user={user}
                profile={profile}
                navItems={navItems}
                isLinkActive={isLinkActive}
                handleLogout={handleLogout}
                onNavigate={() => setDrawerOpen(false)}
              />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 glass-panel border-b border-[var(--border-light)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="lg:hidden p-2 rounded-xl border border-[var(--border-light)] bg-[var(--bg-card-solid)] text-[var(--text-main)]"
                aria-label="Open Navigation"
              >
                <Menu size={20} />
              </button>
              <div className="min-w-0">
                <h1 className="font-heading text-lg sm:text-xl font-bold text-[var(--text-main)] truncate">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-xs sm:text-sm text-[var(--text-muted)] truncate">{subtitle}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {actions}
              <button
                type="button"
                onClick={openCommandStudio}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-light)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--text-muted)] cursor-pointer transition-colors"
                title="Quick Command Studio (Ctrl+K)"
              >
                <Search size={14} />
                <kbd className="font-mono-num text-[10px]">⌘K</kbd>
              </button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={toggleTheme}
                aria-label="Toggle Prism Theme"
                className="p-2 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-light)] hover:border-[var(--border-strong)] text-[var(--text-main)] cursor-pointer transition-colors"
              >
                {isDark ? <Sun size={16} className="text-[#FBBF24]" /> : <Moon size={16} className="text-[#6344F5]" />}
              </motion.button>
              <NotificationDropdown />
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <PageTransition key={location.pathname}>{children}</PageTransition>
        </main>
      </div>
    </div>
  );
}
