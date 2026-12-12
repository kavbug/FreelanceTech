import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Star, CheckCircle2, ArrowRight } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import StarRating from '../components/StarRating';
import { EmptyState, LoadingSpinner } from '../components/FeedbackStates';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatFullTimestamp } from '../utils/date';

export default function ReviewsPage() {
  const { user, profile } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [pendingProjects, setPendingProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/reviews/my')
      .then(({ data }) => {
        setReviews(data.reviews || []);
        setPendingProjects(data.pendingProjects || []);
      })
      .catch((err) => toast.error(err.response?.data?.message || 'Failed to load reviews'))
      .finally(() => setLoading(false));
  }, []);

  const isPoster = user?.role === 'job_poster';

  return (
    <DashboardLayout
      title={isPoster ? 'Feedback & Reviews' : 'My Reviews & Ratings'}
      subtitle={
        isPoster
          ? 'Submit verified ratings for completed projects and track your feedback history'
          : 'Verified ratings calculated strictly from completed marketplace projects'
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading verified reviews..." />
      ) : (
        <div className="space-y-6">
          {/* Seeker Rating Breakdown Banner */}
          {!isPoster && profile && (
            <div className="card-surface p-6 grid md:grid-cols-5 gap-4 items-center">
              <div className="md:col-span-2 flex items-center gap-4">
                <div className="px-5 py-4 rounded-2xl bg-[#FFE8D6] text-center">
                  <p className="font-heading text-3xl font-bold text-[#292D32]">
                    {(profile.averageRating || 0).toFixed(1)}
                  </p>
                  <p className="text-xs text-[#8A4618]">out of 5.0</p>
                </div>
                <div>
                  <StarRating value={profile.averageRating || 0} size={18} />
                  <p className="text-xs text-[#747B85] mt-1">
                    {profile.totalReviews || 0} verified review
                    {profile.totalReviews === 1 ? '' : 's'}
                  </p>
                </div>
              </div>

              <div className="md:col-span-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                {[
                  ['Communication', profile.ratingBreakdown?.communication || 0],
                  ['Tech Skills', profile.ratingBreakdown?.technicalSkills || 0],
                  ['Work Quality', profile.ratingBreakdown?.workQuality || 0],
                  ['Timeliness', profile.ratingBreakdown?.timeliness || 0],
                ].map(([label, val]) => (
                  <div key={label} className="p-3 rounded-xl bg-[#F5F5F5] border border-[#E3E5E8]">
                    <p className="text-xs text-[#747B85]">{label}</p>
                    <p className="font-heading text-lg font-bold text-[#292D32] mt-0.5">
                      {val.toFixed(1)}/5
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Poster Pending Reviews */}
          {isPoster && pendingProjects.length > 0 && (
            <div className="card-surface p-6 space-y-3 border-[#B6E8CA] bg-[#D9F5E5]/20">
              <h2 className="font-heading text-base font-semibold text-[#292D32]">
                Completed Projects Awaiting Your Review ({pendingProjects.length})
              </h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {pendingProjects.map((p) => (
                  <div
                    key={p._id}
                    className="p-4 rounded-2xl bg-white border border-[#E3E5E8] flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-semibold text-sm text-[#292D32]">{p.title}</p>
                      <p className="text-xs text-[#747B85]">Freelancer: {p.freelancer?.name}</p>
                    </div>
                    <Link
                      to={`/projects/${p._id}`}
                      className="btn-lavender px-3.5 py-2 text-xs inline-flex items-center gap-1 shrink-0"
                    >
                      Leave Review <ArrowRight size={13} />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Review History */}
          {reviews.length === 0 ? (
            <EmptyState
              icon={Star}
              title="No reviews yet"
              description={
                isPoster
                  ? 'Once a project is marked completed, you can submit a verified review from the project workspace.'
                  : 'Complete your active projects to start collecting verified 5-dimension client reviews.'
              }
            />
          ) : (
            <div className="space-y-4">
              {reviews.map((r) => (
                <div key={r._id} className="card-surface p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-heading font-semibold text-base text-[#292D32]">
                        {r.project?.title || 'Completed Project'}
                      </p>
                      <p className="text-xs text-[#747B85]">
                        {isPoster
                          ? `Freelancer: ${r.reviewee?.name}`
                          : `Client: ${r.reviewer?.name}`}{' '}
                        • Submitted {formatFullTimestamp(r.submittedAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StarRating value={r.overallRating} size={16} showValue />
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#D9F5E5] text-[#175B3A] text-xs font-semibold">
                        <CheckCircle2 size={12} /> Verified
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-[#292D32] mt-3 leading-relaxed">
                    "{r.writtenFeedback}"
                  </p>

                  <div className="mt-4 pt-3 border-t border-[#E3E5E8] grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-[#747B85]">
                    <span>Technical Skills: {r.technicalSkillsRating}/5</span>
                    <span>Communication: {r.communicationRating}/5</span>
                    <span>Work Quality: {r.workQualityRating}/5</span>
                    <span>Timeliness: {r.timelinessRating}/5</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
