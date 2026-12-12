import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Briefcase,
  FolderOpen,
  Users,
  FolderKanban,
  CheckCircle2,
  PlusCircle,
  Bell,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import { LoadingSpinner } from '../components/FeedbackStates';
import {
  AnimatedCounter,
  SpotlightCard,
  StaggerContainer,
  StaggerItem,
} from '../components/MotionPrimitives';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatRelativeTime } from '../utils/date';

export default function PosterDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/dashboard/poster')
      .then((res) => setData(res.data))
      .catch((err) => toast.error(err.response?.data?.message || 'Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout
      title={`Welcome, ${user?.name?.split(' ')[0] || 'Client'}`}
      subtitle="Manage your job listings, review applicants, and track active projects"
      actions={
        <Link to="/poster/post-job" className="btn-coral px-4 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5">
          <PlusCircle size={15} /> Post a Job
        </Link>
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading client dashboard..." />
      ) : (
        <div className="space-y-6">
          <StaggerContainer immediate className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { label: 'Total Jobs Posted', value: data?.stats?.totalJobsPosted ?? 0, icon: Briefcase, gradient: 'from-[#6344F5] to-[#4F46E5]' },
              { label: 'Open Jobs', value: data?.stats?.openJobs ?? 0, icon: FolderOpen, gradient: 'from-[#059669] to-[#10B981]' },
              { label: 'Total Applications', value: data?.stats?.totalApplications ?? 0, icon: Users, gradient: 'from-[#0EA5E9] to-[#2563EB]' },
              { label: 'Active Projects', value: data?.stats?.activeProjects ?? 0, icon: FolderKanban, gradient: 'from-[#FF5C39] to-[#F97316]' },
              { label: 'Completed Projects', value: data?.stats?.completedProjects ?? 0, icon: CheckCircle2, gradient: 'from-[#10B981] to-[#14B8A6]' },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <StaggerItem key={card.label}>
                  <SpotlightCard className="p-5 h-full card-surface-hover">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[var(--text-muted)]">{card.label}</span>
                      <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${card.gradient} flex items-center justify-center text-white shadow-sm`}>
                        <Icon size={17} />
                      </div>
                    </div>
                    <p className="font-heading text-2xl font-bold text-[var(--text-main)] mt-2">
                      <AnimatedCounter value={card.value} />
                    </p>
                  </SpotlightCard>
                </StaggerItem>
              );
            })}
          </StaggerContainer>

          <div className="grid lg:grid-cols-3 gap-6">
            <SpotlightCard tilt={false} className="lg:col-span-2 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading text-base font-bold text-[var(--text-main)]">
                  Applicants per Job Listing
                </h2>
                <Link to="/poster/jobs" className="text-xs font-semibold text-[#6344F5] hover:underline">
                  Manage Jobs →
                </Link>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.jobApplicantChart || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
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
                    <Bar dataKey="applicants" name="Applicants" fill="#0EA5E9" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="hired" name="Hired" fill="#10B981" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </SpotlightCard>

            <SpotlightCard tilt={false} className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading text-base font-bold text-[var(--text-main)] flex items-center gap-2">
                  <Bell size={16} className="text-[#FF5C39]" /> Recent Notifications
                </h2>
                <Link to="/notifications" className="text-xs font-semibold text-[#6344F5]">
                  View All
                </Link>
              </div>
              <div className="space-y-3">
                {data?.recentNotifications?.length ? (
                  data.recentNotifications.map((n) => (
                    <Link
                      key={n._id}
                      to={n.link || '/notifications'}
                      className={`block p-3 rounded-xl border transition-colors hover:border-[#6344F5] ${
                        n.isRead
                          ? 'bg-[var(--bg-subtle)] border-[var(--border-light)]'
                          : 'bg-[var(--accent-sky)]/50 border-[#0EA5E9]/35'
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
                  <p className="text-xs text-[var(--text-muted)]">No notifications yet.</p>
                )}
              </div>
            </SpotlightCard>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <SpotlightCard tilt={false} className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading text-base font-bold text-[var(--text-main)]">
                  Recent Applications
                </h2>
                <Link to="/poster/applications" className="text-xs font-semibold text-[#6344F5]">
                  Review All →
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
                          {a.applicant?.name}
                        </p>
                        <p className="text-xs text-[var(--text-muted)] truncate">
                          For: {a.job?.title} • {formatRelativeTime(a.submittedAt)}
                        </p>
                      </div>
                      <StatusBadge status={a.status} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[var(--text-muted)]">No applications received yet.</p>
              )}
            </SpotlightCard>

            <SpotlightCard tilt={false} className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading text-base font-bold text-[var(--text-main)]">
                  Active Projects
                </h2>
                <Link to="/poster/projects?filter=active" className="text-xs font-semibold text-[#6344F5]">
                  View Projects →
                </Link>
              </div>
              {data?.activeProjectsList?.length ? (
                <div className="space-y-3">
                  {data.activeProjectsList.map((p) => (
                    <Link
                      key={p._id}
                      to={`/projects/${p._id}`}
                      className="block p-4 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-light)] hover:border-[#0EA5E9] transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[var(--text-main)] truncate">{p.title}</p>
                        <StatusBadge status={p.status} />
                      </div>
                      <p className="text-xs text-[var(--text-muted)] mt-1 font-mono-num">
                        Freelancer: {p.freelancer?.name} • ${p.agreedBudget?.toLocaleString()}
                      </p>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[var(--text-muted)]">No active projects at the moment.</p>
              )}
            </SpotlightCard>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
