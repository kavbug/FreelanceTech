import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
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
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatFullTimestamp, formatShortDate } from '../utils/date';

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

  return (
    <DashboardLayout
      title={project?.title || 'Project Workspace'}
      subtitle="Milestone tracking, deliverable submissions, and verified feedback"
    >
      {loading ? (
        <LoadingSpinner label="Loading project workspace..." />
      ) : errorMsg ? (
        <div className="card-surface p-8 text-center">
          <p className="font-semibold text-[#991B1B]">{errorMsg}</p>
          <Link to={user?.role === 'job_poster' ? '/poster/projects' : '/seeker/projects'} className="btn-lavender px-4 py-2 text-sm mt-4 inline-block">
            Back to Projects
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <Link
            to={user?.role === 'job_poster' ? '/poster/projects' : '/seeker/projects'}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#747B85] hover:text-[#292D32]"
          >
            <ArrowLeft size={16} /> Back to Projects
          </Link>

          <div className="grid lg:grid-cols-3 gap-6 items-start">
            {/* Main Column */}
            <div className="lg:col-span-2 space-y-6">
              {/* Project Overview */}
              <div className="card-surface p-6 sm:p-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <StatusBadge status={project.status} />
                  <span className="font-heading text-xl font-bold text-[#292D32]">
                    ${project.agreedBudget?.toLocaleString()}
                    {project.paymentType === 'hourly' ? '/hr' : ''}
                  </span>
                </div>
                <h2 className="font-heading text-2xl font-bold text-[#292D32]">{project.title}</h2>
                <p className="text-sm text-[#747B85] whitespace-pre-line">{project.description}</p>

                {project.deliverableUrl && (
                  <div className="p-3.5 rounded-xl bg-[#CFE8FF]/40 border border-[#B3D8FB] flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[#1D4E7A]">Submitted Deliverable</p>
                      <p className="text-xs text-[#292D32] mt-0.5">{project.submissionNote}</p>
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
                  <div className="p-3.5 rounded-xl bg-[#FFE8D6] border border-[#F8D0B0]">
                    <p className="text-xs font-semibold text-[#8A4618]">Revision Requested</p>
                    <p className="text-xs text-[#292D32] mt-0.5">{project.revisionNote}</p>
                  </div>
                )}
              </div>

              {/* Role-Specific Workflow Controls */}
              {isFreelancer && project.status !== 'completed' && project.status !== 'cancelled' && (
                <div className="card-surface p-6 space-y-4">
                  <h3 className="font-heading text-lg font-semibold text-[#292D32]">
                    Freelancer Actions
                  </h3>

                  {project.status === 'not_started' && (
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={() => handleStatusChange('in_progress')}
                      className="btn-lavender px-5 py-2.5 text-sm inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Play size={16} /> Start Working on Project
                    </button>
                  )}

                  {['in_progress', 'revision_requested', 'not_started'].includes(
                    project.status
                  ) && (
                    <div className="space-y-3 pt-2 border-t border-[#E3E5E8]">
                      <p className="text-sm font-medium text-[#292D32]">Submit Deliverables for Review</p>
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
                </div>
              )}

              {isClient && project.status !== 'completed' && project.status !== 'cancelled' && (
                <div className="card-surface p-6 space-y-4">
                  <h3 className="font-heading text-lg font-semibold text-[#292D32]">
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
                        className="px-5 py-2.5 rounded-xl bg-[#D9F5E5] border border-[#B6E8CA] text-[#175B3A] hover:bg-[#C3EED6] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                      >
                        <CheckCircle2 size={16} /> Approve & Mark Completed
                      </button>
                    )}
                    {project.status === 'submitted_for_review' && (
                      <button
                        type="button"
                        disabled={actionBusy}
                        onClick={() => handleStatusChange('revision_requested')}
                        className="px-5 py-2.5 rounded-xl bg-[#FFE8D6] border border-[#F8D0B0] text-[#8A4618] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                      >
                        <RotateCcw size={16} /> Request Revision
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Verified Rating & Review Section */}
              {project.status === 'completed' && (
                <div className="card-surface p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-heading text-lg font-semibold text-[#292D32] flex items-center gap-2">
                      <Star size={18} className="text-[#F59E0B]" /> Verified Project Review
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#D9F5E5] text-[#175B3A] text-xs font-semibold">
                      Project Completed
                    </span>
                  </div>

                  {review ? (
                    <div className="p-5 rounded-2xl bg-[#F5F5F5] border border-[#E3E5E8] space-y-3">
                      <div className="flex items-center justify-between">
                        <StarRating value={review.overallRating} size={18} showValue />
                        <span className="text-xs text-[#747B85]">
                          Submitted {formatFullTimestamp(review.submittedAt)}
                        </span>
                      </div>
                      <p className="text-sm text-[#292D32] leading-relaxed">
                        "{review.writtenFeedback}"
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-[#747B85] pt-2 border-t border-[#E3E5E8]">
                        <span>Technical Skills: {review.technicalSkillsRating}/5</span>
                        <span>Communication: {review.communicationRating}/5</span>
                        <span>Work Quality: {review.workQualityRating}/5</span>
                        <span>Timeliness: {review.timelinessRating}/5</span>
                      </div>
                    </div>
                  ) : isClient ? (
                    <form onSubmit={handleReviewSubmit} className="space-y-4">
                      <p className="text-xs text-[#747B85]">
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
                            className="p-3 rounded-xl bg-[#F5F5F5] border border-[#E3E5E8] flex items-center justify-between"
                          >
                            <span className="text-sm font-medium text-[#292D32]">{label}</span>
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
                        <label className="block text-sm font-medium text-[#292D32] mb-1.5">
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
                        className="btn-lavender px-6 py-2.5 text-sm cursor-pointer"
                      >
                        {submittingReview ? 'Submitting Review...' : 'Submit Verified Review'}
                      </button>
                    </form>
                  ) : (
                    <p className="text-sm text-[#747B85]">
                      Awaiting verified client review for this completed project.
                    </p>
                  )}
                </div>
              )}

              {/* Activity Timeline */}
              <div className="card-surface p-6">
                <h3 className="font-heading text-base font-semibold text-[#292D32] mb-4">
                  Project Activity & Timestamp Log
                </h3>
                <div className="space-y-3">
                  {(project.activityLog || []).map((entry, idx) => (
                    <div
                      key={entry._id || idx}
                      className="p-3.5 rounded-xl bg-[#F5F5F5] border border-[#E3E5E8] flex items-start justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#292D32]">{entry.action}</p>
                        <p className="text-xs text-[#747B85] mt-0.5">
                          By {entry.actorName} ({entry.actorRole?.replace('_', ' ')})
                          {entry.note ? ` — ${entry.note}` : ''}
                        </p>
                      </div>
                      <span className="text-[11px] text-[#747B85] shrink-0">
                        {formatFullTimestamp(entry.timestamp)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Info Panel */}
            <div className="space-y-5">
              <div className="card-surface p-6 space-y-4">
                <h3 className="font-heading text-base font-semibold text-[#292D32]">Participants</h3>
                <div className="p-3.5 rounded-xl bg-[#F5F5F5]">
                  <p className="text-[11px] font-semibold uppercase text-[#747B85]">Client</p>
                  <p className="text-sm font-semibold text-[#292D32] mt-0.5">
                    {project.client?.name}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F5F5F5] flex items-center gap-3">
                  <Avatar
                    src={freelancerProfile?.avatarUrl}
                    name={project.freelancer?.name}
                    size="md"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase text-[#747B85]">Freelancer</p>
                    <Link
                      to={`/freelancers/${project.freelancer?._id}`}
                      className="text-sm font-semibold text-[#5243C2] hover:underline block truncate"
                    >
                      {project.freelancer?.name}
                    </Link>
                  </div>
                </div>
              </div>

              <div className="card-surface p-6 space-y-3 text-sm">
                <h3 className="font-heading text-base font-semibold text-[#292D32] flex items-center gap-1.5">
                  <Clock size={16} /> Server Timestamps
                </h3>
                <div className="flex justify-between">
                  <span className="text-[#747B85]">Hired At</span>
                  <span className="font-medium text-xs text-[#292D32]">
                    {formatFullTimestamp(project.hiredAt)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#747B85]">Started At</span>
                  <span className="font-medium text-xs text-[#292D32]">
                    {formatFullTimestamp(project.startedAt)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#747B85]">Expected Due</span>
                  <span className="font-medium text-xs text-[#292D32]">
                    {formatShortDate(project.expectedCompletionAt)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#747B85]">Completed At</span>
                  <span className="font-medium text-xs text-[#292D32]">
                    {formatFullTimestamp(project.actualCompletionAt)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
