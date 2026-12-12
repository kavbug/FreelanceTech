import { useEffect, useRef, useState } from 'react';
import { Bell, Check, CheckCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatRelativeTime } from '../utils/date';
import { SPRING_SNAPPY } from './MotionPrimitives';

export default function NotificationDropdown() {
  const { user, unreadNotifications, setUnreadNotifications } = useAuth();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef(null);

  const fetchNotifications = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data } = await api.get('/notifications?limit=8');
      setItems(data.notifications || []);
      setUnreadNotifications(data.unreadCount || 0);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const toggleOpen = () => {
    const next = !open;
    setOpen(next);
    if (next) fetchNotifications();
  };

  const markRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setItems((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
      setUnreadNotifications((c) => Math.max(0, c - 1));
    } catch {
      // ignore
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadNotifications(0);
    } catch {
      // ignore
    }
  };

  if (!user) return null;

  return (
    <div className="relative" ref={wrapperRef}>
      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.94 }}
        onClick={toggleOpen}
        className="relative p-2 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-light)] hover:border-[var(--border-strong)] text-[var(--text-main)] transition-colors cursor-pointer"
        aria-label="Notifications"
      >
        <Bell size={17} />
        {unreadNotifications > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-gradient-to-r from-[#FF5C39] to-[#6344F5] text-white text-[10px] font-bold flex items-center justify-center shadow-sm"
          >
            {unreadNotifications > 9 ? '9+' : unreadNotifications}
          </motion.span>
        )}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={SPRING_SNAPPY}
            className="absolute right-0 mt-2.5 w-80 sm:w-96 glass-panel bg-[var(--bg-card-solid)] border border-[var(--border-strong)] rounded-2xl shadow-2xl z-50 overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-light)]">
              <span className="font-heading font-semibold text-sm text-[var(--text-main)]">
                Notifications
              </span>
              {unreadNotifications > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#6344F5] hover:underline cursor-pointer"
                >
                  <CheckCheck size={14} />
                  Mark all as read
                </button>
              )}
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-[var(--border-light)]">
              {loading ? (
                <p className="p-4 text-sm text-[var(--text-muted)] text-center">Loading...</p>
              ) : items.length === 0 ? (
                <p className="p-6 text-sm text-[var(--text-muted)] text-center">No notifications yet.</p>
              ) : (
                items.map((n, idx) => (
                  <motion.div
                    key={n._id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    className={`p-3.5 transition-colors ${
                      n.isRead ? 'bg-transparent' : 'bg-[var(--accent-lavender)]/45'
                    } hover:bg-[var(--bg-subtle)]`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={n.link || '/notifications'}
                        onClick={() => {
                          if (!n.isRead) markRead(n._id);
                          setOpen(false);
                        }}
                        className="flex-1 min-w-0"
                      >
                        <p className="text-sm font-semibold text-[var(--text-main)] truncate">{n.title}</p>
                        <p className="text-xs text-[var(--text-muted)] mt-0.5 line-clamp-2">{n.message}</p>
                        <p className="text-[11px] text-[var(--text-muted)] mt-1 font-mono-num">
                          {formatRelativeTime(n.createdAt)}
                        </p>
                      </Link>
                      {!n.isRead && (
                        <button
                          type="button"
                          onClick={() => markRead(n._id)}
                          title="Mark as read"
                          className="p-1.5 rounded-lg hover:bg-[var(--accent-lavender)] text-[#6344F5] cursor-pointer"
                        >
                          <Check size={14} />
                        </button>
                      )}
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            <Link
              to="/notifications"
              onClick={() => setOpen(false)}
              className="block text-center py-2.5 text-xs font-semibold text-[var(--text-main)] bg-[var(--bg-subtle)] hover:bg-[var(--accent-lavender)] border-t border-[var(--border-light)] transition-colors"
            >
              View all notifications
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
