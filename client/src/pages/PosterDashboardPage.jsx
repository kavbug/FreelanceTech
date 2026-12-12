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
        <Link to="/poster/post-job" className="btn-sky px-4 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5">
          <PlusCircle size={15} /> Post a Job
        </Link>
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading client dashboard..." />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { label: 'Total Jobs Posted', value: data?.stats?.totalJobsPosted ?? 0, icon: Briefcase, bg: 'bg-[#E9E5FF]' },
              { label: 'Open Jobs', value: data?.stats?.openJobs ?? 0, icon: FolderOpen, bg: 'bg-[#D9F5E5]' },
              { label: 'Total Applications', value: data?.stats?.totalApplications ?? 0, icon: Users, bg: 'bg-[#CFE8FF]' },
              { label: 'Active Projects', value: data?.stats?.activeProjects ?? 0, icon: FolderKanban, bg: 'bg-[#FFE8D6]' },
              { label: 'Completed Projects', value: data?.stats?.completedProjects ?? 0, icon: CheckCircle2, bg: 'bg-[#D9F5E5]' },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.label} className="card-surface p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[#747B85]">{card.label}</span>
                    <div className={`w-9 h-9 rounded-xl ${card.bg} flex items-center justify-center text-[#292D32]`}>
                      <Icon size={17} />
                    </div>
                  </div>
                  <p className="font-heading text-2xl font-bold text-[#292D32] mt-2">{card.value}</p>
                </div>
              );
            })}
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 card-surface p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading text-base font-semibold text-[#292D32]">
                  Applicants per Job Listing
                </h2>
                <Link to="/poster/jobs" className="text-xs font-semibold text-[#5243C2] hover:underline">
                  Manage Jobs →
                </Link>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.jobApplicantChart || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E3E5E8" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#747B85' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#747B85' }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #E3E5E8',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="applicants" name="Applicants" fill="#7DBCF5" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="hired" name="Hired" fill="#68C895" radius={[8, 8, 0, 0]} />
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
                      className={`block p-3 rounded-xl border ${
                        n.isRead ? 'bg-white border-[#E3E5E8]' : 'bg-[#F0F7FF] border-[#B7DBFF]'
                      }`}
                    >
                      <p className="text-xs font-semibold text-[#292D32] truncate">{n.title}</p>
                      <p className="text-xs text-[#747B85] mt-0.5 line-clamp-2">{n.message}</p>
                      <p className="text-[11px] text-[#747B85] mt-1">{formatRelativeTime(n.createdAt)}</p>
                    </Link>
                  ))
                ) : (
                  <p className="text-xs text-[#747B85]">No notifications yet.</p>
                )}
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="card-surface p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading text-base font-semibold text-[#292D32]">
                  Recent Applications
                </h2>
                <Link to="/poster/applications" className="text-xs font-semibold text-[#5243C2]">
                  Review All →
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
                          {a.applicant?.name}
                        </p>
                        <p className="text-xs text-[#747B85] truncate">
                          For: {a.job?.title} • {formatRelativeTime(a.submittedAt)}
                        </p>
                      </div>
                      <StatusBadge status={a.status} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#747B85]">No applications received yet.</p>
              )}
            </div>

            <div className="card-surface p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading text-base font-semibold text-[#292D32]">
                  Active Projects
                </h2>
                <Link to="/poster/projects?filter=active" className="text-xs font-semibold text-[#5243C2]">
                  View Projects →
                </Link>
              </div>
              {data?.activeProjectsList?.length ? (
                <div className="space-y-3">
                  {data.activeProjectsList.map((p) => (
                    <Link
                      key={p._id}
                      to={`/projects/${p._id}`}
                      className="block p-4 rounded-xl bg-[#F5F5F5] border border-[#E3E5E8] hover:border-[#7DBCF5]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[#292D32] truncate">{p.title}</p>
                        <StatusBadge status={p.status} />
                      </div>
                      <p className="text-xs text-[#747B85] mt-1">
                        Freelancer: {p.freelancer?.name} • ${p.agreedBudget?.toLocaleString()}
                      </p>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#747B85]">No active projects at the moment.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
