import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Save, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import { LoadingSpinner } from '../components/FeedbackStates';
import api from '../api/client';
import { EXPERIENCE_LEVELS, JOB_CATEGORIES } from '../utils/constants';

function getDefaultDeadline() {
  return new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export default function PostJobPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(isEditing);
  const [defaultDeadline] = useState(getDefaultDeadline);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      title: '',
      description: '',
      category: JOB_CATEGORIES[0],
      requiredSkills: '',
      experienceLevel: 'intermediate',
      budget: 2500,
      paymentType: 'fixed',
      estimatedDuration: '1-2 months',
      freelancersRequired: 1,
      applicationDeadline: defaultDeadline,
      visibility: 'public',
    },
  });

  useEffect(() => {
    if (!isEditing) return;
    api
      .get(`/jobs/${id}`)
      .then(({ data }) => {
        const j = data.job;
        if (j) {
          reset({
            title: j.title,
            description: j.description,
            category: j.category,
            requiredSkills: (j.requiredSkills || []).join(', '),
            experienceLevel: j.experienceLevel,
            budget: j.budget,
            paymentType: j.paymentType,
            estimatedDuration: j.estimatedDuration,
            freelancersRequired: j.freelancersRequired,
            applicationDeadline: j.applicationDeadline
              ? new Date(j.applicationDeadline).toISOString().slice(0, 10)
              : defaultDeadline,
            visibility: j.visibility,
          });
        }
      })
      .catch((err) => toast.error(err.response?.data?.message || 'Failed to load job details'))
      .finally(() => setLoading(false));
  }, [id, isEditing, reset, defaultDeadline]);

  const onSubmit = async (values) => {
    try {
      const payload = {
        ...values,
        budget: Number(values.budget),
        freelancersRequired: Number(values.freelancersRequired),
        requiredSkills: values.requiredSkills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };

      if (isEditing) {
        await api.put(`/jobs/${id}`, payload);
        toast.success('Job listing updated!');
      } else {
        await api.post('/jobs', payload);
        toast.success('Job published to the marketplace!');
      }
      navigate('/poster/jobs');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save job');
    }
  };

  return (
    <DashboardLayout
      title={isEditing ? 'Edit Job Listing' : 'Post a New Technology Job'}
      subtitle="Specify scope, required technical skills, budget, and application deadline"
    >
      {loading ? (
        <LoadingSpinner label="Loading job details..." />
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="card-surface p-6 sm:p-8 space-y-5 max-w-4xl">
          <div>
            <label className="block text-sm font-medium text-[#292D32] mb-1.5">Job Title</label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g., Senior Full-Stack React & Node.js Engineer"
              {...register('title', { required: 'Job title is required', minLength: 4 })}
            />
            {errors.title && <p className="text-xs text-[#991B1B] mt-1">{errors.title.message}</p>}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#292D32] mb-1.5">Job Category</label>
              <select className="input-field" {...register('category', { required: true })}>
                {JOB_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#292D32] mb-1.5">
                Experience Level
              </label>
              <select className="input-field" {...register('experienceLevel', { required: true })}>
                {EXPERIENCE_LEVELS.map((l) => (
                  <option key={l.value} value={l.value}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#292D32] mb-1.5">
              Job Description
            </label>
            <textarea
              rows={6}
              className="input-field"
              placeholder="Describe deliverables, architecture context, collaboration tools, and expectations..."
              {...register('description', {
                required: 'Description is required',
                minLength: { value: 20, message: 'Please provide at least 20 characters' },
              })}
            />
            {errors.description && (
              <p className="text-xs text-[#991B1B] mt-1">{errors.description.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-[#292D32] mb-1.5">
              Required Technical Skills (comma separated)
            </label>
            <input
              type="text"
              className="input-field"
              placeholder="React, Node.js, MongoDB, Tailwind CSS, Docker"
              {...register('requiredSkills', { required: 'At least one skill is required' })}
            />
            {errors.requiredSkills && (
              <p className="text-xs text-[#991B1B] mt-1">{errors.requiredSkills.message}</p>
            )}
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#292D32] mb-1.5">Payment Type</label>
              <select className="input-field" {...register('paymentType')}>
                <option value="fixed">Fixed Price</option>
                <option value="hourly">Hourly Rate</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#292D32] mb-1.5">
                Project Budget ($)
              </label>
              <input
                type="number"
                min={10}
                className="input-field"
                {...register('budget', { required: true, min: 10 })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#292D32] mb-1.5">
                Estimated Duration
              </label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g., 4-6 weeks"
                {...register('estimatedDuration', { required: true })}
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#292D32] mb-1.5">
                Freelancers Required
              </label>
              <input
                type="number"
                min={1}
                max={50}
                className="input-field"
                {...register('freelancersRequired', { required: true, min: 1 })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#292D32] mb-1.5">
                Application Deadline
              </label>
              <input
                type="date"
                className="input-field"
                {...register('applicationDeadline', { required: true })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#292D32] mb-1.5">
                Job Visibility
              </label>
              <select className="input-field" {...register('visibility')}>
                <option value="public">Public Marketplace</option>
                <option value="invite_only">Invite Only</option>
              </select>
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate('/poster/jobs')}
              className="px-5 py-2.5 rounded-xl border border-[#E3E5E8] text-sm font-semibold text-[#747B85] hover:text-[#292D32] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-sky px-6 py-2.5 text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              {isEditing ? <Save size={16} /> : <Send size={16} />}
              {isSubmitting ? 'Saving...' : isEditing ? 'Update Job' : 'Publish Job'}
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
}
