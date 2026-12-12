import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  Bookmark,
  Clock,
  Calendar,
  Users,
  SlidersHorizontal,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import { EmptyState, LoadingSpinner } from '../components/FeedbackStates';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { EXPERIENCE_LEVELS, JOB_CATEGORIES } from '../utils/constants';
import { formatFullTimestamp, formatRelativeTime, formatShortDate } from '../utils/date';

export default function BrowseJobsPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    company: searchParams.get('company') || '',
    skills: searchParams.get('skills') || '',
    category: searchParams.get('category') || 'all',
    experienceLevel: searchParams.get('experienceLevel') || 'all',
    paymentType: searchParams.get('paymentType') || 'all',
    status: searchParams.get('status') || 'open',
    minBudget: searchParams.get('minBudget') || '',
    maxBudget: searchParams.get('maxBudget') || '',
    postedWithin: searchParams.get('postedWithin') || '',
    deadlineBefore: searchParams.get('deadlineBefore') || '',
    sort: searchParams.get('sort') || 'newest',
  });

  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [jobs, setJobs] = useState([]);
  const [savedIds, setSavedIds] = useState(new Set());
  const [appliedIds, setAppliedIds] = useState(new Set());
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 8 };
      Object.entries(filters).forEach(([k, v]) => {
        if (v !== '' && v !== 'all') params[k] = v;
      });
      if (filters.status === 'all') params.status = 'all';

      const { data } = await api.get('/jobs', { params });
      setJobs(data.jobs || []);
      setSavedIds(new Set(data.savedJobIds || []));
      setAppliedIds(new Set(data.appliedJobIds || []));
      setPagination(data.pagination || { total: 0, page: 1, pages: 1 });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load jobs');
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      company: '',
      skills: '',
      category: 'all',
      experienceLevel: 'all',
      paymentType: 'all',
      status: 'open',
      minBudget: '',
      maxBudget: '',
      postedWithin: '',
      deadlineBefore: '',
      sort: 'newest',
    });
    setPage(1);
    setSearchParams({});
  };

  const toggleSave = async (jobId) => {
    if (!user) {
      toast.error('Please log in as a Job Seeker to save jobs');
      return;
    }
    try {
      const { data } = await api.post(`/jobs/${jobId}/save`);
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (data.saved) next.add(jobId);
        else next.delete(jobId);
        return next;
      });
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update saved job');
    }
  };

  const content = (
    <div className="space-y-6">
      {/* Search & Filter Panel */}
      <div className="card-surface p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#747B85]"
            />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => updateFilter('search', e.target.value)}
              placeholder="Search by job title, company, or skill..."
              className="input-field pl-10"
            />
          </div>

          <select
            value={filters.category}
            onChange={(e) => updateFilter('category', e.target.value)}
            className="input-field md:w-56"
          >
            <option value="all">All Categories</option>
            {JOB_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={filters.sort}
            onChange={(e) => updateFilter('sort', e.target.value)}
            className="input-field md:w-48"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="budget_desc">Budget: High to Low</option>
            <option value="budget_asc">Budget: Low to High</option>
          </select>

          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            className="px-4 py-2.5 rounded-xl bg-[#E9E5FF]/60 hover:bg-[#E9E5FF] text-sm font-semibold text-[#292D32] inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <SlidersHorizontal size={16} />
            Filters
          </button>
        </div>

        {showAdvanced && (
          <div className="pt-4 border-t border-[#E3E5E8] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#747B85] mb-1">Company</label>
              <input
                type="text"
                value={filters.company}
                onChange={(e) => updateFilter('company', e.target.value)}
                placeholder="e.g., NovaCloud"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#747B85] mb-1">
                Technical Skills (comma separated)
              </label>
              <input
                type="text"
                value={filters.skills}
                onChange={(e) => updateFilter('skills', e.target.value)}
                placeholder="React, Node.js"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#747B85] mb-1">
                Experience Level
              </label>
              <select
                value={filters.experienceLevel}
                onChange={(e) => updateFilter('experienceLevel', e.target.value)}
                className="input-field"
              >
                <option value="all">Any Level</option>
                {EXPERIENCE_LEVELS.map((l) => (
                  <option key={l.value} value={l.value}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#747B85] mb-1">Payment Type</label>
              <select
                value={filters.paymentType}
                onChange={(e) => updateFilter('paymentType', e.target.value)}
                className="input-field"
              >
                <option value="all">Fixed & Hourly</option>
                <option value="fixed">Fixed Price</option>
                <option value="hourly">Hourly Rate</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#747B85] mb-1">
                Min Budget ($)
              </label>
              <input
                type="number"
                value={filters.minBudget}
                onChange={(e) => updateFilter('minBudget', e.target.value)}
                placeholder="e.g., 500"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#747B85] mb-1">
                Max Budget ($)
              </label>
              <input
                type="number"
                value={filters.maxBudget}
                onChange={(e) => updateFilter('maxBudget', e.target.value)}
                placeholder="e.g., 10000"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#747B85] mb-1">Posted Date</label>
              <select
                value={filters.postedWithin}
                onChange={(e) => updateFilter('postedWithin', e.target.value)}
                className="input-field"
              >
                <option value="">Any Time</option>
                <option value="24h">Last 24 Hours</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#747B85] mb-1">Job Status</label>
              <select
                value={filters.status}
                onChange={(e) => updateFilter('status', e.target.value)}
                className="input-field"
              >
                <option value="open">Open Only</option>
                <option value="all">All Statuses</option>
                <option value="filled">Filled</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#747B85] mb-1">
                Deadline Before
              </label>
              <input
                type="date"
                value={filters.deadlineBefore}
                onChange={(e) => updateFilter('deadlineBefore', e.target.value)}
                className="input-field"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3 flex items-end justify-end">
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#747B85] hover:text-[#292D32] px-3 py-2 rounded-xl hover:bg-[#F5F5F5] cursor-pointer"
              >
                <X size={14} /> Clear all filters
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-sm text-[#747B85]">
        <span>
          Showing <strong className="text-[#292D32]">{jobs.length}</strong> of{' '}
          <strong className="text-[#292D32]">{pagination.total}</strong> jobs
        </span>
      </div>

      {/* Jobs List */}
      {loading ? (
        <LoadingSpinner label="Searching technology jobs..." />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching jobs found"
          description="Try broadening your search terms or clearing some filters."
          action={
            <button type="button" onClick={resetFilters} className="btn-lavender px-4 py-2 text-sm">
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="grid gap-4">
          {jobs.map((job) => {
            const isSaved = savedIds.has(job._id);
            const hasApplied = appliedIds.has(job._id);
            return (
              <div key={job._id} className="card-surface card-surface-hover p-6">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="text-xs font-semibold text-[#5243C2]">
                        {job.companyName || job.postedBy?.name}
                      </span>
                      <span className="text-[#E3E5E8]">•</span>
                      <span className="text-xs text-[#747B85]">{job.category}</span>
                      <StatusBadge status={job.status} />
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F5F5F5] text-[#292D32] capitalize">
                        {job.experienceLevel}
                      </span>
                    </div>

                    <Link
                      to={`/jobs/${job._id}`}
                      className="font-heading text-lg sm:text-xl font-semibold text-[#292D32] hover:text-[#5243C2] transition-colors block"
                    >
                      {job.title}
                    </Link>

                    <p className="text-sm text-[#747B85] mt-2 line-clamp-2">{job.description}</p>

                    <div className="flex flex-wrap gap-1.5 mt-4">
                      {job.requiredSkills?.map((skill) => (
                        <span
                          key={skill}
                          className="px-2.5 py-1 rounded-lg bg-[#E9E5FF]/50 text-xs font-medium text-[#292D32]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="md:text-right flex flex-row md:flex-col items-center md:items-end justify-between gap-3 shrink-0">
                    <div>
                      <p className="font-heading text-xl font-bold text-[#292D32]">
                        ${job.budget?.toLocaleString()}
                        {job.paymentType === 'hourly' && (
                          <span className="text-sm font-normal text-[#747B85]">/hr</span>
                        )}
                      </p>
                      <p className="text-xs text-[#747B85] capitalize">
                        {job.paymentType === 'fixed' ? 'Fixed Price' : 'Hourly Rate'} •{' '}
                        {job.estimatedDuration}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {(!user || user.role === 'job_seeker') && (
                        <button
                          type="button"
                          onClick={() => toggleSave(job._id)}
                          className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                            isSaved
                              ? 'bg-[#FFE8D6] border-[#F8D0B0] text-[#8A4618]'
                              : 'bg-white border-[#E3E5E8] text-[#747B85] hover:text-[#292D32]'
                          }`}
                          title={isSaved ? 'Saved' : 'Save job'}
                        >
                          <Bookmark size={17} className={isSaved ? 'fill-current' : ''} />
                        </button>
                      )}
                      <Link
                        to={`/jobs/${job._id}`}
                        className={`px-4 py-2.5 text-sm ${
                          hasApplied ? 'btn-sky' : 'btn-lavender'
                        }`}
                      >
                        {hasApplied ? 'Applied' : 'Apply Now'}
                      </Link>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3.5 border-t border-[#E3E5E8] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#747B85]">
                  <span
                    className="inline-flex items-center gap-1.5"
                    title={formatFullTimestamp(job.postedAt)}
                  >
                    <Clock size={14} /> Posted {formatRelativeTime(job.postedAt)} (
                    {formatFullTimestamp(job.postedAt)})
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar size={14} /> Deadline: {formatShortDate(job.applicationDeadline)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users size={14} /> {job.applicantsCount || 0} applicant
                    {job.applicantsCount === 1 ? '' : 's'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="p-2 rounded-xl bg-white border border-[#E3E5E8] disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="text-sm font-medium text-[#292D32] px-3">
            Page {pagination.page} of {pagination.pages}
          </span>
          <button
            type="button"
            disabled={page >= pagination.pages}
            onClick={() => setPage((p) => p + 1)}
            className="p-2 rounded-xl bg-white border border-[#E3E5E8] disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </div>
  );

  if (user) {
    return (
      <DashboardLayout
        title="Browse Technology Jobs"
        subtitle="Filter open freelance opportunities by skills, budget, and timeline"
      >
        {content}
      </DashboardLayout>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="mb-6">
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#292D32]">
            Browse Technology Jobs
          </h1>
          <p className="text-sm text-[#747B85] mt-1">
            Discover vetted software engineering, AI, cloud, and UI/UX contracts.
          </p>
        </div>
        {content}
      </div>
    </div>
  );
}
