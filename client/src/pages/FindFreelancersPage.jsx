import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Users, Briefcase, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import DashboardLayout from '../components/DashboardLayout';
import Avatar from '../components/Avatar';
import StarRating from '../components/StarRating';
import { EmptyState, LoadingSpinner } from '../components/FeedbackStates';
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
      <div className="card-surface p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative sm:col-span-2">
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#747B85]" />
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
        <LoadingSpinner label="Finding technology professionals..." />
      ) : freelancers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No freelancers match your filters"
          description="Adjust your skill or rating filters to discover more talent."
        />
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {freelancers.map((f) => (
            <div key={f._id} className="card-surface card-surface-hover p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <Avatar src={f.avatarUrl} name={f.user?.name} size="lg" />
                    <div className="min-w-0">
                      <h3 className="font-heading font-semibold text-base text-[#292D32] truncate">
                        {f.user?.name}
                      </h3>
                      <p className="text-xs text-[#747B85] line-clamp-1">{f.headline}</p>
                      <div className="mt-1 flex items-center gap-1.5">
                        <StarRating value={f.averageRating || 0} size={13} showValue />
                        <span className="text-xs text-[#747B85]">({f.totalReviews || 0})</span>
                      </div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-xl bg-[#CFE8FF] text-[#1D4E7A] text-xs font-semibold shrink-0">
                    ${f.hourlyRate || 50}/hr
                  </span>
                </div>

                {f.location && (
                  <p className="text-xs text-[#747B85] inline-flex items-center gap-1 mt-3">
                    <MapPin size={13} /> {f.location}
                  </p>
                )}

                <p className="text-sm text-[#747B85] mt-3 line-clamp-2">
                  {f.bio || 'Technology specialist open for contract projects.'}
                </p>

                <div className="flex flex-wrap gap-1.5 mt-4">
                  {f.skills?.slice(0, 5).map((s) => (
                    <span
                      key={s}
                      className="px-2.5 py-0.5 rounded-lg bg-[#E9E5FF]/60 text-xs font-medium text-[#292D32]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-[#E3E5E8] flex items-center justify-between gap-3">
                <span className="text-xs text-[#747B85] inline-flex items-center gap-1">
                  <Briefcase size={13} /> {f.completedProjectsCount || 0} completed
                </span>
                <Link
                  to={`/freelancers/${f.user?._id}`}
                  className="btn-sky px-3.5 py-2 text-xs"
                >
                  View Profile
                </Link>
              </div>
            </div>
          ))}
        </div>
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
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="mb-6">
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#292D32]">
            Find Technology Freelancers
          </h1>
          <p className="text-sm text-[#747B85] mt-1">
            Browse verified profiles, ratings, and completed project histories.
          </p>
        </div>
        {content}
      </div>
    </div>
  );
}
