import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Clock, Paperclip, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import { EmptyState, LoadingSpinner } from '../components/FeedbackStates';
import api, { resolveFileUrl } from '../api/client';
import { formatFullTimestamp, formatRelativeTime } from '../utils/date';

const STATUS_FILTERS = [
  'all',
  'pending',
  'under_review',
  'shortlisted',
  'accepted',
  'rejected',
  'withdrawn',
];

export default function SeekerApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const loadApplications = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/applications/my', { params: { status: statusFilter } });
      setApplications(data.applications || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, [statusFilter]);

  const withdraw = async (id) => {
    try {
      await api.patch(`/applications/${id}/withdraw`);
      toast.success('Application withdrawn');
      loadApplications();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not withdraw');
    }
  };

  return (
    <DashboardLayout
      title="My Applications"
      subtitle="Track proposals, client reviews, and active hires"
      actions={
        <Link to="/jobs" className="btn-lavender px-4 py-2 text-xs">
          Find More Jobs
        </Link>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize transition-colors cursor-pointer ${
                statusFilter === s
                  ? 'bg-[#E9E5FF] text-[#292D32] border border-[#9F91F5]'
                  : 'bg-white text-[#747B85] border border-[#E3E5E8] hover:text-[#292D32]'
              }`}
            >
              {s.replace('_', ' ')}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner label="Loading applications..." />
        ) : applications.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No applications found"
            description="Browse open technology jobs and submit your first proposal."
            action={
              <Link to="/jobs" className="btn-lavender px-4 py-2 text-sm">
                Browse Jobs
              </Link>
            }
          />
        ) : (
          <div className="grid gap-4">
            {applications.map((app) => (
              <div key={app._id} className="card-surface p-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={app.status} />
                      <span className="text-xs font-semibold text-[#5243C2]">
                        {app.job?.companyName || app.jobPoster?.name}
                      </span>
                    </div>
                    <Link
                      to={`/jobs/${app.job?._id}`}
                      className="font-heading text-lg font-semibold text-[#292D32] hover:text-[#5243C2] block"
                    >
                      {app.job?.title || 'Deleted Job'}
                    </Link>
                    <p className="text-xs text-[#747B85] flex flex-wrap gap-x-4 gap-y-1">
                      <span className="inline-flex items-center gap-1">
                        <Clock size={13} /> Submitted {formatRelativeTime(app.submittedAt)} (
                        {formatFullTimestamp(app.submittedAt)})
                      </span>
                      {app.reviewedAt && (
                        <span>Reviewed: {formatFullTimestamp(app.reviewedAt)}</span>
                      )}
                    </p>
                  </div>

                  <div className="sm:text-right shrink-0">
                    <p className="font-heading text-lg font-bold text-[#292D32]">
                      ${app.expectedBudget?.toLocaleString()}
                      {app.job?.paymentType === 'hourly' ? '/hr' : ''}
                    </p>
                    <p className="text-xs text-[#747B85]">Est. {app.estimatedCompletionTime}</p>
                  </div>
                </div>

                <p className="text-sm text-[#292D32]/85 mt-4 p-4 rounded-xl bg-[#F5F5F5] border border-[#E3E5E8]">
                  {app.proposal}
                </p>

                {app.supportingDocs?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {app.supportingDocs.map((doc, idx) => (
                      <a
                        key={idx}
                        href={resolveFileUrl(doc.url)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#CFE8FF]/50 text-xs font-medium text-[#1D4E7A] hover:underline"
                      >
                        <Paperclip size={12} /> {doc.filename}
                      </a>
                    ))}
                  </div>
                )}

                <div className="mt-4 pt-4 border-t border-[#E3E5E8] flex flex-wrap items-center justify-between gap-3">
                  {app.project ? (
                    <Link
                      to={`/projects/${app.project._id}`}
                      className="btn-lavender px-4 py-2 text-xs inline-flex items-center gap-1.5"
                    >
                      Open Assigned Project <ExternalLink size={13} />
                    </Link>
                  ) : (
                    <Link
                      to={`/jobs/${app.job?._id}`}
                      className="text-xs font-semibold text-[#5243C2] hover:underline"
                    >
                      View Job Posting →
                    </Link>
                  )}

                  {['pending', 'under_review', 'shortlisted'].includes(app.status) && (
                    <button
                      type="button"
                      onClick={() => withdraw(app._id)}
                      className="px-3.5 py-1.5 rounded-xl border border-[#E3E5E8] text-xs font-semibold text-[#991B1B] hover:bg-[#FEE2E2]/50 cursor-pointer"
                    >
                      Withdraw Application
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
