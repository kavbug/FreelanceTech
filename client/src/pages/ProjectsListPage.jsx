import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FolderKanban, Clock, ArrowRight } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import { EmptyState, LoadingSpinner } from '../components/FeedbackStates';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatShortDate } from '../utils/date';

export default function ProjectsListPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialFilter = searchParams.get('filter') || 'all';
  const [filter, setFilter] = useState(initialFilter);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setFilter(searchParams.get('filter') || 'all');
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    api
      .get('/projects')
      .then(({ data }) => setProjects(data.projects || []))
      .catch((err) => toast.error(err.response?.data?.message || 'Failed to load projects'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = projects.filter((p) => {
    if (filter === 'active') {
      return ['not_started', 'in_progress', 'submitted_for_review', 'revision_requested'].includes(
        p.status
      );
    }
    if (filter === 'completed') return p.status === 'completed';
    return true;
  });

  const tabs = [
    { key: 'all', label: 'All Projects' },
    { key: 'active', label: 'Active Projects' },
    { key: 'completed', label: 'Completed Projects' },
  ];

  return (
    <DashboardLayout
      title={user?.role === 'job_poster' ? 'Client Projects' : 'My Projects'}
      subtitle="Monitor project deliverables, timelines, and completion approvals"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setFilter(t.key);
                setSearchParams(t.key === 'all' ? {} : { filter: t.key });
              }}
              className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                filter === t.key
                  ? 'bg-[#E9E5FF] text-[#292D32] border border-[#9F91F5]'
                  : 'bg-white text-[#747B85] border border-[#E3E5E8]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner label="Loading projects..." />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="No projects in this view"
            description="Projects are automatically created when a job poster accepts an application."
          />
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {filtered.map((p) => (
              <div key={p._id} className="card-surface card-surface-hover p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <StatusBadge status={p.status} />
                    <span className="font-heading font-bold text-[#292D32]">
                      ${p.agreedBudget?.toLocaleString()}
                      {p.paymentType === 'hourly' ? '/hr' : ''}
                    </span>
                  </div>
                  <Link
                    to={`/projects/${p._id}`}
                    className="font-heading text-lg font-semibold text-[#292D32] hover:text-[#5243C2] block"
                  >
                    {p.title}
                  </Link>
                  <p className="text-xs text-[#747B85] mt-1">
                    {user?.role === 'job_poster'
                      ? `Freelancer: ${p.freelancer?.name}`
                      : `Client: ${p.client?.name}`}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#E3E5E8] flex items-center justify-between text-xs text-[#747B85]">
                  <span className="inline-flex items-center gap-1">
                    <Clock size={13} /> Due: {formatShortDate(p.expectedCompletionAt)}
                  </span>
                  <Link
                    to={`/projects/${p._id}`}
                    className="font-semibold text-[#5243C2] inline-flex items-center gap-1 hover:underline"
                  >
                    Open Project <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
