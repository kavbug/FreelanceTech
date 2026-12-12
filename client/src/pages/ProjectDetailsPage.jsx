import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  Play,
  Send,
  RotateCcw,
  Star,
  Clock,
  ExternalLink,
} from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import StarRating from '../components/StarRating';
import Avatar from '../components/Avatar';
import { LoadingSpinner } from '../components/FeedbackStates';
import { EASE_OUT_EXPO, SpotlightCard } from '../components/MotionPrimitives';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatFullTimestamp, formatShortDate } from '../utils/date';

const MILESTONE_STEPS = [
  { key: 'not_started', label: 'Hired' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'submitted_for_review', label: 'In Review' },
  { key: 'completed', label: 'Completed' },
];

export default function ProjectDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [review, setReview] = useState(null);
  const [freelancerProfile, setFreelancerProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Action inputs
  const [note, setNote] = useState('');
  const [deliverableUrl, setDeliverableUrl] = useState('');
  const [actionBusy, setActionBusy] = useState(false);

  // Review form state
  const [reviewForm, setReviewForm] = useState({
    overallRating: 5,
    technicalSkillsRating: 5,
    communicationRating: 5,
    workQualityRating: 5,
    timelinessRating: 5,
    writtenFeedback: '',
  });
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadProject = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const { data } = await api.get(`/projects/${id}`);
      setProject(data.project);
      setReview(data.review);
      setFreelancerProfile(data.freelancerProfile);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Unable to load project');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProject();
  }, [id]);

  const handleStatusChange = async (status) => {
    setActionBusy(true);
    try {
      const { data } = await api.patch(`/projects/${id}/status`, {
        status,
        note,
        deliverableUrl,
      });
      setProject((prev) => ({ ...prev, ...data.project }));
      setNote('');
      toast.success('Project status updated!');
      loadProject();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update project');
    } finally {
      setActionBusy(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const { data } = await api.post('/reviews', {
        projectId: project._id,
        ...reviewForm,
      });
      setReview(data.review);
      toast.success('Verified review submitted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const isClient = project && String(project.client?._id) === String(user?._id);
  const isFreelancer = project && String(project.freelancer?._id) === String(user?._id);

  const currentStepIdx = project
    ? project.status === 'revision_requested'
      ? 1
      : Math.max(
          0,
          MILESTONE_STEPS.findIndex((s) => s.key === project.status)
        )
    : 0;

  return (
    <DashboardLayout
      title={project?.title || 'Project Workspace'}
      subtitle="Milestone tracking, deliverable submissions, and verified feedback"
    >
      {loading ? (
        <LoadingSpinner label="Loading project workspace..." />
      ) : errorMsg ? (
        <SpotlightCard tilt={false} className="p-8 text-center">
          <p className="font-semibold text-[#FF5C39]">{errorMsg}</p>
          <Link
            to={user?.role === 'job_poster' ? '/poster/projects' : '/seeker/projects'}
            className="btn-prism px-4 py-2 text-sm mt-4 inline-block"
          >
            Back to Projects
          </Link>
        </SpotlightCard>
      ) : (
        <div className="space-y-6">
          <Link
            to={user?.role === 'job_poster' ? '/poster/projects' : '/seeker/projects'}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-muted)] hover:text-[var(--text-main)]"
          >
            <ArrowLeft size={16} /> Back to Projects
          </Link>

          {/* Animated Milestone Progress Tracker */}
          {project.status !== 'cancelled' && (
            <SpotlightCard tilt={false} className="p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-[#6344F5]">
                  Live Milestone Progress
                </span>
                <StatusBadge status={project.status} />
              </div>
              <div className="relative grid grid-cols-4 gap-2">
                <div className="absolute top-4 left-[12%] right-[12%] h-1 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(currentStepIdx / (MILESTONE_STEPS.length - 1)) * 100}%` }}
                    transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
                    className="h-full bg-gradient-to-r from-[#6344F5] via-[#0EA5E9] to-[#10B981]"
                  />
                </div>
                {MILESTONE_STEPS.map((step, idx) => {
                  const done = idx <= currentStepIdx;
                  return (
                    <div key={step.key} className="relative z-10 flex flex-col items-center text-center">
                      <motion.div
                        initial={{ scale: 0.8 }}
                        animate={{ scale: idx === currentStepIdx ? 1.12 : 1 }}
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors ${
                          done
                            ? 'bg-gradient-to-br from-[#6344F5] to-[#0EA5E9] border-white text-white shadow-md'
                            : 'bg-[var(--bg-card-solid)] border-[var(--border-light)] text-[var(--text-muted)]'
                        }`}
                      >
                        {idx + 1}
                      </motion.div>
                      <span
                        className={`text-[11px] font-semibold mt-2 ${
                          done ? 'text-[var(--text-main)]' : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </SpotlightCard>
          )}

          <div className="grid lg:grid-cols-3 gap-6 items-start">
            {/* Main Column */}
            <div className="lg:col-span-2 space-y-6">
              {/* Project Overview */}
              <SpotlightCard tilt={false} className="p-6 sm:p-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <StatusBadge status={project.status} />
                  <span className="font-heading text-xl font-bold font-mono-num text-[var(--text-main)]">
                    ${project.agreedBudget?.toLocaleString()}
                    {project.paymentType === 'hourly' ? '/hr' : ''}
                  </span>
                </div>
                <h2 className="font-heading text-2xl font-bold text-[var(--text-main)]">{project.title}</h2>
                <p className="text-sm text-[var(--text-muted)] whitespace-pre-line">{project.description}</p>

                {project.deliverableUrl && (
                  <div className="p-3.5 rounded-xl bg-[var(--accent-sky)]/50 border border-[#0EA5E9]/35 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[#0EA5E9]">Submitted Deliverable</p>
                      <p className="text-xs text-[var(--text-main)] mt-0.5">{project.submissionNote}</p>
                    </div>
                    <a
                      href={project.deliverableUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-sky px-3 py-1.5 text-xs inline-flex items-center gap-1 shrink-0"
                    >
                      Open Link <ExternalLink size={12} />
                    </a>
                  </div>
                )}

                {project.revisionNote && project.status === 'revision_requested' && (
                  <div className="p-3.5 rounded-xl bg-[#FFEAE2] border border-[#FDBA74]">
                    <p className="text-xs font-semibold text-[#C2410C]">Revision Requested</p>
                    <p className="text-xs text-[#14161F] mt-0.5">{project.revisionNote}</p>
                  </div>
                )}
              </SpotlightCard>

              {/* Role-Specific Workflow Controls */}
              {isFreelancer && project.status !== 'completed' && project.status !== 'cancelled' && (
                <SpotlightCard tilt={false} className="p-6 space-y-4">
                  <h3 className="font-heading text-lg font-bold text-[var(--text-main)]">
                    Freelancer Actions
                  </h3>

                  {project.status === 'not_started' && (
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={() => handleStatusChange('in_progress')}
                      className="btn-prism px-5 py-2.5 text-sm inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Play size={16} /> Start Working on Project
                    </button>
                  )}

                  {['in_progress', 'revision_requested', 'not_started'].includes(
                    project.status
                  ) && (
                    <div className="space-y-3 pt-2 border-t border-[var(--border-light)]">
                      <p className="text-sm font-medium text-[var(--text-main)]">Submit Deliverables for Review</p>
                      <input
                        type="url"
                        value={deliverableUrl}
                        onChange={(e) => setDeliverableUrl(e.target.value)}
                        placeholder="Deliverable URL (GitHub PR, staging link, or Drive)"
                        className="input-field"
                      />
                      <textarea
                        rows={3}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Summarize what you built and instructions for verification..."
                        className="input-field"
                      />
                      <button
                        type="button"
                        disabled={actionBusy}
                        onClick={() => handleStatusChange('submitted_for_review')}
                        className="btn-sky px-5 py-2.5 text-sm inline-flex items-center gap-2 cursor-pointer"
                      >
                        <Send size={16} /> Submit for Client Review
                      </button>
                    </div>
                  )}
                </SpotlightCard>
              )}

              {isClient && project.status !== 'completed' && project.status !== 'cancelled' && (
                <SpotlightCard tilt={false} className="p-6 space-y-4">
                  <h3 className="font-heading text-lg font-bold text-[var(--text-main)]">
                    Client Review Controls
                  </h3>
                  <textarea
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Optional feedback note for approval or revision..."
                    className="input-field"
                  />
                  <div className="flex flex-wrap gap-3">
                    {['submitted_for_review', 'in_progress'].includes(project.status) && (
                      <button
                        type="button"
                        disabled={actionBusy}
                        onClick={() => handleStatusChange('completed')}
                        className="px-5 py-2.5 rounded-xl bg-[#D1FAE5] border border-[#A7F3D0] text-[#065F46] hover:bg-[#A7F3D0] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
                      >
                        <CheckCircle2 size={16} /> Approve & Mark Completed
                      </button>
                    )}
                    {project.status === 'submitted_for_review' && (
                      <button
                        type="button"
                        disabled={actionBusy}
                        onClick={() => handleStatusChange('revision_requested')}
                        className="px-5 py-2.5 rounded-xl bg-[#FFEAE2] border border-[#FDBA74] text-[#C2410C] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                      >
                        <RotateCcw size={16} /> Request Revision
                      </button>
                    )}
                  </div>
                </SpotlightCard>
              )}

              {/* Verified Rating & Review Section */}
              {project.status === 'completed' && (
                <SpotlightCard tilt={false} className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-heading text-lg font-bold text-[var(--text-main)] flex items-center gap-2">
                      <Star size={18} className="text-[#F59E0B]" /> Verified Project Review
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#D1FAE5] text-[#065F46] text-xs font-semibold">
                      Project Completed
                    </span>
                  </div>

                  {review ? (
                    <div className="p-5 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-light)] space-y-3">
                      <div className="flex items-center justify-between">
                        <StarRating value={review.overallRating} size={18} showValue />
                        <span className="text-xs text-[var(--text-muted)] font-mono-num">
                          Submitted {formatFullTimestamp(review.submittedAt)}
                        </span>
                      </div>
                      <p className="text-sm text-[var(--text-main)] leading-relaxed">
                        "{review.writtenFeedback}"
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-[var(--text-muted)] pt-2 border-t border-[var(--border-light)] font-mono-num">
                        <span>Technical: {review.technicalSkillsRating}/5</span>
                        <span>Comms: {review.communicationRating}/5</span>
                        <span>Quality: {review.workQualityRating}/5</span>
                        <span>Timeliness: {review.timelinessRating}/5</span>
                      </div>
                    </div>
                  ) : isClient ? (
                    <form onSubmit={handleReviewSubmit} className="space-y-4">
                      <p className="text-xs text-[var(--text-muted)]">
                        Rate the freelancer across all five dimensions. Once submitted, this review
                        is permanently attached to this completed project.
                      </p>

                      <div className="grid sm:grid-cols-2 gap-4">
                        {[
                          ['overallRating', 'Overall Rating'],
                          ['technicalSkillsRating', 'Technical Skills'],
                          ['communicationRating', 'Communication'],
                          ['workQualityRating', 'Work Quality'],
                          ['timelinessRating', 'Timeliness'],
                        ].map(([key, label]) => (
                          <div
                            key={key}
                            className="p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-light)] flex items-center justify-between"
                          >
                            <span className="text-sm font-medium text-[var(--text-main)]">{label}</span>
                            <StarRating
                              value={reviewForm[key]}
                              onChange={(val) =>
                                setReviewForm((prev) => ({ ...prev, [key]: val }))
                              }
                              size={18}
                            />
                          </div>
                        ))}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-[var(--text-main)] mb-1.5">
                          Written Feedback
                        </label>
                        <textarea
                          rows={4}
                          required
                          minLength={10}
                          value={reviewForm.writtenFeedback}
                          onChange={(e) =>
                            setReviewForm((prev) => ({ ...prev, writtenFeedback: e.target.value }))
                          }
                          placeholder="Share specifics about technical execution, communication, and reliability..."
                          className="input-field"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={submittingReview}
                        className="btn-prism px-6 py-2.5 text-sm cursor-pointer"
                      >
                        {submittingReview ? 'Submitting Review...' : 'Submit Verified Review'}
                      </button>
                    </form>
                  ) : (
                    <p className="text-sm text-[var(--text-muted)]">
                      Awaiting verified client review for this completed project.
                    </p>
                  )}
                </SpotlightCard>
              )}

              {/* Activity Timeline */}
              <SpotlightCard tilt={false} className="p-6">
                <h3 className="font-heading text-base font-bold text-[var(--text-main)] mb-4">
                  Project Activity & Timestamp Log
                </h3>
                <div className="space-y-3">
                  {(project.activityLog || []).map((entry, idx) => (
                    <motion.div
                      key={entry._id || idx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05, duration: 0.32 }}
                      className="p-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-light)] flex items-start justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[var(--text-main)]">{entry.action}</p>
                        <p className="text-xs text-[var(--text-muted)] mt-0.5">
                          By {entry.actorName} ({entry.actorRole?.replace('_', ' ')})
                          {entry.note ? ` — ${entry.note}` : ''}
                        </p>
                      </div>
                      <span className="text-[11px] text-[var(--text-muted)] font-mono-num shrink-0">
                        {formatFullTimestamp(entry.timestamp)}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </SpotlightCard>
            </div>

            {/* Right Info Panel */}
            <div className="space-y-5">
              <SpotlightCard tilt={false} className="p-6 space-y-4">
                <h3 className="font-heading text-base font-bold text-[var(--text-main)]">Participants</h3>
                <div className="p-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-light)]">
                  <p className="text-[11px] font-semibold uppercase text-[var(--text-muted)]">Client</p>
                  <p className="text-sm font-semibold text-[var(--text-main)] mt-0.5">
                    {project.client?.name}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-light)] flex items-center gap-3">
                  <Avatar
                    src={freelancerProfile?.avatarUrl}
                    name={project.freelancer?.name}
                    size="md"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase text-[var(--text-muted)]">Freelancer</p>
                    <Link
                      to={`/freelancers/${project.freelancer?._id}`}
                      className="text-sm font-semibold text-[#6344F5] hover:underline block truncate"
                    >
                      {project.freelancer?.name}
                    </Link>
                  </div>
                </div>
              </SpotlightCard>

              <SpotlightCard tilt={false} className="p-6 space-y-3 text-sm">
                <h3 className="font-heading text-base font-bold text-[var(--text-main)] flex items-center gap-1.5">
                  <Clock size={16} className="text-[#6344F5]" /> Server Timestamps
                </h3>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Hired At</span>
                  <span className="font-medium text-xs font-mono-num text-[var(--text-main)]">
                    {formatFullTimestamp(project.hiredAt)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Started At</span>
                  <span className="font-medium text-xs font-mono-num text-[var(--text-main)]">
                    {formatFullTimestamp(project.startedAt)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Expected Due</span>
                  <span className="font-medium text-xs font-mono-num text-[var(--text-main)]">
                    {formatShortDate(project.expectedCompletionAt)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--text-muted)]">Completed At</span>
                  <span className="font-medium text-xs font-mono-num text-[var(--text-main)]">
                    {formatFullTimestamp(project.actualCompletionAt)}
                  </span>
                </div>
              </SpotlightCard>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
