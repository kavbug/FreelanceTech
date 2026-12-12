import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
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
import {
  AnimatedCounter,
  EASE_OUT_EXPO,
  SpotlightCard,
  StaggerContainer,
  StaggerItem,
} from '../components/MotionPrimitives';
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

  const completion = data?.stats?.profileCompletion ?? 20;

  return (
    <DashboardLayout
      title={`Welcome back, ${user?.name?.split(' ')[0] || 'Freelancer'}`}
      subtitle="Track your applications, active projects, ratings, and profile completion"
      actions={
        <Link to="/jobs" className="btn-prism px-4 py-2 text-xs sm:text-sm">
          Find Jobs
        </Link>
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading your dashboard..." />
      ) : (
        <div className="space-y-6">
          {/* Animated Profile Completion Banner */}
          <SpotlightCard tilt={false} className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-[var(--text-main)]">
                  Profile Completion: <AnimatedCounter value={completion} suffix="%" />
                </span>
                <Link
                  to={`/freelancers/${user?._id}`}
                  className="text-xs font-semibold text-[#6344F5] hover:underline"
                >
                  View Public Profile →
                </Link>
              </div>
              <div className="h-3 rounded-full bg-[var(--bg-subtle)] overflow-hidden border border-[var(--border-light)]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${completion}%` }}
                  transition={{ duration: 0.9, ease: EASE_OUT_EXPO }}
                  className="h-full rounded-full bg-gradient-to-r from-[#6344F5] via-[#FF5C39] to-[#0EA5E9]"
                />
              </div>
            </div>
            <Link to="/seeker/profile" className="btn-sky px-4 py-2 text-xs shrink-0 text-center">
              Update Profile
            </Link>
          </SpotlightCard>

          {/* Animated KPI Cards */}
          <StaggerContainer immediate className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              {
                label: 'Average Rating',
                num: data?.stats?.averageRating || 0,
                decimals: 1,
                suffix: ' / 5',
                sub: `${data?.stats?.totalReviews || 0} verified reviews`,
                icon: Star,
                gradient: 'from-[#F59E0B] to-[#FF5C39]',
              },
              {
                label: 'Completed Projects',
                num: data?.stats?.completedProjects ?? 0,
                sub: 'Delivered',
                icon: CheckCircle2,
                gradient: 'from-[#059669] to-[#10B981]',
              },
              {
                label: 'Active Projects',
                num: data?.stats?.activeProjects ?? 0,
                sub: 'In progress',
                icon: FolderKanban,
                gradient: 'from-[#0EA5E9] to-[#2563EB]',
              },
              {
                label: 'Pending Applications',
                num: data?.stats?.pendingApplications ?? 0,
                sub: 'Awaiting client',
                icon: FileText,
                gradient: 'from-[#6344F5] to-[#4F46E5]',
              },
              {
                label: 'Saved Jobs',
                num: data?.stats?.savedJobs ?? 0,
                sub: 'Bookmarked',
                icon: Bookmark,
                gradient: 'from-[#EC4899] to-[#8B5CF6]',
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <StaggerItem key={card.label}>
                  <SpotlightCard className="p-5 h-full card-surface-hover">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[var(--text-muted)]">{card.label}</span>
                      <div
                        className={`w-9 h-9 rounded-xl bg-gradient-to-br ${card.gradient} flex items-center justify-center text-white shadow-sm`}
                      >
                        <Icon size={17} />
                      </div>
                    </div>
                    <p className="font-heading text-2xl font-bold text-[var(--text-main)] mt-2">
                      <AnimatedCounter
                        value={card.num}
                        decimals={card.decimals || 0}
                        suffix={card.suffix || ''}
                      />
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{card.sub}</p>
                  </SpotlightCard>
                </StaggerItem>
              );
            })}
          </StaggerContainer>

          {/* Analytics + Notifications */}
          <div className="grid lg:grid-cols-3 gap-6">
            <SpotlightCard tilt={false} className="lg:col-span-2 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading text-base font-bold text-[var(--text-main)]">
                  Application Pipeline Overview
                </h2>
                <Link
                  to="/seeker/applications"
                  className="text-xs font-semibold text-[#6344F5] hover:underline"
                >
                  All Applications →
                </Link>
              </div>
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.applicationChart || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '14px',
                        border: '1px solid var(--border-strong)',
                        background: 'var(--bg-card-solid)',
                        color: 'var(--text-main)',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="count" fill="#6344F5" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </SpotlightCard>

            <SpotlightCard tilt={false} className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading text-base font-bold text-[var(--text-main)] flex items-center gap-2">
                  <Bell size={16} className="text-[#6344F5]" /> Recent Notifications
                </h2>
                <Link to="/notifications" className="text-xs font-semibold text-[#6344F5] hover:underline">
                  View All
                </Link>
              </div>
              <div className="space-y-3">
                {data?.recentNotifications?.length ? (
                  data.recentNotifications.map((n) => (
                    <Link
                      key={n._id}
                      to={n.link || '/notifications'}
                      className={`block p-3 rounded-xl border transition-all hover:border-[#6344F5] ${
                        n.isRead
                          ? 'bg-[var(--bg-subtle)] border-[var(--border-light)]'
                          : 'bg-[var(--accent-lavender)]/60 border-[var(--border-strong)]'
                      }`}
                    >
                      <p className="text-xs font-semibold text-[var(--text-main)] truncate">{n.title}</p>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5 line-clamp-2">{n.message}</p>
                      <p className="text-[11px] text-[var(--text-muted)] mt-1 font-mono-num">
                        {formatRelativeTime(n.createdAt)}
                      </p>
                    </Link>
                  ))
                ) : (
                  <p className="text-xs text-[var(--text-muted)]">No recent notifications.</p>
                )}
              </div>
            </SpotlightCard>
          </div>

          {/* Active Projects & Recent Applications */}
          <div className="grid lg:grid-cols-2 gap-6">
            <SpotlightCard tilt={false} className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading text-base font-bold text-[var(--text-main)]">
                  Active Projects
                </h2>
                <Link
                  to="/seeker/projects"
                  className="text-xs font-semibold text-[#6344F5] inline-flex items-center gap-1"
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
                      className="block p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-light)] hover:border-[#6344F5] transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[var(--text-main)] truncate">{p.title}</p>
                        <StatusBadge status={p.status} />
                      </div>
                      <p className="text-xs text-[var(--text-muted)] mt-1 font-mono-num">
                        Client: {p.client?.name} • Budget: ${p.agreedBudget?.toLocaleString()}
                      </p>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[var(--text-muted)]">No active projects right now.</p>
              )}
            </SpotlightCard>

            <SpotlightCard tilt={false} className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading text-base font-bold text-[var(--text-main)]">
                  Recent Applications
                </h2>
                <Link
                  to="/seeker/applications"
                  className="text-xs font-semibold text-[#6344F5] inline-flex items-center gap-1"
                >
                  View All <ArrowRight size={13} />
                </Link>
              </div>
              {data?.recentApplications?.length ? (
                <div className="space-y-3">
                  {data.recentApplications.map((a) => (
                    <div
                      key={a._id}
                      className="p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-light)] flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[var(--text-main)] truncate">
                          {a.job?.title || 'Job Opportunity'}
                        </p>
                        <p className="text-xs text-[var(--text-muted)] mt-0.5">
                          {a.job?.companyName} • Applied {formatRelativeTime(a.submittedAt)}
                        </p>
                      </div>
                      <StatusBadge status={a.status} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[var(--text-muted)]">
                  You have not applied to any jobs yet.{' '}
                  <Link to="/jobs" className="text-[#6344F5] font-semibold">
                    Browse Jobs →
                  </Link>
                </p>
              )}
            </SpotlightCard>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
