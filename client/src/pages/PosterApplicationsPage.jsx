import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Users,
  CheckCircle2,
  XCircle,
  Sparkles,
  Download,
  Paperclip,
  ExternalLink,
} from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import Avatar from '../components/Avatar';
import StarRating from '../components/StarRating';
import StatusBadge from '../components/StatusBadge';
import { EmptyState, LoadingSpinner } from '../components/FeedbackStates';
import api, { resolveFileUrl } from '../api/client';
import { formatFullTimestamp } from '../utils/date';

export default function PosterApplicationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [jobId, setJobId] = useState(searchParams.get('jobId') || '');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [jobsRes, appsRes] = await Promise.all([
        api.get('/jobs/my'),
        api.get('/applications/poster', { params: { jobId, status: statusFilter } }),
      ]);
      setJobs(jobsRes.data.jobs || []);
      setApplications(appsRes.data.applications || []);
    } catch {
      toast.error('Failed to load applicants');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [jobId, statusFilter]);

  const updateStatus = async (appId, status) => {
    try {
      const { data } = await api.patch(`/applications/${appId}/status`, { status });
      toast.success(data.message);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  return (
    <DashboardLayout
      title="Applicants & Proposals"
      subtitle="Compare freelancer ratings, work history, and hire candidates"
    >
      <div className="space-y-5">
        {/* Filters */}
        <div className="card-surface p-4 flex flex-col sm:flex-row gap-3">
          <select
            value={jobId}
            onChange={(e) => {
              setJobId(e.target.value);
              setSearchParams(e.target.value ? { jobId: e.target.value } : {});
            }}
            className="input-field sm:flex-1"
          >
            <option value="">All Job Listings</option>
            {jobs.map((j) => (
              <option key={j._id} value={j._id}>
                {j.title} ({j.applicantsCount || 0} applicants)
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field sm:w-52"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="under_review">Under Review</option>
            <option value="shortlisted">Shortlisted</option>
            <option value="accepted">Accepted / Hired</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading applicants..." />
        ) : applications.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No applications match this filter"
            description="When freelancers apply to your jobs, you can compare their ratings and hire them here."
          />
        ) : (
          <div className="grid gap-4">
            {applications.map((app) => {
              const fp = app.applicantProfile || {};
              return (
                <div key={app._id} className="card-surface p-6 space-y-4">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <Avatar src={fp.avatarUrl} name={app.applicant?.name} size="lg" />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            to={`/freelancers/${app.applicant?._id}`}
                            className="font-heading font-semibold text-base text-[#292D32] hover:text-[#5243C2]"
                          >
                            {app.applicant?.name}
                          </Link>
                          <StatusBadge status={app.status} />
                        </div>
                        <p className="text-xs text-[#747B85] mt-0.5">
                          {fp.headline || 'Technology Freelancer'}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-[#747B85]">
                          <span className="inline-flex items-center gap-1">
                            <StarRating value={fp.averageRating || 0} size={13} showValue />(
                            {fp.totalReviews || 0} reviews)
                          </span>
                          <span>• {fp.completedProjectsCount || 0} completed projects</span>
                          <span>• For: {app.job?.title}</span>
                        </div>
                      </div>
                    </div>

                    <div className="lg:text-right shrink-0">
                      <p className="font-heading text-xl font-bold text-[#292D32]">
                        ${app.expectedBudget?.toLocaleString()}
                        {app.job?.paymentType === 'hourly' ? '/hr' : ''}
                      </p>
                      <p className="text-xs text-[#747B85]">
                        Est. {app.estimatedCompletionTime} • Applied{' '}
                        {formatFullTimestamp(app.submittedAt)}
                      </p>
                    </div>
                  </div>

                  {/* Skills */}
                  {fp.skills?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {fp.skills.slice(0, 7).map((s) => (
                        <span
                          key={s}
                          className="px-2.5 py-0.5 rounded-lg bg-[#E9E5FF]/50 text-xs font-medium text-[#292D32]"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Proposal */}
                  <div className="p-4 rounded-xl bg-[#F5F5F5] border border-[#E3E5E8] text-sm text-[#292D32]/90">
                    {app.proposal}
                  </div>

                  {/* Supporting docs & resume */}
                  <div className="flex flex-wrap gap-3">
                    <Link
                      to={`/freelancers/${app.applicant?._id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#5243C2] hover:underline"
                    >
                      View Full Freelancer Profile <ExternalLink size={12} />
                    </Link>
                    {fp.resumeUrl && (
                      <a
                        href={resolveFileUrl(fp.resumeUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4E7A] hover:underline"
                      >
                        <Download size={12} /> Download Resume
                      </a>
                    )}
                    {app.supportingDocs?.map((doc, idx) => (
                      <a
                        key={idx}
                        href={resolveFileUrl(doc.url)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4E7A] hover:underline"
                      >
                        <Paperclip size={12} /> {doc.filename}
                      </a>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="pt-4 border-t border-[#E3E5E8] flex flex-wrap items-center justify-between gap-3">
                    {app.project ? (
                      <Link
                        to={`/projects/${app.project._id}`}
                        className="btn-lavender px-4 py-2 text-xs inline-flex items-center gap-1.5"
                      >
                        Open Project Workspace <ExternalLink size={13} />
                      </Link>
                    ) : (
                      <span className="text-xs text-[#747B85]">
                        Accepting an applicant automatically creates an active project record.
                      </span>
                    )}

                    {['pending', 'under_review', 'shortlisted'].includes(app.status) && (
                      <div className="flex flex-wrap gap-2">
                        {app.status !== 'shortlisted' && (
                          <button
                            type="button"
                            onClick={() => updateStatus(app._id, 'shortlisted')}
                            className="btn-lavender px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Sparkles size={14} /> Shortlist
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => updateStatus(app._id, 'accepted')}
                          className="px-4 py-2 rounded-xl bg-[#D9F5E5] border border-[#B6E8CA] text-[#175B3A] hover:bg-[#C3EED6] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <CheckCircle2 size={14} /> Hire & Create Project
                        </button>
                        <button
                          type="button"
                          onClick={() => updateStatus(app._id, 'rejected')}
                          className="px-3.5 py-2 rounded-xl border border-[#E3E5E8] text-xs font-semibold text-[#991B1B] hover:bg-[#FEE2E2]/50 inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <XCircle size={14} /> Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
