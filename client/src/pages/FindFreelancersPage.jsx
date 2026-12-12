import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Users, Briefcase, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import DashboardLayout from '../components/DashboardLayout';
import Avatar from '../components/Avatar';
import StarRating from '../components/StarRating';
import { CardSkeleton, EmptyState } from '../components/FeedbackStates';
import {
  PageTransition,
  SpotlightCard,
  StaggerContainer,
  StaggerItem,
} from '../components/MotionPrimitives';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { AVAILABILITY_OPTIONS, EXPERIENCE_LEVELS } from '../utils/constants';

export default function FindFreelancersPage() {
  const { user } = useAuth();
  const [filters, setFilters] = useState({
    search: '',
    skills: '',
    experienceLevel: '',
    minRating: '',
    minCompleted: '',
    availability: '',
    sort: 'rating',
  });
  const [freelancers, setFreelancers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadFreelancers = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      Object.entries(filters).forEach(([k, v]) => {
        if (v !== '') params[k] = v;
      });
      const { data } = await api.get('/profiles/freelancers', { params });
      setFreelancers(data.freelancers || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load freelancers');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadFreelancers();
  }, [loadFreelancers]);

  const update = (k, v) => setFilters((prev) => ({ ...prev, [k]: v }));

  const content = (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="glass-panel rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative sm:col-span-2">
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6344F5]" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => update('search', e.target.value)}
            placeholder="Search by name, title, or bio..."
            className="input-field pl-10"
          />
        </div>

        <input
          type="text"
          value={filters.skills}
          onChange={(e) => update('skills', e.target.value)}
          placeholder="Technical skills (e.g. React, Python)"
          className="input-field"
        />

        <select
          value={filters.experienceLevel}
          onChange={(e) => update('experienceLevel', e.target.value)}
          className="input-field"
        >
          <option value="">Any Experience</option>
          {EXPERIENCE_LEVELS.map((l) => (
            <option key={l.value} value={l.value}>
              {l.label}
            </option>
          ))}
        </select>

        <select
          value={filters.minRating}
          onChange={(e) => update('minRating', e.target.value)}
          className="input-field"
        >
          <option value="">Any Rating</option>
          <option value="4.5">4.5+ Stars</option>
          <option value="4">4.0+ Stars</option>
          <option value="3">3.0+ Stars</option>
        </select>

        <select
          value={filters.minCompleted}
          onChange={(e) => update('minCompleted', e.target.value)}
          className="input-field"
        >
          <option value="">Any Completed Projects</option>
          <option value="1">1+ Completed</option>
          <option value="3">3+ Completed</option>
          <option value="5">5+ Completed</option>
        </select>

        <select
          value={filters.availability}
          onChange={(e) => update('availability', e.target.value)}
          className="input-field"
        >
          <option value="">Any Availability</option>
          {AVAILABILITY_OPTIONS.map((a) => (
            <option key={a.value} value={a.value}>
              {a.label}
            </option>
          ))}
        </select>

        <select
          value={filters.sort}
          onChange={(e) => update('sort', e.target.value)}
          className="input-field"
        >
          <option value="rating">Highest Rated</option>
          <option value="completed">Most Completed Projects</option>
          <option value="rate_asc">Hourly Rate: Low to High</option>
          <option value="rate_desc">Hourly Rate: High to Low</option>
        </select>
      </div>

      {loading ? (
        <CardSkeleton count={6} grid />
      ) : freelancers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No freelancers match your filters"
          description="Adjust your skill or rating filters to discover more talent."
        />
      ) : (
        <StaggerContainer immediate className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {freelancers.map((f) => (
            <StaggerItem key={f._id}>
              <SpotlightCard
                glowColor="rgba(14, 165, 233, 0.18)"
                className="p-6 h-full flex flex-col justify-between card-surface-hover"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <Avatar src={f.avatarUrl} name={f.user?.name} size="lg" />
                      <div className="min-w-0">
                        <h3 className="font-heading font-bold text-base text-[var(--text-main)] truncate">
                          {f.user?.name}
                        </h3>
                        <p className="text-xs text-[var(--text-muted)] line-clamp-1">{f.headline}</p>
                        <div className="mt-1 flex items-center gap-1.5">
                          <StarRating value={f.averageRating || 0} size={13} showValue />
                          <span className="text-xs text-[var(--text-muted)] font-mono-num">
                            ({f.totalReviews || 0})
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-xl bg-[var(--accent-sky)] text-[#0EA5E9] border border-[#0EA5E9]/30 text-xs font-bold font-mono-num shrink-0">
                      ${f.hourlyRate || 50}/hr
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 mt-3">
                    {f.location ? (
                      <p className="text-xs text-[var(--text-muted)] inline-flex items-center gap-1 truncate">
                        <MapPin size={13} /> {f.location}
                      </p>
                    ) : (
                      <span />
                    )}
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                        f.availability === 'available'
                          ? 'bg-[#D1FAE5] text-[#065F46]'
                          : f.availability === 'busy'
                            ? 'bg-[#FFEAE2] text-[#C2410C]'
                            : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          f.availability === 'available'
                            ? 'bg-[#10B981] animate-pulse'
                            : f.availability === 'busy'
                              ? 'bg-[#F59E0B]'
                              : 'bg-[#98A2B3]'
                        }`}
                      />
                      {f.availability === 'available'
                        ? 'Available'
                        : f.availability === 'busy'
                          ? 'Limited'
                          : 'Unavailable'}
                    </span>
                  </div>

                  <p className="text-sm text-[var(--text-muted)] mt-3 line-clamp-2">
                    {f.bio || 'Technology specialist open for contract projects.'}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {f.skills?.slice(0, 5).map((s) => (
                      <span
                        key={s}
                        className="px-2.5 py-0.5 rounded-lg bg-[var(--accent-lavender)] border border-[var(--border-strong)] text-xs font-medium text-[var(--text-main)]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[var(--border-light)] flex items-center justify-between gap-3">
                  <span className="text-xs text-[var(--text-muted)] inline-flex items-center gap-1 font-mono-num">
                    <Briefcase size={13} /> {f.completedProjectsCount || 0} completed
                  </span>
                  <Link
                    to={`/freelancers/${f.user?._id}`}
                    className="btn-prism px-3.5 py-2 text-xs"
                  >
                    View Profile
                  </Link>
                </div>
              </SpotlightCard>
            </StaggerItem>
          ))}
        </StaggerContainer>
      )}
    </div>
  );

  if (user) {
    return (
      <DashboardLayout
        title="Find Freelancers"
        subtitle="Discover vetted software engineers, designers, and cloud specialists"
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
          <span className="text-xs font-bold uppercase tracking-widest text-[#0EA5E9]">
            Talent Network
          </span>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[var(--text-main)] mt-1">
            Find Technology Freelancers
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Browse verified profiles, ratings, and completed project histories.
          </p>
        </div>
        {content}
      </PageTransition>
    </div>
  );
}
