import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Clock,
  DollarSign,
  Users,
  Building2,
  MapPin,
  Flag,
  Send,
  Paperclip,
  CheckCircle2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import { LoadingSpinner } from '../components/FeedbackStates';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatFullTimestamp, formatRelativeTime, formatShortDate } from '../utils/date';

export default function JobDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [userApplication, setUserApplication] = useState(null);
  const [loading, setLoading] = useState(true);

  const [proposal, setProposal] = useState('');
  const [expectedBudget, setExpectedBudget] = useState('');
  const [estimatedCompletionTime, setEstimatedCompletionTime] = useState('');
  const [files, setFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');

  const loadJob = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/jobs/${id}`);
      setJob(data.job);
      setIsSaved(data.isSaved);
      setUserApplication(data.userApplication);
      setExpectedBudget(data.job?.budget || '');
      setEstimatedCompletionTime(data.job?.estimatedDuration || '');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Job not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJob();
  }, [id]);

  const handleSave = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      const { data } = await api.post(`/jobs/${id}/save`);
      setIsSaved(data.saved);
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update saved job');
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('jobId', id);
      fd.append('proposal', proposal);
      fd.append('expectedBudget', expectedBudget);
      fd.append('estimatedCompletionTime', estimatedCompletionTime);
      for (const f of files) {
        fd.append('supportingDocs', f);
      }
      const { data } = await api.post('/applications', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setUserApplication(data.application);
      setJob((prev) => ({ ...prev, applicantsCount: (prev.applicantsCount || 0) + 1 }));
      toast.success('Application submitted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReport = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/reports', {
        targetType: 'job',
        targetId: id,
        reason: reportReason,
      });
      toast.success('Report submitted to administrators');
      setReportOpen(false);
      setReportReason('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit report');
    }
  };

  const body = loading ? (
    <LoadingSpinner label="Loading job details..." />
  ) : !job ? (
    <div className="card-surface p-8 text-center">
      <p className="font-semibold text-[#292D32]">Job not found.</p>
      <Link to="/jobs" className="btn-lavender px-4 py-2 text-sm mt-4 inline-block">
        Back to Jobs
      </Link>
    </div>
  ) : (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/jobs"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#747B85] hover:text-[#292D32]"
        >
          <ArrowLeft size={16} /> Back to Browse Jobs
        </Link>
        {user && (
          <button
            type="button"
            onClick={() => setReportOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#747B85] hover:text-[#991B1B] cursor-pointer"
          >
            <Flag size={14} /> Report Listing
          </button>
        )}
      </div>

      {reportOpen && (
        <form onSubmit={handleReport} className="card-surface p-4 flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            required
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            placeholder="Describe why you are reporting this job..."
            className="input-field flex-1"
          />
          <button type="submit" className="btn-dark px-4 py-2 text-sm cursor-pointer">
            Submit Report
          </button>
        </form>
      )}

      <div className="grid lg:grid-cols-3 gap-6 items-start">
        {/* Left Main Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card-surface overflow-hidden">
            <div className="h-2 w-full bg-gradient-to-r from-[#9F91F5] via-[#7DBCF5] to-[#6EE7B7]" />
            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <StatusBadge status={job.status} />
                <span className="px-3 py-0.5 rounded-full text-xs font-medium bg-[#EFEAFF] border border-[#D7CFFF] text-[#5243C2]">
                  {job.category}
                </span>
                <span className="px-3 py-0.5 rounded-full text-xs font-medium bg-[#F2F4F8] text-[#1E232A] capitalize">
                  {job.experienceLevel} level
                </span>
              </div>

              <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#1E232A] leading-tight">
                {job.title}
              </h1>

              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#667085]">
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={14} /> Posted {formatRelativeTime(job.postedAt)} (
                  {formatFullTimestamp(job.postedAt)})
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar size={14} /> Deadline: {formatShortDate(job.applicationDeadline)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users size={14} /> {job.applicantsCount || 0} applicants •{' '}
                  {job.freelancersRequired} role{job.freelancersRequired > 1 ? 's' : ''}
                </span>
              </div>

              <div className="mt-6 pt-6 border-t border-[#E4E7EC]">
                <h2 className="font-heading text-base font-semibold text-[#1E232A] mb-2.5">
                  Project Description
                </h2>
                <p className="text-sm text-[#1E232A]/90 whitespace-pre-line leading-relaxed">
                  {job.description}
                </p>
              </div>

              <div className="mt-6 pt-6 border-t border-[#E4E7EC]">
                <h2 className="font-heading text-base font-semibold text-[#1E232A] mb-3">
                  Required Technical Skills
                </h2>
                <div className="flex flex-wrap gap-2">
                  {job.requiredSkills?.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1.5 rounded-xl bg-[#EFEAFF]/70 border border-[#D7CFFF] text-xs font-semibold text-[#1E232A]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Application Section (for Job Seekers or Guests) */}
          {(!user || user.role === 'job_seeker') && (
            <div className="card-surface p-6 sm:p-8">
              <h2 className="font-heading text-xl font-bold text-[#292D32] mb-2">
                Submit Your Proposal
              </h2>

              {userApplication ? (
                <div className="p-5 rounded-2xl bg-[#D9F5E5]/60 border border-[#B6E8CA] space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 font-semibold text-sm text-[#175B3A]">
                      <CheckCircle2 size={18} /> You already applied to this job
                    </span>
                    <StatusBadge status={userApplication.status} />
                  </div>
                  <p className="text-xs text-[#292D32]">
                    Submitted {formatFullTimestamp(userApplication.submittedAt)} • Proposed Budget: $
                    {userApplication.expectedBudget?.toLocaleString()} • Timeline:{' '}
                    {userApplication.estimatedCompletionTime}
                  </p>
                  <Link
                    to="/seeker/applications"
                    className="inline-block text-xs font-semibold text-[#5243C2] hover:underline pt-1"
                  >
                    Manage in My Applications →
                  </Link>
                </div>
              ) : !user ? (
                <div className="p-5 rounded-2xl bg-[#F5F5F5] border border-[#E3E5E8] flex flex-col sm:flex-row items-center justify-between gap-4">
                  <p className="text-sm text-[#747B85]">
                    Sign in as a Job Seeker to submit your proposal and supporting documents.
                  </p>
                  <Link to="/login" className="btn-lavender px-5 py-2.5 text-sm shrink-0">
                    Sign In to Apply
                  </Link>
                </div>
              ) : job.status !== 'open' ? (
                <p className="text-sm text-[#747B85]">
                  This job is currently <strong>{job.status}</strong> and is not accepting new
                  applications.
                </p>
              ) : (
                <form onSubmit={handleApply} className="space-y-4 mt-4">
                  <div>
                    <label className="block text-sm font-medium text-[#292D32] mb-1.5">
                      Cover Letter / Technical Proposal
                    </label>
                    <textarea
                      rows={5}
                      required
                      minLength={20}
                      value={proposal}
                      onChange={(e) => setProposal(e.target.value)}
                      placeholder="Outline your relevant experience, architecture approach, and deliverables..."
                      className="input-field"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-[#292D32] mb-1.5">
                        Expected Budget ($ {job.paymentType === 'hourly' ? '/hr' : 'total'})
                      </label>
                      <input
                        type="number"
                        required
                        min={10}
                        value={expectedBudget}
                        onChange={(e) => setExpectedBudget(e.target.value)}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#292D32] mb-1.5">
                        Estimated Completion Time
                      </label>
                      <input
                        type="text"
                        required
                        value={estimatedCompletionTime}
                        onChange={(e) => setEstimatedCompletionTime(e.target.value)}
                        placeholder="e.g., 4 weeks"
                        className="input-field"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#292D32] mb-1.5">
                      Supporting Documents (Optional, up to 3 files: PDF/DOC/Images)
                    </label>
                    <label className="flex items-center gap-2 px-4 py-3 rounded-xl border border-dashed border-[#D2D6DC] bg-[#F5F5F5] hover:bg-[#E9E5FF]/30 cursor-pointer text-sm text-[#747B85]">
                      <Paperclip size={16} />
                      <span>
                        {files.length > 0
                          ? `${files.length} file(s) selected: ${files.map((f) => f.name).join(', ')}`
                          : 'Attach proposal deck, architecture diagram, or portfolio PDF'}
                      </span>
                      <input
                        type="file"
                        multiple
                        className="hidden"
                        onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 3))}
                      />
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-lavender px-6 py-3 text-sm inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Send size={16} />
                    {submitting ? 'Submitting Proposal...' : 'Submit Application'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Right Sidebar */}
        <div className="space-y-5 lg:sticky lg:top-24">
          <div className="card-surface p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#747B85]">
                Budget & Terms
              </span>
              {(!user || user.role === 'job_seeker') && (
                <button
                  type="button"
                  onClick={handleSave}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                    isSaved
                      ? 'bg-[#FFE8D6] border-[#F8D0B0] text-[#8A4618]'
                      : 'bg-white border-[#E3E5E8] text-[#292D32]'
                  }`}
                >
                  <Bookmark size={14} className={isSaved ? 'fill-current' : ''} />
                  {isSaved ? 'Saved' : 'Save Job'}
                </button>
              )}
            </div>

            <div className="p-4 rounded-2xl bg-[#D9F5E5]/50 border border-[#B6E8CA]">
              <div className="flex items-center gap-2 text-[#175B3A]">
                <DollarSign size={20} />
                <span className="font-heading text-2xl font-bold">
                  ${job.budget?.toLocaleString()}
                  {job.paymentType === 'hourly' ? '/hr' : ''}
                </span>
              </div>
              <p className="text-xs text-[#175B3A]/80 mt-1 capitalize">
                {job.paymentType === 'fixed' ? 'Fixed Price Contract' : 'Hourly Rate'} • Est.{' '}
                {job.estimatedDuration}
              </p>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#747B85]">Experience</span>
                <span className="font-medium capitalize text-[#292D32]">{job.experienceLevel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#747B85]">Openings</span>
                <span className="font-medium text-[#292D32]">{job.freelancersRequired}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#747B85]">Last Updated</span>
                <span className="font-medium text-[#292D32]">
                  {formatRelativeTime(job.updatedAt)}
                </span>
              </div>
            </div>
          </div>

          <div className="card-surface p-6 space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#747B85]">
              About the Client
            </span>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#CFE8FF] flex items-center justify-center text-[#1D4E7A]">
                <Building2 size={20} />
              </div>
              <div>
                <p className="font-semibold text-[#292D32]">
                  {job.posterProfile?.companyName || job.companyName}
                </p>
                <p className="text-xs text-[#747B85]">
                  {job.posterProfile?.industry || 'Technology'} •{' '}
                  {job.posterProfile?.companySize || 'Team'}
                </p>
              </div>
            </div>
            {job.posterProfile?.location && (
              <p className="text-xs text-[#747B85] inline-flex items-center gap-1.5">
                <MapPin size={14} /> {job.posterProfile.location}
              </p>
            )}
            {job.posterProfile?.bio && (
              <p className="text-xs text-[#747B85] leading-relaxed">{job.posterProfile.bio}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  if (user) {
    return (
      <DashboardLayout title="Job Details" subtitle={job?.title || 'Opportunity overview'}>
        {body}
      </DashboardLayout>
    );
  }

  return (
    <div className="min-h-screen ambient-canvas flex flex-col">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full animate-fade-up">{body}</div>
    </div>
  );
}
