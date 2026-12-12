import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, PlusCircle, Edit3, Trash2, Users, Lock, Unlock } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import { EmptyState, LoadingSpinner } from '../components/FeedbackStates';
import api from '../api/client';
import { formatFullTimestamp, formatShortDate } from '../utils/date';

export default function ManageJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadJobs = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/jobs/my');
      setJobs(data.jobs || []);
    } catch {
      toast.error('Failed to load your jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const toggleStatus = async (job) => {
    const nextStatus = job.status === 'open' ? 'closed' : 'open';
    try {
      await api.put(`/jobs/${job._id}`, { status: nextStatus });
      toast.success(`Job marked as ${nextStatus}`);
      loadJobs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const deleteJob = async (jobId) => {
    if (!window.confirm('Delete this job listing? This cannot be undone.')) return;
    try {
      await api.delete(`/jobs/${jobId}`);
      setJobs((prev) => prev.filter((j) => j._id !== jobId));
      toast.success('Job deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete job');
    }
  };

  return (
    <DashboardLayout
      title="Manage Job Listings"
      subtitle="Edit details, review applicants, or close positions"
      actions={
        <Link to="/poster/post-job" className="btn-sky px-4 py-2 text-xs inline-flex items-center gap-1.5">
          <PlusCircle size={15} /> Post a Job
        </Link>
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading your job listings..." />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No jobs posted yet"
          description="Create your first job listing to start receiving proposals from verified tech freelancers."
          action={
            <Link to="/poster/post-job" className="btn-sky px-4 py-2 text-sm">
              Post a Job
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4">
          {jobs.map((job) => (
            <div key={job._id} className="card-surface p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={job.status} />
                    <span className="text-xs text-[#747B85]">{job.category}</span>
                  </div>
                  <Link
                    to={`/jobs/${job._id}`}
                    className="font-heading text-lg font-semibold text-[#292D32] hover:text-[#5243C2] block"
                  >
                    {job.title}
                  </Link>
                  <p className="text-xs text-[#747B85]">
                    Posted: {formatFullTimestamp(job.postedAt)} • Updated:{' '}
                    {formatFullTimestamp(job.updatedAt)} • Deadline:{' '}
                    {formatShortDate(job.applicationDeadline)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link
                    to={`/poster/applications?jobId=${job._id}`}
                    className="btn-lavender px-3.5 py-2 text-xs inline-flex items-center gap-1.5"
                  >
                    <Users size={14} /> Applicants ({job.applicantsCount || 0})
                  </Link>
                  <Link
                    to={`/poster/jobs/${job._id}/edit`}
                    className="px-3 py-2 rounded-xl border border-[#E3E5E8] text-xs font-semibold text-[#292D32] hover:bg-[#F5F5F5] inline-flex items-center gap-1"
                  >
                    <Edit3 size={14} /> Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleStatus(job)}
                    className="px-3 py-2 rounded-xl border border-[#E3E5E8] text-xs font-semibold text-[#292D32] hover:bg-[#F5F5F5] inline-flex items-center gap-1 cursor-pointer"
                  >
                    {job.status === 'open' ? (
                      <>
                        <Lock size={14} /> Close
                      </>
                    ) : (
                      <>
                        <Unlock size={14} /> Reopen
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteJob(job._id)}
                    className="p-2 rounded-xl border border-[#E3E5E8] text-[#991B1B] hover:bg-[#FEE2E2]/50 cursor-pointer"
                    title="Delete job"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
