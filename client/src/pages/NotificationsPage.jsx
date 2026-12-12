import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Check, CheckCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import { EmptyState, LoadingSpinner } from '../components/FeedbackStates';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatFullTimestamp, formatRelativeTime } from '../utils/date';

export default function NotificationsPage() {
  const { setUnreadNotifications } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/notifications?limit=100');
      setNotifications(data.notifications || []);
      setUnreadNotifications(data.unreadCount || 0);
    } catch {
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const markRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
      setUnreadNotifications((c) => Math.max(0, c - 1));
    } catch {
      // ignore
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadNotifications(0);
      toast.success('All notifications marked as read');
    } catch {
      toast.error('Action failed');
    }
  };

  return (
    <DashboardLayout
      title="Notifications"
      subtitle="Stay updated on applications, project milestones, and verified reviews"
      actions={
        notifications.some((n) => !n.isRead) && (
          <button
            type="button"
            onClick={markAllRead}
            className="btn-lavender px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <CheckCheck size={14} /> Mark All Read
          </button>
        )
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading notifications..." />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="You're all caught up"
          description="Notifications for job posts, applications, projects, and reviews appear here."
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n._id}
              className={`card-surface p-5 flex items-start justify-between gap-4 ${
                n.isRead ? 'bg-white' : 'bg-[#F8F6FF] border-[#D7CFFF]'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  {!n.isRead && <span className="w-2 h-2 rounded-full bg-[#5243C2]" />}
                  <p className="font-semibold text-sm text-[#292D32]">{n.title}</p>
                </div>
                <p className="text-sm text-[#747B85] mt-1">{n.message}</p>
                <p className="text-xs text-[#747B85] mt-2">
                  {formatRelativeTime(n.createdAt)} • {formatFullTimestamp(n.createdAt)}
                </p>
                {n.link && (
                  <Link
                    to={n.link}
                    onClick={() => !n.isRead && markRead(n._id)}
                    className="inline-block mt-2 text-xs font-semibold text-[#5243C2] hover:underline"
                  >
                    Open Related Page →
                  </Link>
                )}
              </div>

              {!n.isRead && (
                <button
                  type="button"
                  onClick={() => markRead(n._id)}
                  className="px-3 py-1.5 rounded-xl bg-white border border-[#E3E5E8] text-xs font-medium text-[#292D32] hover:bg-[#E9E5FF] inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <Check size={13} /> Mark Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
