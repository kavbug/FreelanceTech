import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import { EmptyState, LoadingSpinner } from '../components/FeedbackStates';
import api from '../api/client';
import { formatRelativeTime } from '../utils/date';

export default function SeekerSavedJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadSaved = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/jobs/saved/list');
      setJobs(data.jobs || []);
    } catch {
      toast.error('Failed to load saved jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSaved();
  }, []);

  const unsave = async (jobId) => {
    try {
      await api.post(`/jobs/${jobId}/save`);
      setJobs((prev) => prev.filter((j) => j._id !== jobId));
      toast.success('Removed from saved jobs');
    } catch {
      toast.error('Could not remove job');
    }
  };

  return (
    <DashboardLayout
      title="Saved Jobs"
      subtitle="Bookmarked opportunities ready for your proposal"
    >
      {loading ? (
        <LoadingSpinner label="Loading saved jobs..." />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No saved jobs yet"
          description="Bookmark interesting jobs while browsing to review and apply later."
          action={
            <Link to="/jobs" className="btn-lavender px-4 py-2 text-sm">
              Browse Jobs
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4">
          {jobs.map((job) => (
            <div key={job._id} className="card-surface p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-semibold text-[#5243C2]">{job.companyName}</span>
                  <StatusBadge status={job.status} />
                </div>
                <Link
                  to={`/jobs/${job._id}`}
                  className="font-heading text-lg font-semibold text-[#292D32] hover:text-[#5243C2]"
                >
                  {job.title}
                </Link>
                <p className="text-xs text-[#747B85] mt-1">
                  ${job.budget?.toLocaleString()}
                  {job.paymentType === 'hourly' ? '/hr' : ''} • Saved{' '}
                  {formatRelativeTime(job.savedAt)}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => unsave(job._id)}
                  className="p-2.5 rounded-xl border border-[#E3E5E8] text-[#747B85] hover:text-[#991B1B] cursor-pointer"
                  title="Remove"
                >
                  <Trash2 size={16} />
                </button>
                <Link to={`/jobs/${job._id}`} className="btn-lavender px-4 py-2 text-xs">
                  View & Apply
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
