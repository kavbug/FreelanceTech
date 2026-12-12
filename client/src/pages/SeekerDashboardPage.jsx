import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Star,
  CheckCircle2,
  FolderKanban,
  FileText,
  Bookmark,
  ArrowRight,
  Bell,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import { LoadingSpinner } from '../components/FeedbackStates';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatRelativeTime } from '../utils/date';

export default function SeekerDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/dashboard/seeker')
      .then((res) => setData(res.data))
      .catch((err) => toast.error(err.response?.data?.message || 'Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout
      title={`Welcome back, ${user?.name?.split(' ')[0] || 'Freelancer'}`}
      subtitle="Track your applications, active projects, ratings, and profile completion"
      actions={
        <Link to="/jobs" className="btn-lavender px-4 py-2 text-xs sm:text-sm">
          Find Jobs
        </Link>
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading your dashboard..." />
      ) : (
        <div className="space-y-6">
          {/* Profile Completion Banner */}
          <div className="card-surface p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-[#292D32]">
                  Profile Completion: {data?.stats?.profileCompletion ?? 20}%
                </span>
                <Link
                  to={`/freelancers/${user?._id}`}
                  className="text-xs font-semibold text-[#5243C2] hover:underline"
                >
                  View Public Profile →
                </Link>
              </div>
              <div className="h-2.5 rounded-full bg-[#F5F5F5] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#9F91F5] transition-all"
                  style={{ width: `${data?.stats?.profileCompletion ?? 20}%` }}
                />
              </div>
            </div>
            <Link to="/seeker/profile" className="btn-sky px-4 py-2 text-xs shrink-0 text-center">
              Update Profile
            </Link>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              {
                label: 'Average Rating',
                value: `${(data?.stats?.averageRating || 0).toFixed(1)} / 5`,
                sub: `${data?.stats?.totalReviews || 0} verified reviews`,
                icon: Star,
                bg: 'bg-[#FFE8D6]',
              },
              {
                label: 'Completed Projects',
                value: data?.stats?.completedProjects ?? 0,
                sub: 'Delivered',
                icon: CheckCircle2,
                bg: 'bg-[#D9F5E5]',
              },
              {
                label: 'Active Projects',
                value: data?.stats?.activeProjects ?? 0,
                sub: 'In progress',
                icon: FolderKanban,
                bg: 'bg-[#CFE8FF]',
              },
              {
                label: 'Pending Applications',
                value: data?.stats?.pendingApplications ?? 0,
                sub: 'Awaiting client',
                icon: FileText,
                bg: 'bg-[#E9E5FF]',
              },
              {
                label: 'Saved Jobs',
                value: data?.stats?.savedJobs ?? 0,
                sub: 'Bookmarked',
                icon: Bookmark,
                bg: 'bg-[#F5F5F5]',
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.label} className="card-surface p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[#747B85]">{card.label}</span>
                    <div
                      className={`w-9 h-9 rounded-xl ${card.bg} flex items-center justify-center text-[#292D32]`}
                    >
                      <Icon size={17} />
                    </div>
                  </div>
                  <p className="font-heading text-2xl font-bold text-[#292D32] mt-2">{card.value}</p>
                  <p className="text-[11px] text-[#747B85] mt-0.5">{card.sub}</p>
                </div>
              );
            })}
          </div>

          {/* Analytics + Notifications */}
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 card-surface p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading text-base font-semibold text-[#292D32]">
                  Application Pipeline Overview
                </h2>
                <Link
                  to="/seeker/applications"
                  className="text-xs font-semibold text-[#5243C2] hover:underline"
                >
                  All Applications →
                </Link>
              </div>
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.applicationChart || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E3E5E8" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#747B85' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#747B85' }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #E3E5E8',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="count" fill="#9F91F5" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card-surface p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading text-base font-semibold text-[#292D32] flex items-center gap-2">
                  <Bell size={16} /> Recent Notifications
                </h2>
                <Link to="/notifications" className="text-xs font-semibold text-[#5243C2]">
                  View All
                </Link>
              </div>
              <div className="space-y-3">
                {data?.recentNotifications?.length ? (
                  data.recentNotifications.map((n) => (
                    <Link
                      key={n._id}
                      to={n.link || '/notifications'}
                      className={`block p-3 rounded-xl border transition-colors ${
                        n.isRead
                          ? 'bg-white border-[#E3E5E8]'
                          : 'bg-[#F8F6FF] border-[#D7CFFF]'
                      }`}
                    >
                      <p className="text-xs font-semibold text-[#292D32] truncate">{n.title}</p>
                      <p className="text-xs text-[#747B85] mt-0.5 line-clamp-2">{n.message}</p>
                      <p className="text-[11px] text-[#747B85] mt-1">
                        {formatRelativeTime(n.createdAt)}
                      </p>
                    </Link>
                  ))
                ) : (
                  <p className="text-xs text-[#747B85]">No recent notifications.</p>
                )}
              </div>
            </div>
          </div>

          {/* Active Projects & Recent Applications */}
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="card-surface p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading text-base font-semibold text-[#292D32]">
                  Active Projects
                </h2>
                <Link
                  to="/seeker/projects"
                  className="text-xs font-semibold text-[#5243C2] inline-flex items-center gap-1"
                >
                  Manage <ArrowRight size={13} />
                </Link>
              </div>
              {data?.activeProjectsList?.length ? (
                <div className="space-y-3">
                  {data.activeProjectsList.map((p) => (
                    <Link
                      key={p._id}
                      to={`/projects/${p._id}`}
                      className="block p-4 rounded-xl bg-[#F5F5F5] border border-[#E3E5E8] hover:border-[#9F91F5] transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[#292D32] truncate">{p.title}</p>
                        <StatusBadge status={p.status} />
                      </div>
                      <p className="text-xs text-[#747B85] mt-1">
                        Client: {p.client?.name} • Budget: ${p.agreedBudget?.toLocaleString()}
                      </p>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#747B85]">No active projects right now.</p>
              )}
            </div>

            <div className="card-surface p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading text-base font-semibold text-[#292D32]">
                  Recent Applications
                </h2>
                <Link
                  to="/seeker/applications"
                  className="text-xs font-semibold text-[#5243C2] inline-flex items-center gap-1"
                >
                  View All <ArrowRight size={13} />
                </Link>
              </div>
              {data?.recentApplications?.length ? (
                <div className="space-y-3">
                  {data.recentApplications.map((a) => (
                    <div
                      key={a._id}
                      className="p-4 rounded-xl bg-[#F5F5F5] border border-[#E3E5E8] flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#292D32] truncate">
                          {a.job?.title || 'Job Opportunity'}
                        </p>
                        <p className="text-xs text-[#747B85] mt-0.5">
                          {a.job?.companyName} • Applied {formatRelativeTime(a.submittedAt)}
                        </p>
                      </div>
                      <StatusBadge status={a.status} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#747B85]">
                  You have not applied to any jobs yet.{' '}
                  <Link to="/jobs" className="text-[#5243C2] font-semibold">
                    Browse Jobs →
                  </Link>
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
