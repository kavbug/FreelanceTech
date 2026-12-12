import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Users, Briefcase, Star, Flag, ShieldAlert, Trash2, EyeOff, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import StarRating from '../components/StarRating';
import { LoadingSpinner } from '../components/FeedbackStates';
import {
  AnimatedCounter,
  EASE_OUT_EXPO,
  MorphingTabs,
  SpotlightCard,
  StaggerContainer,
  StaggerItem,
} from '../components/MotionPrimitives';
import api from '../api/client';
import { formatFullTimestamp } from '../utils/date';

export default function AdminDashboardPage() {
  const [tab, setTab] = useState('users');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [sRes, uRes, jRes, revRes, repRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/admin/jobs'),
        api.get('/admin/reviews'),
        api.get('/admin/reports'),
      ]);
      setStats(sRes.data.stats);
      setUsers(uRes.data.users || []);
      setJobs(jRes.data.jobs || []);
      setReviews(revRes.data.reviews || []);
      setReports(repRes.data.reports || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load admin console');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const toggleSuspend = async (u) => {
    const next = !u.isSuspended;
    const reason = next ? window.prompt('Reason for suspension:', 'Policy violation') : '';
    if (next && reason === null) return;
    try {
      await api.patch(`/admin/users/${u._id}/suspend`, {
        isSuspended: next,
        suspensionReason: reason || '',
      });
      toast.success(next ? 'User suspended' : 'User reinstated');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const deleteJob = async (jobId) => {
    if (!window.confirm('Delete this job permanently?')) return;
    try {
      await api.delete(`/jobs/${jobId}`);
      toast.success('Job deleted');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const toggleReviewHidden = async (rev) => {
    try {
      await api.patch(`/admin/reviews/${rev._id}/moderate`, {
        isHidden: !rev.isHidden,
        moderationNote: !rev.isHidden ? 'Moderated by admin' : '',
      });
      toast.success(rev.isHidden ? 'Review restored' : 'Review hidden');
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const updateReport = async (repId, status) => {
    try {
      await api.patch(`/admin/reports/${repId}`, { status });
      toast.success(`Report marked ${status}`);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <DashboardLayout
      title="Admin Console"
      subtitle="Platform analytics, account governance, job oversight, and review moderation"
    >
      {loading ? (
        <LoadingSpinner label="Loading platform governance console..." />
      ) : (
        <div className="space-y-6">
          {/* Stats */}
          <StaggerContainer immediate className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Total Users', value: stats?.totalUsers ?? 0, sub: `${stats?.suspendedUsers ?? 0} suspended`, icon: Users, gradient: 'from-[#6344F5] to-[#4F46E5]' },
              { label: 'Jobs Listed', value: stats?.totalJobs ?? 0, sub: `${stats?.openJobs ?? 0} open`, icon: Briefcase, gradient: 'from-[#0EA5E9] to-[#2563EB]' },
              { label: 'Verified Reviews', value: stats?.totalReviews ?? 0, sub: `${stats?.completedProjects ?? 0} completed projects`, icon: Star, gradient: 'from-[#059669] to-[#10B981]' },
              { label: 'Pending Reports', value: stats?.pendingReports ?? 0, sub: 'Moderation queue', icon: Flag, gradient: 'from-[#FF5C39] to-[#F97316]' },
            ].map((c) => {
              const Icon = c.icon;
              return (
                <StaggerItem key={c.label}>
                  <SpotlightCard className="p-5 h-full card-surface-hover">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[var(--text-muted)]">{c.label}</span>
                      <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${c.gradient} flex items-center justify-center text-white shadow-sm`}>
                        <Icon size={17} />
                      </div>
                    </div>
                    <p className="font-heading text-2xl font-bold text-[var(--text-main)] mt-2">
                      <AnimatedCounter value={c.value} />
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">{c.sub}</p>
                  </SpotlightCard>
                </StaggerItem>
              );
            })}
          </StaggerContainer>

          {/* Morphing Tabs */}
          <MorphingTabs
            layoutId="admin-console-tabs"
            activeKey={tab}
            onChange={setTab}
            items={[
              { key: 'users', label: 'Users', badge: users.length, icon: Users },
              { key: 'jobs', label: 'Jobs', badge: jobs.length, icon: Briefcase },
              { key: 'reviews', label: 'Reviews', badge: reviews.length, icon: Star },
              { key: 'reports', label: 'Reports', badge: reports.length, icon: Flag },
            ]}
          />

          {/* Animated Tab Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
            >
              {tab === 'users' && (
                <SpotlightCard tilt={false} className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-[var(--bg-subtle)] text-xs uppercase text-[var(--text-muted)] border-b border-[var(--border-light)]">
                      <tr>
                        <th className="px-5 py-3">User</th>
                        <th className="px-5 py-3">Role</th>
                        <th className="px-5 py-3">Status</th>
                        <th className="px-5 py-3">Last Login</th>
                        <th className="px-5 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-light)]">
                      {users.map((u) => (
                        <tr key={u._id} className="hover:bg-[var(--bg-subtle)]/50 transition-colors">
                          <td className="px-5 py-3.5">
                            <p className="font-semibold text-[var(--text-main)]">{u.name}</p>
                            <p className="text-xs text-[var(--text-muted)]">{u.email}</p>
                          </td>
                          <td className="px-5 py-3.5 capitalize text-[var(--text-main)]">
                            {u.role.replace('_', ' ')}
                          </td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                u.isSuspended
                                  ? 'bg-[#FEE2E2] text-[#991B1B]'
                                  : 'bg-[#D1FAE5] text-[#065F46]'
                              }`}
                            >
                              {u.isSuspended ? 'Suspended' : 'Active'}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-xs text-[var(--text-muted)] font-mono-num">
                            {formatFullTimestamp(u.lastLoginAt)}
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            {u.role !== 'admin' && (
                              <button
                                type="button"
                                onClick={() => toggleSuspend(u)}
                                className="px-3 py-1.5 rounded-xl border border-[var(--border-light)] text-xs font-semibold text-[var(--text-main)] hover:bg-[var(--bg-subtle)] inline-flex items-center gap-1 cursor-pointer"
                              >
                                <ShieldAlert size={13} />
                                {u.isSuspended ? 'Reinstate' : 'Suspend'}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </SpotlightCard>
              )}

              {tab === 'jobs' && (
                <div className="space-y-3">
                  {jobs.map((j) => (
                    <SpotlightCard key={j._id} tilt={false} className="p-5 flex items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <StatusBadge status={j.status} />
                          <span className="text-xs font-semibold text-[#6344F5]">{j.companyName}</span>
                        </div>
                        <p className="font-semibold text-[var(--text-main)]">{j.title}</p>
                        <p className="text-xs text-[var(--text-muted)]">
                          Posted by {j.postedBy?.name} • {formatFullTimestamp(j.postedAt)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteJob(j._id)}
                        className="p-2 rounded-xl border border-[var(--border-light)] text-[#FF5C39] hover:bg-[#FF5C39]/10 cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </SpotlightCard>
                  ))}
                </div>
              )}

              {tab === 'reviews' && (
                <div className="space-y-3">
                  {reviews.map((r) => (
                    <SpotlightCard key={r._id} tilt={false} className="p-5 flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <StarRating value={r.overallRating} size={14} showValue />
                          {r.isHidden && (
                            <span className="px-2 py-0.5 rounded-full bg-[#FEE2E2] text-[#991B1B] text-xs font-semibold">
                              Hidden
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-[var(--text-main)] mt-2">"{r.writtenFeedback}"</p>
                        <p className="text-xs text-[var(--text-muted)] mt-1">
                          {r.reviewer?.name} → {r.reviewee?.name} ({r.project?.title})
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleReviewHidden(r)}
                        className="px-3 py-1.5 rounded-xl border border-[var(--border-light)] text-xs font-semibold text-[var(--text-main)] inline-flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        {r.isHidden ? <Eye size={13} /> : <EyeOff size={13} />}
                        {r.isHidden ? 'Restore' : 'Hide'}
                      </button>
                    </SpotlightCard>
                  ))}
                </div>
              )}

              {tab === 'reports' && (
                <div className="space-y-3">
                  {reports.length === 0 ? (
                    <SpotlightCard tilt={false} className="p-8 text-center text-sm text-[var(--text-muted)]">
                      No reports submitted yet.
                    </SpotlightCard>
                  ) : (
                    reports.map((rep) => (
                      <SpotlightCard key={rep._id} tilt={false} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-[#FFEAE2] text-[#C2410C] text-xs font-semibold uppercase">
                              {rep.targetType}
                            </span>
                            <StatusBadge status={rep.status} />
                          </div>
                          <p className="text-sm text-[var(--text-main)] mt-2">{rep.reason}</p>
                          <p className="text-xs text-[var(--text-muted)] mt-1">
                            Reported by {rep.reporter?.name} • {formatFullTimestamp(rep.createdAt)}
                          </p>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => updateReport(rep._id, 'action_taken')}
                            className="btn-prism px-3 py-1.5 text-xs cursor-pointer"
                          >
                            Resolve
                          </button>
                          <button
                            type="button"
                            onClick={() => updateReport(rep._id, 'dismissed')}
                            className="px-3 py-1.5 rounded-xl border border-[var(--border-light)] text-xs font-semibold text-[var(--text-main)] cursor-pointer"
                          >
                            Dismiss
                          </button>
                        </div>
                      </SpotlightCard>
                    ))
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </DashboardLayout>
  );
}
