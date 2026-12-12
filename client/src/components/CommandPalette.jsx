import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  Briefcase,
  Users,
  LayoutDashboard,
  PlusCircle,
  Bell,
  Settings,
  Sun,
  Moon,
  Sparkles,
  ArrowRight,
  Compass,
  Command,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { SPRING_SNAPPY } from './MotionPrimitives';

export default function CommandPalette({ open, onClose }) {
  const { user, getHomePath } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const actions = useMemo(() => {
    const base = [
      {
        id: 'home',
        label: 'Marketplace Studio Home',
        hint: 'Landing & live pulse',
        icon: Compass,
        group: 'Navigate',
        run: () => navigate('/'),
      },
      {
        id: 'jobs',
        label: 'Browse Open Tech Roles',
        hint: 'Filter contracts by stack & budget',
        icon: Briefcase,
        group: 'Navigate',
        run: () => navigate('/jobs'),
      },
      {
        id: 'freelancers',
        label: 'Explore Vetted Freelancers',
        hint: '5-star rated engineers & designers',
        icon: Users,
        group: 'Navigate',
        run: () => navigate('/freelancers'),
      },
      {
        id: 'theme',
        label: isDark ? 'Switch to Daylight Prism Theme' : 'Switch to Midnight Prism Theme',
        hint: 'Toggle atmosphere & colors',
        icon: isDark ? Sun : Moon,
        group: 'Preferences',
        run: () => toggleTheme(),
      },
    ];

    if (user) {
      base.push(
        {
          id: 'dashboard',
          label: 'Go to My Dashboard',
          hint: 'Analytics & active workspace',
          icon: LayoutDashboard,
          group: 'Workspace',
          run: () => navigate(getHomePath()),
        },
        {
          id: 'notifications',
          label: 'Open Notifications',
          hint: 'Alerts, shortlists & milestones',
          icon: Bell,
          group: 'Workspace',
          run: () => navigate('/notifications'),
        },
        {
          id: 'settings',
          label: 'Account Settings',
          hint: 'Security & preferences',
          icon: Settings,
          group: 'Workspace',
          run: () => navigate('/settings'),
        }
      );

      if (user.role === 'job_poster') {
        base.push({
          id: 'post-job',
          label: 'Post a New Tech Role',
          hint: 'Publish contract & skills',
          icon: PlusCircle,
          group: 'Workspace',
          run: () => navigate('/poster/post-job'),
        });
      }
    } else {
      base.push({
        id: 'login',
        label: 'Sign In to Workspace',
        hint: 'Access your FreelanceTech account',
        icon: Sparkles,
        group: 'Account',
        run: () => navigate('/login'),
      });
    }

    const skills = ['React', 'AI & Machine Learning', 'Node.js', 'Kubernetes', 'Python', 'Figma'];
    skills.forEach((sk) => {
      base.push({
        id: `skill-${sk}`,
        label: `Search Roles: ${sk}`,
        hint: 'Instant filtered marketplace query',
        icon: Search,
        group: 'Quick Skills',
        run: () =>
          navigate(
            sk === 'AI & Machine Learning'
              ? `/jobs?category=${encodeURIComponent(sk)}`
              : `/jobs?skills=${encodeURIComponent(sk)}`
          ),
      });
    });

    return base;
  }, [user, isDark, navigate, getHomePath, toggleTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions.slice(0, 8);
    return actions.filter(
      (a) => a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q) || a.group.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault();
        filtered[selectedIndex].run();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, filtered, selectedIndex, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/45 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={SPRING_SNAPPY}
            className="relative w-full max-w-xl rounded-3xl glass-panel border border-[var(--border-strong)] shadow-2xl overflow-hidden z-10"
          >
            {/* Search Header */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border-light)]">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#6344F5] to-[#0EA5E9] flex items-center justify-center text-white shrink-0">
                <Command size={15} />
              </div>
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to any page, skill, or toggle Prism theme..."
                className="flex-1 bg-transparent text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
              <kbd className="px-2 py-0.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-light)] text-[10px] font-mono-num text-[var(--text-muted)]">
                ESC
              </kbd>
            </div>

            {/* Results */}
            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {filtered.length === 0 ? (
                <div className="py-10 text-center text-sm text-[var(--text-muted)]">
                  No matching commands. Try searching "React", "Jobs", or "Theme".
                </div>
              ) : (
                filtered.map((item, idx) => {
                  const Icon = item.icon;
                  const active = idx === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => {
                        item.run();
                        onClose();
                      }}
                      className="relative w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl text-left cursor-pointer transition-colors"
                    >
                      {active && (
                        <motion.span
                          layoutId="cmd-active-bg"
                          transition={SPRING_SNAPPY}
                          className="absolute inset-0 rounded-2xl bg-[var(--accent-lavender)] border border-[var(--border-strong)]"
                        />
                      )}
                      <div className="relative z-10 flex items-center gap-3 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            active
                              ? 'bg-[#6344F5] text-white'
                              : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                          }`}
                        >
                          <Icon size={16} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[var(--text-main)] truncate">
                            {item.label}
                          </p>
                          <p className="text-xs text-[var(--text-muted)] truncate">{item.hint}</p>
                        </div>
                      </div>

                      <div className="relative z-10 flex items-center gap-2 shrink-0">
                        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[var(--bg-subtle)] text-[var(--text-muted)]">
                          {item.group}
                        </span>
                        {active && <ArrowRight size={14} className="text-[#6344F5]" />}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div className="px-4 py-2.5 border-t border-[var(--border-light)] flex items-center justify-between text-[11px] text-[var(--text-muted)] bg-[var(--bg-subtle)]/60">
              <span>Use ↑ ↓ to navigate, Enter to run</span>
              <span className="font-mono-num">FreelanceTech Studio</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
