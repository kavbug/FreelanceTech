import { useEffect, useRef, useState } from 'react';
import { Bell, Check, CheckCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatRelativeTime } from '../utils/date';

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
      <button
        type="button"
        onClick={toggleOpen}
        className="relative p-2.5 rounded-xl bg-white border border-[#E3E5E8] text-[#292D32] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
        aria-label="Notifications"
      >
        <Bell size={18} />
        {unreadNotifications > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#292D32] text-white text-[11px] font-semibold flex items-center justify-center">
            {unreadNotifications > 9 ? '9+' : unreadNotifications}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-[#E3E5E8] rounded-2xl shadow-lg z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#E3E5E8]">
            <span className="font-semibold text-sm text-[#292D32]">Notifications</span>
            {unreadNotifications > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#5243C2] hover:underline cursor-pointer"
              >
                <CheckCheck size={14} />
                Mark all as read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-[#E3E5E8]">
            {loading ? (
              <p className="p-4 text-sm text-[#747B85] text-center">Loading...</p>
            ) : items.length === 0 ? (
              <p className="p-6 text-sm text-[#747B85] text-center">No notifications yet.</p>
            ) : (
              items.map((n) => (
                <div
                  key={n._id}
                  className={`p-3.5 transition-colors ${
                    n.isRead ? 'bg-white' : 'bg-[#F8F6FF]'
                  } hover:bg-[#F5F5F5]`}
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
                      <p className="text-sm font-semibold text-[#292D32] truncate">{n.title}</p>
                      <p className="text-xs text-[#747B85] mt-0.5 line-clamp-2">{n.message}</p>
                      <p className="text-[11px] text-[#747B85] mt-1">
                        {formatRelativeTime(n.createdAt)}
                      </p>
                    </Link>
                    {!n.isRead && (
                      <button
                        type="button"
                        onClick={() => markRead(n._id)}
                        title="Mark as read"
                        className="p-1 rounded-lg hover:bg-[#E9E5FF] text-[#5243C2] cursor-pointer"
                      >
                        <Check size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          <Link
            to="/notifications"
            onClick={() => setOpen(false)}
            className="block text-center py-2.5 text-xs font-semibold text-[#292D32] bg-[#F5F5F5] hover:bg-[#E9E5FF] border-t border-[#E3E5E8] transition-colors"
          >
            View all notifications
          </Link>
        </div>
      )}
    </div>
  );
}
