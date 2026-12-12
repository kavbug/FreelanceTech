import { useEffect, useState } from 'react';
import { Users, Briefcase, Star, Flag, ShieldAlert, Trash2, EyeOff, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import StarRating from '../components/StarRating';
import { LoadingSpinner } from '../components/FeedbackStates';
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
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Total Users', value: stats?.totalUsers ?? 0, sub: `${stats?.suspendedUsers ?? 0} suspended`, icon: Users, bg: 'bg-[#E9E5FF]' },
              { label: 'Jobs Listed', value: stats?.totalJobs ?? 0, sub: `${stats?.openJobs ?? 0} open`, icon: Briefcase, bg: 'bg-[#CFE8FF]' },
              { label: 'Verified Reviews', value: stats?.totalReviews ?? 0, sub: `${stats?.completedProjects ?? 0} completed projects`, icon: Star, bg: 'bg-[#D9F5E5]' },
              { label: 'Pending Reports', value: stats?.pendingReports ?? 0, sub: 'Moderation queue', icon: Flag, bg: 'bg-[#FFE8D6]' },
            ].map((c) => {
              const Icon = c.icon;
              return (
                <div key={c.label} className="card-surface p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[#747B85]">{c.label}</span>
                    <div className={`w-9 h-9 rounded-xl ${c.bg} flex items-center justify-center text-[#292D32]`}>
                      <Icon size={17} />
                    </div>
                  </div>
                  <p className="font-heading text-2xl font-bold text-[#292D32] mt-2">{c.value}</p>
                  <p className="text-xs text-[#747B85]">{c.sub}</p>
                </div>
              );
            })}
          </div>

          {/* Tabs */}
          <div className="flex flex-wrap gap-2">
            {[
              ['users', `Users (${users.length})`],
              ['jobs', `Jobs (${jobs.length})`],
              ['reviews', `Reviews (${reviews.length})`],
              ['reports', `Reports (${reports.length})`],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                  tab === key
                    ? 'bg-[#E9E5FF] text-[#292D32] border border-[#9F91F5]'
                    : 'bg-white text-[#747B85] border border-[#E3E5E8]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {tab === 'users' && (
            <div className="card-surface overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F5F5F5] text-xs uppercase text-[#747B85] border-b border-[#E3E5E8]">
                  <tr>
                    <th className="px-5 py-3">User</th>
                    <th className="px-5 py-3">Role</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Last Login</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E5E8]">
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#292D32]">{u.name}</p>
                        <p className="text-xs text-[#747B85]">{u.email}</p>
                      </td>
                      <td className="px-5 py-3.5 capitalize">{u.role.replace('_', ' ')}</td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            u.isSuspended
                              ? 'bg-[#FEE2E2] text-[#991B1B]'
                              : 'bg-[#D9F5E5] text-[#175B3A]'
                          }`}
                        >
                          {u.isSuspended ? 'Suspended' : 'Active'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#747B85]">
                        {formatFullTimestamp(u.lastLoginAt)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {u.role !== 'admin' && (
                          <button
                            type="button"
                            onClick={() => toggleSuspend(u)}
                            className="px-3 py-1.5 rounded-xl border border-[#E3E5E8] text-xs font-semibold hover:bg-[#F5F5F5] inline-flex items-center gap-1 cursor-pointer"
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
            </div>
          )}

          {tab === 'jobs' && (
            <div className="space-y-3">
              {jobs.map((j) => (
                <div key={j._id} className="card-surface p-5 flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <StatusBadge status={j.status} />
                      <span className="text-xs font-semibold text-[#5243C2]">{j.companyName}</span>
                    </div>
                    <p className="font-semibold text-[#292D32]">{j.title}</p>
                    <p className="text-xs text-[#747B85]">
                      Posted by {j.postedBy?.name} • {formatFullTimestamp(j.postedAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteJob(j._id)}
                    className="p-2 rounded-xl border border-[#E3E5E8] text-[#991B1B] hover:bg-[#FEE2E2]/50 cursor-pointer"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === 'reviews' && (
            <div className="space-y-3">
              {reviews.map((r) => (
                <div key={r._id} className="card-surface p-5 flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <StarRating value={r.overallRating} size={14} showValue />
                      {r.isHidden && (
                        <span className="px-2 py-0.5 rounded-full bg-[#FEE2E2] text-[#991B1B] text-xs font-semibold">
                          Hidden
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#292D32] mt-2">"{r.writtenFeedback}"</p>
                    <p className="text-xs text-[#747B85] mt-1">
                      {r.reviewer?.name} → {r.reviewee?.name} ({r.project?.title})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleReviewHidden(r)}
                    className="px-3 py-1.5 rounded-xl border border-[#E3E5E8] text-xs font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    {r.isHidden ? <Eye size={13} /> : <EyeOff size={13} />}
                    {r.isHidden ? 'Restore' : 'Hide'}
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === 'reports' && (
            <div className="space-y-3">
              {reports.length === 0 ? (
                <div className="card-surface p-8 text-center text-sm text-[#747B85]">
                  No reports submitted yet.
                </div>
              ) : (
                reports.map((rep) => (
                  <div key={rep._id} className="card-surface p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#FFE8D6] text-[#8A4618] text-xs font-semibold uppercase">
                          {rep.targetType}
                        </span>
                        <StatusBadge status={rep.status} />
                      </div>
                      <p className="text-sm text-[#292D32] mt-2">{rep.reason}</p>
                      <p className="text-xs text-[#747B85] mt-1">
                        Reported by {rep.reporter?.name} • {formatFullTimestamp(rep.createdAt)}
                      </p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateReport(rep._id, 'action_taken')}
                        className="btn-lavender px-3 py-1.5 text-xs cursor-pointer"
                      >
                        Resolve
                      </button>
                      <button
                        type="button"
                        onClick={() => updateReport(rep._id, 'dismissed')}
                        className="px-3 py-1.5 rounded-xl border border-[#E3E5E8] text-xs font-semibold cursor-pointer"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
