import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Upload, Plus, Trash2, Save, ExternalLink, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import Avatar from '../components/Avatar';
import { LoadingSpinner } from '../components/FeedbackStates';
import api, { resolveFileUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { AVAILABILITY_OPTIONS, EXPERIENCE_LEVELS } from '../utils/constants';

export default function EditSeekerProfilePage() {
  const { user, refreshAuth } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: '',
    headline: '',
    bio: '',
    location: '',
    showEmail: false,
    skillsInput: '',
    experienceLevel: 'intermediate',
    yearsOfExperience: 2,
    hourlyRate: 60,
    availability: 'available',
    githubUrl: '',
    linkedinUrl: '',
    portfolioUrl: '',
    avatarUrl: '',
    resumeUrl: '',
    resumeFilename: '',
    education: [],
    experience: [],
    portfolioProjects: [],
  });

  useEffect(() => {
    api
      .get('/profiles/me')
      .then(({ data }) => {
        const p = data.profile || {};
        setForm({
          name: p.user?.name || user?.name || '',
          headline: p.headline || '',
          bio: p.bio || '',
          location: p.location || '',
          showEmail: Boolean(p.showEmail),
          skillsInput: (p.skills || []).join(', '),
          experienceLevel: p.experienceLevel || 'intermediate',
          yearsOfExperience: p.yearsOfExperience ?? 1,
          hourlyRate: p.hourlyRate ?? 50,
          availability: p.availability || 'available',
          githubUrl: p.githubUrl || '',
          linkedinUrl: p.linkedinUrl || '',
          portfolioUrl: p.portfolioUrl || '',
          avatarUrl: p.avatarUrl || '',
          resumeUrl: p.resumeUrl || '',
          resumeFilename: p.resumeFilename || '',
          education: p.education || [],
          experience: p.experience || [],
          portfolioProjects: p.portfolioProjects || [],
        });
      })
      .catch((err) => toast.error(err.response?.data?.message || 'Failed to load profile'))
      .finally(() => setLoading(false));
  }, [user]);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('avatar', file);
    try {
      const { data } = await api.post('/profiles/avatar', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({ ...prev, avatarUrl: data.url }));
      await refreshAuth();
      toast.success('Profile picture updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('resume', file);
    try {
      const { data } = await api.post('/profiles/resume', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({
        ...prev,
        resumeUrl: data.resumeUrl,
        resumeFilename: data.resumeFilename,
      }));
      await refreshAuth();
      toast.success('Resume uploaded successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Resume upload failed');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const skills = form.skillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      await api.put('/profiles/seeker', {
        name: form.name,
        headline: form.headline,
        bio: form.bio,
        location: form.location,
        showEmail: form.showEmail,
        skills,
        experienceLevel: form.experienceLevel,
        yearsOfExperience: Number(form.yearsOfExperience),
        hourlyRate: Number(form.hourlyRate),
        availability: form.availability,
        githubUrl: form.githubUrl,
        linkedinUrl: form.linkedinUrl,
        portfolioUrl: form.portfolioUrl,
        education: form.education,
        experience: form.experience,
        portfolioProjects: form.portfolioProjects,
      });

      await refreshAuth();
      toast.success('Profile saved successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const addExperience = () =>
    setForm((prev) => ({
      ...prev,
      experience: [
        ...prev.experience,
        { title: '', company: '', location: '', startDate: '', endDate: '', description: '' },
      ],
    }));

  const addEducation = () =>
    setForm((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        { institution: '', degree: '', fieldOfStudy: '', startYear: '', endYear: '' },
      ],
    }));

  const addPortfolioProject = () =>
    setForm((prev) => ({
      ...prev,
      portfolioProjects: [
        ...prev.portfolioProjects,
        { title: '', description: '', techStack: [], liveUrl: '', repoUrl: '' },
      ],
    }));

  return (
    <DashboardLayout
      title="My Freelancer Profile"
      subtitle="Keep your skills, resume, and portfolio up to date to attract top clients"
      actions={
        <Link
          to={`/freelancers/${user?._id}`}
          className="btn-sky px-3.5 py-2 text-xs inline-flex items-center gap-1.5"
        >
          Public Profile <ExternalLink size={13} />
        </Link>
      }
    >
      {loading ? (
        <LoadingSpinner label="Loading profile..." />
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          {/* Media & Resume */}
          <div className="card-surface p-6 grid md:grid-cols-2 gap-6 items-center">
            <div className="flex items-center gap-4">
              <Avatar src={form.avatarUrl} name={form.name} size="xl" />
              <div>
                <p className="font-semibold text-sm text-[#292D32]">Profile Picture</p>
                <p className="text-xs text-[#747B85] mb-2">JPG, PNG, or WebP up to 5MB</p>
                <label className="btn-lavender px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer">
                  <Upload size={14} /> Upload Photo
                  <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
                </label>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#F5F5F5] border border-[#E3E5E8] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-sm text-[#292D32] flex items-center gap-1.5">
                  <FileText size={16} /> Resume / CV
                </p>
                <p className="text-xs text-[#747B85] truncate mt-0.5">
                  {form.resumeFilename || 'No resume uploaded yet (PDF, DOC, DOCX)'}
                </p>
                {form.resumeUrl && (
                  <a
                    href={resolveFileUrl(form.resumeUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-[#5243C2] hover:underline mt-1 inline-block"
                  >
                    Download Current Resume →
                  </a>
                )}
              </div>
              <label className="btn-sky px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                <Upload size={14} /> Upload CV
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  onChange={handleResumeUpload}
                />
              </label>
            </div>
          </div>

          {/* Core Details */}
          <div className="card-surface p-6 space-y-4">
            <h2 className="font-heading text-lg font-semibold text-[#292D32]">Basic Information</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#292D32] mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#292D32] mb-1">Location</label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="City, Country (or Remote)"
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#292D32] mb-1">
                Professional Headline
              </label>
              <input
                type="text"
                value={form.headline}
                onChange={(e) => setForm({ ...form, headline: e.target.value })}
                placeholder="e.g., Senior React & Node.js Architect"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#292D32] mb-1">About Me</label>
              <textarea
                rows={4}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Describe your technical expertise, preferred stack, and notable outcomes..."
                className="input-field"
              />
            </div>

            <div className="grid sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#292D32] mb-1">
                  Experience Level
                </label>
                <select
                  value={form.experienceLevel}
                  onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}
                  className="input-field"
                >
                  {EXPERIENCE_LEVELS.map((l) => (
                    <option key={l.value} value={l.value}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#292D32] mb-1">
                  Years Experience
                </label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={form.yearsOfExperience}
                  onChange={(e) => setForm({ ...form, yearsOfExperience: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#292D32] mb-1">
                  Hourly Rate ($)
                </label>
                <input
                  type="number"
                  min={5}
                  value={form.hourlyRate}
                  onChange={(e) => setForm({ ...form, hourlyRate: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#292D32] mb-1">
                  Availability
                </label>
                <select
                  value={form.availability}
                  onChange={(e) => setForm({ ...form, availability: e.target.value })}
                  className="input-field"
                >
                  {AVAILABILITY_OPTIONS.map((a) => (
                    <option key={a.value} value={a.value}>
                      {a.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#292D32] mb-1">
                Technical Skills (comma separated)
              </label>
              <input
                type="text"
                value={form.skillsInput}
                onChange={(e) => setForm({ ...form, skillsInput: e.target.value })}
                placeholder="React, TypeScript, Node.js, MongoDB, Tailwind CSS, AWS"
                className="input-field"
              />
            </div>

            <label className="inline-flex items-center gap-2.5 text-sm text-[#292D32] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={form.showEmail}
                onChange={(e) => setForm({ ...form, showEmail: e.target.checked })}
                className="w-4 h-4 rounded"
              />
              Show my email address on my public freelancer profile
            </label>
          </div>

          {/* External Links */}
          <div className="card-surface p-6 space-y-4">
            <h2 className="font-heading text-lg font-semibold text-[#292D32]">Links & Socials</h2>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#292D32] mb-1">GitHub URL</label>
                <input
                  type="url"
                  value={form.githubUrl}
                  onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                  placeholder="https://github.com/username"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#292D32] mb-1">
                  LinkedIn URL
                </label>
                <input
                  type="url"
                  value={form.linkedinUrl}
                  onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
                  placeholder="https://linkedin.com/in/username"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#292D32] mb-1">
                  Portfolio Website
                </label>
                <input
                  type="url"
                  value={form.portfolioUrl}
                  onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
                  placeholder="https://yoursite.dev"
                  className="input-field"
                />
              </div>
            </div>
          </div>

          {/* Work Experience */}
          <div className="card-surface p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-semibold text-[#292D32]">Work Experience</h2>
              <button
                type="button"
                onClick={addExperience}
                className="btn-lavender px-3 py-1.5 text-xs inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus size={14} /> Add Role
              </button>
            </div>
            {form.experience.map((exp, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-[#F5F5F5] border border-[#E3E5E8] space-y-3">
                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Role Title"
                    value={exp.title}
                    onChange={(e) => {
                      const copy = [...form.experience];
                      copy[idx].title = e.target.value;
                      setForm({ ...form, experience: copy });
                    }}
                    className="input-field"
                  />
                  <input
                    type="text"
                    placeholder="Company Name"
                    value={exp.company}
                    onChange={(e) => {
                      const copy = [...form.experience];
                      copy[idx].company = e.target.value;
                      setForm({ ...form, experience: copy });
                    }}
                    className="input-field"
                  />
                  <input
                    type="text"
                    placeholder="Start Date (e.g., 2022)"
                    value={exp.startDate}
                    onChange={(e) => {
                      const copy = [...form.experience];
                      copy[idx].startDate = e.target.value;
                      setForm({ ...form, experience: copy });
                    }}
                    className="input-field"
                  />
                  <input
                    type="text"
                    placeholder="End Date (or Present)"
                    value={exp.endDate}
                    onChange={(e) => {
                      const copy = [...form.experience];
                      copy[idx].endDate = e.target.value;
                      setForm({ ...form, experience: copy });
                    }}
                    className="input-field"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Key achievements and technologies used..."
                  value={exp.description}
                  onChange={(e) => {
                    const copy = [...form.experience];
                    copy[idx].description = e.target.value;
                    setForm({ ...form, experience: copy });
                  }}
                  className="input-field"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      experience: form.experience.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-xs text-[#991B1B] inline-flex items-center gap-1 hover:underline cursor-pointer"
                >
                  <Trash2 size={13} /> Remove
                </button>
              </div>
            ))}
          </div>

          {/* Education */}
          <div className="card-surface p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-semibold text-[#292D32]">Education</h2>
              <button
                type="button"
                onClick={addEducation}
                className="btn-sky px-3 py-1.5 text-xs inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus size={14} /> Add Education
              </button>
            </div>
            {form.education.map((edu, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-[#F5F5F5] border border-[#E3E5E8] grid sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Institution"
                  value={edu.institution}
                  onChange={(e) => {
                    const copy = [...form.education];
                    copy[idx].institution = e.target.value;
                    setForm({ ...form, education: copy });
                  }}
                  className="input-field"
                />
                <input
                  type="text"
                  placeholder="Degree"
                  value={edu.degree}
                  onChange={(e) => {
                    const copy = [...form.education];
                    copy[idx].degree = e.target.value;
                    setForm({ ...form, education: copy });
                  }}
                  className="input-field"
                />
                <input
                  type="text"
                  placeholder="Start Year"
                  value={edu.startYear}
                  onChange={(e) => {
                    const copy = [...form.education];
                    copy[idx].startYear = e.target.value;
                    setForm({ ...form, education: copy });
                  }}
                  className="input-field"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="End Year"
                    value={edu.endYear}
                    onChange={(e) => {
                      const copy = [...form.education];
                      copy[idx].endYear = e.target.value;
                      setForm({ ...form, education: copy });
                    }}
                    className="input-field"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        education: form.education.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-2 text-[#991B1B]"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Portfolio Projects */}
          <div className="card-surface p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-semibold text-[#292D32]">
                Portfolio Showcase
              </h2>
              <button
                type="button"
                onClick={addPortfolioProject}
                className="btn-lavender px-3 py-1.5 text-xs inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus size={14} /> Add Project
              </button>
            </div>
            {form.portfolioProjects.map((proj, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-[#F5F5F5] border border-[#E3E5E8] space-y-3">
                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Project Title"
                    value={proj.title}
                    onChange={(e) => {
                      const copy = [...form.portfolioProjects];
                      copy[idx].title = e.target.value;
                      setForm({ ...form, portfolioProjects: copy });
                    }}
                    className="input-field"
                  />
                  <input
                    type="text"
                    placeholder="Tech Stack (comma separated)"
                    value={(proj.techStack || []).join(', ')}
                    onChange={(e) => {
                      const copy = [...form.portfolioProjects];
                      copy[idx].techStack = e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean);
                      setForm({ ...form, portfolioProjects: copy });
                    }}
                    className="input-field"
                  />
                  <input
                    type="url"
                    placeholder="Live URL"
                    value={proj.liveUrl}
                    onChange={(e) => {
                      const copy = [...form.portfolioProjects];
                      copy[idx].liveUrl = e.target.value;
                      setForm({ ...form, portfolioProjects: copy });
                    }}
                    className="input-field"
                  />
                  <input
                    type="url"
                    placeholder="Repository URL"
                    value={proj.repoUrl}
                    onChange={(e) => {
                      const copy = [...form.portfolioProjects];
                      copy[idx].repoUrl = e.target.value;
                      setForm({ ...form, portfolioProjects: copy });
                    }}
                    className="input-field"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Short project summary..."
                  value={proj.description}
                  onChange={(e) => {
                    const copy = [...form.portfolioProjects];
                    copy[idx].description = e.target.value;
                    setForm({ ...form, portfolioProjects: copy });
                  }}
                  className="input-field"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      portfolioProjects: form.portfolioProjects.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-xs text-[#991B1B] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 size={13} /> Remove Project
                </button>
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="btn-lavender px-7 py-3 text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <Save size={16} />
              {saving ? 'Saving Profile...' : 'Save All Changes'}
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
}
