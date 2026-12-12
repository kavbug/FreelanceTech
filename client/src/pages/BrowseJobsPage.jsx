import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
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
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import DashboardLayout from '../components/DashboardLayout';
import StatusBadge from '../components/StatusBadge';
import { CardSkeleton, EmptyState } from '../components/FeedbackStates';
import {
  PageTransition,
  SPRING_SNAPPY,
  SpotlightCard,
  StaggerContainer,
  StaggerItem,
} from '../components/MotionPrimitives';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { EXPERIENCE_LEVELS, JOB_CATEGORIES } from '../utils/constants';
import { formatFullTimestamp, formatRelativeTime, formatShortDate } from '../utils/date';

const QUICK_CATEGORIES = [
  'all',
  'Full-Stack Development',
  'AI & Machine Learning',
  'DevOps & Cloud',
  'UI/UX & Product Design',
  'Backend & APIs',
  'Mobile Development',
];

export default function BrowseJobsPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [nowMs] = useState(() => Date.now());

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
    if (searchParams.has(key)) {
      const next = new URLSearchParams(searchParams);
      if (value === '' || value === 'all') next.delete(key);
      else next.set(key, value);
      setSearchParams(next, { replace: true });
    }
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

  const activeAdvancedCount = [
    filters.company,
    filters.skills,
    filters.experienceLevel !== 'all' ? filters.experienceLevel : '',
    filters.paymentType !== 'all' ? filters.paymentType : '',
    filters.minBudget,
    filters.maxBudget,
    filters.postedWithin,
    filters.deadlineBefore,
    filters.status !== 'open' ? filters.status : '',
  ].filter(Boolean).length;

  const activeChips = [
    filters.search && { key: 'search', label: `Search: "${filters.search}"`, reset: '' },
    filters.company && { key: 'company', label: `Company: ${filters.company}`, reset: '' },
    filters.skills && { key: 'skills', label: `Skills: ${filters.skills}`, reset: '' },
    filters.category !== 'all' && { key: 'category', label: filters.category, reset: 'all' },
    filters.experienceLevel !== 'all' && {
      key: 'experienceLevel',
      label: `Level: ${filters.experienceLevel}`,
      reset: 'all',
    },
    filters.paymentType !== 'all' && {
      key: 'paymentType',
      label: `Type: ${filters.paymentType}`,
      reset: 'all',
    },
    filters.minBudget && { key: 'minBudget', label: `Min $${filters.minBudget}`, reset: '' },
    filters.maxBudget && { key: 'maxBudget', label: `Max $${filters.maxBudget}`, reset: '' },
  ].filter(Boolean);

  const content = (
    <div className="space-y-6">
      {/* Morphing Quick Category Pill Strip */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-light)] w-fit max-w-full">
        {QUICK_CATEGORIES.map((cat) => {
          const active = filters.category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => updateFilter('category', cat)}
              className={`relative px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                active ? 'text-white' : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="jobs-category-pill"
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#6344F5] to-[#4F46E5] shadow-sm"
                />
              )}
              <span className="relative z-10">{cat === 'all' ? 'All Roles' : cat}</span>
            </button>
          );
        })}
      </div>

      {/* Search & Filter Panel */}
      <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6344F5]"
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

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => setShowAdvanced((v) => !v)}
            className={`px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-all ${
              showAdvanced || activeAdvancedCount > 0
                ? 'btn-lavender'
                : 'bg-[var(--bg-subtle)] border border-[var(--border-light)] text-[var(--text-main)] hover:border-[var(--border-strong)]'
            }`}
          >
            <SlidersHorizontal size={16} />
            Filters
            {activeAdvancedCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#6344F5] text-white text-[11px] leading-none font-mono-num">
                {activeAdvancedCount}
              </span>
            )}
          </motion.button>
        </div>

        <AnimatePresence>
          {showAdvanced && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="pt-4 border-t border-[var(--border-light)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">Company</label>
                  <input
                    type="text"
                    value={filters.company}
                    onChange={(e) => updateFilter('company', e.target.value)}
                    placeholder="e.g., NovaCloud"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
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
                  <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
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
                  <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">Payment Type</label>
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
                  <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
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
                  <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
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
                  <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">Posted Date</label>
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
                  <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">Job Status</label>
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
                  <label className="block text-xs font-medium text-[var(--text-muted)] mb-1">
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
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-main)] px-3 py-2 rounded-xl hover:bg-[var(--bg-subtle)] cursor-pointer"
                  >
                    <X size={14} /> Clear all filters
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active Filter Chips */}
        {activeChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {activeChips.map((chip) => (
              <motion.button
                key={chip.key}
                type="button"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => updateFilter(chip.key, chip.reset)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--accent-lavender)] border border-[var(--border-strong)] text-xs font-medium text-[var(--text-main)] cursor-pointer"
              >
                {chip.label}
                <X size={12} />
              </motion.button>
            ))}
          </div>
        )}
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-sm text-[var(--text-muted)]">
        <span>
          Showing <strong className="text-[var(--text-main)] font-mono-num">{jobs.length}</strong> of{' '}
          <strong className="text-[var(--text-main)] font-mono-num">{pagination.total}</strong> jobs
        </span>
      </div>

      {/* Jobs List */}
      {loading ? (
        <CardSkeleton count={4} />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching jobs found"
          description="Try broadening your search terms or clearing some filters."
          action={
            <button type="button" onClick={resetFilters} className="btn-prism px-4 py-2 text-sm cursor-pointer">
              Reset Filters
            </button>
          }
        />
      ) : (
        <StaggerContainer immediate className="grid gap-4">
          {jobs.map((job) => {
            const isSaved = savedIds.has(job._id);
            const hasApplied = appliedIds.has(job._id);
            const companyLabel = job.companyName || job.postedBy?.name || 'FT';
            const daysLeft = job.applicationDeadline
              ? Math.ceil((new Date(job.applicationDeadline).getTime() - nowMs) / 86400000)
              : null;
            const closingSoon = daysLeft !== null && daysLeft >= 0 && daysLeft <= 7 && job.status === 'open';

            return (
              <StaggerItem key={job._id}>
                <SpotlightCard tilt={false} className="p-6 card-surface-hover">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start gap-3.5">
                        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#6344F5]/15 to-[#0EA5E9]/20 border border-[var(--border-strong)] flex items-center justify-center font-heading font-bold text-sm text-[#6344F5] shrink-0">
                          {companyLabel.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="text-xs font-bold text-[#6344F5]">
                              {companyLabel}
                            </span>
                            <span className="text-[var(--border-strong)]">•</span>
                            <span className="text-xs text-[var(--text-muted)]">{job.category}</span>
                            <StatusBadge status={job.status} />
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[var(--bg-subtle)] text-[var(--text-main)] capitalize">
                              {job.experienceLevel}
                            </span>
                            {closingSoon && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FFEAE2] text-[#C2410C] border border-[#FDBA74]">
                                <Sparkles size={11} /> Closing in {daysLeft}d
                              </span>
                            )}
                          </div>

                          <Link
                            to={`/jobs/${job._id}`}
                            className="font-heading text-lg sm:text-xl font-bold text-[var(--text-main)] hover:text-[#6344F5] transition-colors block"
                          >
                            {job.title}
                          </Link>
                        </div>
                      </div>

                      <p className="text-sm text-[var(--text-muted)] mt-3 line-clamp-2 leading-relaxed">
                        {job.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5 mt-4">
                        {job.requiredSkills?.map((skill) => (
                          <span
                            key={skill}
                            className="px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-light)] text-xs font-medium text-[var(--text-main)]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="md:text-right flex flex-row md:flex-col items-center md:items-end justify-between gap-3 shrink-0">
                      <div className="md:px-4 md:py-2.5 md:rounded-2xl md:bg-[var(--bg-subtle)] md:border md:border-[var(--border-light)]">
                        <p className="font-heading text-xl font-bold font-mono-num text-[var(--text-main)]">
                          ${job.budget?.toLocaleString()}
                          {job.paymentType === 'hourly' && (
                            <span className="text-sm font-normal text-[var(--text-muted)]">/hr</span>
                          )}
                        </p>
                        <p className="text-xs text-[var(--text-muted)] capitalize">
                          {job.paymentType === 'fixed' ? 'Fixed Price' : 'Hourly Rate'} •{' '}
                          {job.estimatedDuration}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {(!user || user.role === 'job_seeker') && (
                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.08 }}
                            whileTap={{ scale: 0.88 }}
                            onClick={() => toggleSave(job._id)}
                            className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                              isSaved
                                ? 'bg-[#FFEAE2] border-[#FDBA74] text-[#C2410C]'
                                : 'bg-[var(--bg-card-solid)] border-[var(--border-light)] text-[var(--text-muted)] hover:text-[var(--text-main)] hover:border-[var(--border-strong)]'
                            }`}
                            title={isSaved ? 'Saved' : 'Save job'}
                          >
                            <Bookmark size={17} className={isSaved ? 'fill-current' : ''} />
                          </motion.button>
                        )}
                        <Link
                          to={`/jobs/${job._id}`}
                          className={`px-4 py-2.5 text-sm inline-flex items-center gap-1.5 ${
                            hasApplied ? 'btn-sky' : 'btn-prism'
                          }`}
                        >
                          {hasApplied ? 'Applied' : 'Apply Now'}
                          <ArrowRight size={14} />
                        </Link>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-[var(--border-light)] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[var(--text-muted)]">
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
                    <span className="inline-flex items-center gap-1.5 font-mono-num">
                      <Users size={14} /> {job.applicantsCount || 0} applicant
                      {job.applicantsCount === 1 ? '' : 's'}
                    </span>
                  </div>
                </SpotlightCard>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="p-2.5 rounded-xl bg-[var(--bg-card-solid)] border border-[var(--border-light)] disabled:opacity-40 cursor-pointer hover:border-[var(--border-strong)] text-[var(--text-main)]"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="text-sm font-semibold font-mono-num text-[var(--text-main)] px-3">
            Page {pagination.page} of {pagination.pages}
          </span>
          <button
            type="button"
            disabled={page >= pagination.pages}
            onClick={() => setPage((p) => p + 1)}
            className="p-2.5 rounded-xl bg-[var(--bg-card-solid)] border border-[var(--border-light)] disabled:opacity-40 cursor-pointer hover:border-[var(--border-strong)] text-[var(--text-main)]"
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
    <div className="min-h-screen ambient-canvas flex flex-col">
      <Navbar />
      <PageTransition className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="mb-6">
          <span className="text-xs font-bold uppercase tracking-widest text-[#6344F5]">
            Marketplace Directory
          </span>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[var(--text-main)] mt-1">
            Browse Technology Jobs
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Discover vetted software engineering, AI, cloud, and UI/UX contracts.
          </p>
        </div>
        {content}
      </PageTransition>
    </div>
  );
}
