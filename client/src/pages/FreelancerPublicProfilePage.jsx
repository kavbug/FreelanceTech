import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  MapPin,
  Mail,
  Download,
  Code2,
  Building2,
  Globe,
  Briefcase,
  GraduationCap,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import DashboardLayout from '../components/DashboardLayout';
import Avatar from '../components/Avatar';
import StarRating from '../components/StarRating';
import { LoadingSpinner } from '../components/FeedbackStates';
import api, { resolveFileUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatFullTimestamp, formatShortDate } from '../utils/date';
import { formatLabel } from '../utils/constants';

export default function FreelancerPublicProfilePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/profiles/freelancers/${id}`)
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [id]);

  const body = loading ? (
    <LoadingSpinner label="Loading freelancer profile..." />
  ) : !data?.profile ? (
    <div className="card-surface p-8 text-center">
      <p className="font-semibold text-[#292D32]">Freelancer profile not found.</p>
      <Link to="/freelancers" className="btn-lavender px-4 py-2 text-sm mt-4 inline-block">
        Browse Freelancers
      </Link>
    </div>
  ) : (
    (() => {
      const { profile, completedProjects = [], reviews = [] } = data;
      const bd = profile.ratingBreakdown || {};
      const ratingBars = [
        { label: 'Communication', val: bd.communication || 0 },
        { label: 'Technical Skills', val: bd.technicalSkills || 0 },
        { label: 'Work Quality', val: bd.workQuality || 0 },
        { label: 'Timeliness', val: bd.timeliness || 0 },
      ];

      return (
        <div className="space-y-6">
          {/* Profile Header Card */}
          <div className="card-surface p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <Avatar src={profile.avatarUrl} name={profile.user?.name} size="xl" />
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-heading text-2xl font-bold text-[#292D32]">
                    {profile.user?.name}
                  </h1>
                  <span className="px-3 py-0.5 rounded-full text-xs font-semibold bg-[#D9F5E5] text-[#175B3A]">
                    {formatLabel(profile.availability)}
                  </span>
                </div>
                <p className="text-sm sm:text-base text-[#747B85] mt-1">{profile.headline}</p>

                <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-[#747B85]">
                  {profile.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={14} /> {profile.location}
                    </span>
                  )}
                  {profile.showEmail && profile.user?.email && (
                    <span className="inline-flex items-center gap-1">
                      <Mail size={14} /> {profile.user.email}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 font-medium text-[#292D32]">
                    <Briefcase size={14} /> {profile.completedProjectsCount || 0} completed jobs
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:items-end gap-3 shrink-0">
              <div className="px-4 py-2 rounded-2xl bg-[#E9E5FF] text-[#292D32] text-center">
                <p className="text-xs text-[#747B85]">Hourly Rate</p>
                <p className="font-heading text-xl font-bold">${profile.hourlyRate || 50}/hr</p>
              </div>
              {profile.resumeUrl && (
                <a
                  href={resolveFileUrl(profile.resumeUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-sky px-4 py-2 text-xs inline-flex items-center gap-1.5"
                >
                  <Download size={14} /> Download Resume
                </a>
              )}
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-6 items-start">
            {/* Left Main */}
            <div className="lg:col-span-2 space-y-6">
              <div className="card-surface p-6">
                <h2 className="font-heading text-lg font-semibold text-[#292D32] mb-2">About Me</h2>
                <p className="text-sm text-[#292D32]/90 whitespace-pre-line leading-relaxed">
                  {profile.bio || 'No biography provided yet.'}
                </p>

                <h3 className="font-heading text-sm font-semibold text-[#292D32] mt-6 mb-2.5">
                  Technical Skills
                </h3>
                <div className="flex flex-wrap gap-2">
                  {profile.skills?.length ? (
                    profile.skills.map((s) => (
                      <span
                        key={s}
                        className="px-3 py-1 rounded-xl bg-[#E9E5FF]/60 border border-[#D7CFFF] text-xs font-semibold text-[#292D32]"
                      >
                        {s}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-[#747B85]">No skills listed.</span>
                  )}
                </div>
              </div>

              {/* Work Experience */}
              {profile.experience?.length > 0 && (
                <div className="card-surface p-6">
                  <h2 className="font-heading text-lg font-semibold text-[#292D32] mb-4 flex items-center gap-2">
                    <Briefcase size={18} /> Work Experience
                  </h2>
                  <div className="space-y-4">
                    {profile.experience.map((exp, idx) => (
                      <div key={exp._id || idx} className="pb-4 border-b border-[#E3E5E8] last:border-0 last:pb-0">
                        <p className="font-semibold text-sm text-[#292D32]">{exp.title}</p>
                        <p className="text-xs text-[#5243C2] font-medium">
                          {exp.company} {exp.location ? `• ${exp.location}` : ''}
                        </p>
                        <p className="text-xs text-[#747B85] mt-0.5">
                          {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                        </p>
                        {exp.description && (
                          <p className="text-sm text-[#747B85] mt-2">{exp.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Portfolio Projects */}
              {profile.portfolioProjects?.length > 0 && (
                <div className="card-surface p-6">
                  <h2 className="font-heading text-lg font-semibold text-[#292D32] mb-4">
                    Featured Portfolio Projects
                  </h2>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {profile.portfolioProjects.map((p, idx) => (
                      <div key={p._id || idx} className="p-4 rounded-2xl bg-[#F5F5F5] border border-[#E3E5E8]">
                        <h3 className="font-semibold text-sm text-[#292D32]">{p.title}</h3>
                        <p className="text-xs text-[#747B85] mt-1">{p.description}</p>
                        <div className="flex flex-wrap gap-1 mt-3">
                          {p.techStack?.map((t) => (
                            <span key={t} className="px-2 py-0.5 rounded bg-white text-[11px] border border-[#E3E5E8]">
                              {t}
                            </span>
                          ))}
                        </div>
                        <div className="mt-3 flex gap-3 text-xs font-semibold text-[#5243C2]">
                          {p.liveUrl && (
                            <a href={p.liveUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">
                              Live <ExternalLink size={12} />
                            </a>
                          )}
                          {p.repoUrl && (
                            <a href={p.repoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">
                              Repo <ExternalLink size={12} />
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Completed Platform Jobs */}
              {completedProjects.length > 0 && (
                <div className="card-surface p-6">
                  <h2 className="font-heading text-lg font-semibold text-[#292D32] mb-4">
                    Completed Marketplace Projects ({completedProjects.length})
                  </h2>
                  <div className="space-y-3">
                    {completedProjects.map((proj) => (
                      <div key={proj._id} className="p-4 rounded-2xl bg-[#F5F5F5] border border-[#E3E5E8] flex items-center justify-between gap-4">
                        <div>
                          <p className="font-semibold text-sm text-[#292D32]">{proj.title}</p>
                          <p className="text-xs text-[#747B85] mt-0.5">
                            Client: {proj.client?.name} • Completed{' '}
                            {formatShortDate(proj.actualCompletionAt)}
                          </p>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-[#D9F5E5] text-[#175B3A] text-xs font-semibold shrink-0">
                          ${proj.agreedBudget?.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Verified Client Reviews */}
              <div className="card-surface p-6">
                <h2 className="font-heading text-lg font-semibold text-[#292D32] mb-4">
                  Verified Client Reviews ({profile.totalReviews || 0})
                </h2>

                {reviews.length === 0 ? (
                  <p className="text-sm text-[#747B85]">No verified project reviews yet.</p>
                ) : (
                  <div className="space-y-4">
                    {reviews.map((rev) => (
                      <div key={rev._id} className="p-4 rounded-2xl bg-[#F5F5F5] border border-[#E3E5E8]">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="font-semibold text-sm text-[#292D32]">
                              {rev.project?.title || 'Completed Project'}
                            </p>
                            <p className="text-xs text-[#747B85]">
                              Reviewed by {rev.reviewer?.name} •{' '}
                              {formatFullTimestamp(rev.submittedAt)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <StarRating value={rev.overallRating} size={15} showValue />
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#D9F5E5] text-[#175B3A] text-[11px] font-semibold">
                              <CheckCircle2 size={11} /> Verified
                            </span>
                          </div>
                        </div>
                        <p className="text-sm text-[#292D32] mt-3 leading-relaxed">
                          "{rev.writtenFeedback}"
                        </p>
                        <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-[#747B85]">
                          <span>Tech Skills: {rev.technicalSkillsRating}/5</span>
                          <span>Communication: {rev.communicationRating}/5</span>
                          <span>Work Quality: {rev.workQualityRating}/5</span>
                          <span>Timeliness: {rev.timelinessRating}/5</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Sidebar */}
            <div className="space-y-5">
              {/* Rating Summary */}
              <div className="card-surface p-6">
                <h3 className="font-heading text-base font-semibold text-[#292D32]">
                  Rating Summary
                </h3>
                <div className="mt-3 flex items-center gap-3">
                  <span className="font-heading text-4xl font-bold text-[#292D32]">
                    {(profile.averageRating || 0).toFixed(1)}
                  </span>
                  <div>
                    <StarRating value={profile.averageRating || 0} size={18} />
                    <p className="text-xs text-[#747B85] mt-1">
                      Based on {profile.totalReviews || 0} verified review
                      {profile.totalReviews === 1 ? '' : 's'}
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  {ratingBars.map((b) => (
                    <div key={b.label}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-[#747B85]">{b.label}</span>
                        <span className="font-semibold text-[#292D32]">{b.val.toFixed(1)}/5</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#F5F5F5] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#9F91F5]"
                          style={{ width: `${(b.val / 5) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Links */}
              <div className="card-surface p-6 space-y-3">
                <h3 className="font-heading text-base font-semibold text-[#292D32]">Links</h3>
                {profile.githubUrl && (
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2.5 text-sm text-[#292D32] hover:text-[#5243C2]"
                  >
                    <Code2 size={16} /> GitHub Profile
                  </a>
                )}
                {profile.linkedinUrl && (
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2.5 text-sm text-[#292D32] hover:text-[#5243C2]"
                  >
                    <Building2 size={16} /> LinkedIn Profile
                  </a>
                )}
                {profile.portfolioUrl && (
                  <a
                    href={profile.portfolioUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2.5 text-sm text-[#292D32] hover:text-[#5243C2]"
                  >
                    <Globe size={16} /> Portfolio Website
                  </a>
                )}
                {!profile.githubUrl && !profile.linkedinUrl && !profile.portfolioUrl && (
                  <p className="text-xs text-[#747B85]">No external links added.</p>
                )}
              </div>

              {/* Education */}
              {profile.education?.length > 0 && (
                <div className="card-surface p-6 space-y-3">
                  <h3 className="font-heading text-base font-semibold text-[#292D32] flex items-center gap-2">
                    <GraduationCap size={18} /> Education
                  </h3>
                  {profile.education.map((edu, i) => (
                    <div key={edu._id || i} className="text-sm">
                      <p className="font-semibold text-[#292D32]">{edu.degree}</p>
                      <p className="text-xs text-[#747B85]">{edu.institution}</p>
                      <p className="text-xs text-[#747B85]">
                        {edu.startYear} – {edu.endYear}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      );
    })()
  );

  if (user) {
    return (
      <DashboardLayout title="Freelancer Profile" subtitle="Verified public talent profile">
        {body}
      </DashboardLayout>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">{body}</div>
    </div>
  );
}
