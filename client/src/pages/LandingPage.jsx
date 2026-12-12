import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Code2,
  Cpu,
  Cloud,
  Palette,
  Smartphone,
  ShieldCheck,
  Database,
  Sparkles,
  CheckCircle2,
  Clock,
  DollarSign,
  Users,
  Award,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import StarRating from '../components/StarRating';
import Avatar from '../components/Avatar';
import api from '../api/client';
import { formatRelativeTime } from '../utils/date';

const CATEGORIES = [
  { name: 'Full-Stack Development', icon: Code2, tone: 'bg-[#E9E5FF]' },
  { name: 'AI & Machine Learning', icon: Cpu, tone: 'bg-[#CFE8FF]' },
  { name: 'DevOps & Cloud', icon: Cloud, tone: 'bg-[#D9F5E5]' },
  { name: 'UI/UX & Product Design', icon: Palette, tone: 'bg-[#FFE8D6]' },
  { name: 'Mobile Development', icon: Smartphone, tone: 'bg-[#E9E5FF]' },
  { name: 'Cybersecurity', icon: ShieldCheck, tone: 'bg-[#CFE8FF]' },
  { name: 'Data Engineering', icon: Database, tone: 'bg-[#D9F5E5]' },
  { name: 'Backend & APIs', icon: Sparkles, tone: 'bg-[#FFE8D6]' },
];

export default function LandingPage() {
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [topFreelancers, setTopFreelancers] = useState([]);

  useEffect(() => {
    api
      .get('/jobs?limit=4&sort=newest')
      .then((res) => setFeaturedJobs(res.data.jobs || []))
      .catch(() => {});

    api
      .get('/profiles/freelancers?limit=3&sort=rating')
      .then((res) => setTopFreelancers(res.data.freelancers || []))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white border-b border-[#E3E5E8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-3xl mx-auto text-center">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E9E5FF] text-[#292D32] text-xs font-semibold border border-[#D7CFFF] mb-6">
              <Sparkles size={14} className="text-[#5243C2]" />
              Trusted Technology Freelancing Marketplace
            </span>

            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-[#292D32] tracking-tight leading-tight">
              Find Opportunities. Build Your Future.
            </h1>

            <p className="mt-5 text-lg sm:text-xl text-[#747B85] leading-relaxed">
              Connect talented technology professionals with companies building the future.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/jobs"
                className="w-full sm:w-auto btn-lavender px-7 py-3.5 text-base inline-flex items-center justify-center gap-2"
              >
                Find Freelance Jobs
                <ArrowRight size={18} />
              </Link>
              <Link
                to="/freelancers"
                className="w-full sm:w-auto btn-sky px-7 py-3.5 text-base inline-flex items-center justify-center gap-2"
              >
                Hire Developers
                <Users size={18} />
              </Link>
            </div>

            <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4 text-left">
              {[
                { label: 'Verified Tech Roles', value: '10+ Categories' },
                { label: 'Project Tracking', value: 'Milestone & Status' },
                { label: 'Client Reviews', value: '100% Project-Verified' },
                { label: 'Zero Friction', value: 'Instant Proposals' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="p-4 rounded-2xl bg-[#F5F5F5] border border-[#E3E5E8]"
                >
                  <p className="text-sm font-bold text-[#292D32]">{stat.value}</p>
                  <p className="text-xs text-[#747B85] mt-0.5">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Popular Technology Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#292D32]">
              Popular Technology Categories
            </h2>
            <p className="text-[#747B85] mt-1">
              Explore specialized engineering, AI, cloud, and product roles.
            </p>
          </div>
          <Link to="/jobs" className="text-sm font-semibold text-[#5243C2] hover:underline">
            View all categories →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.name}
                to={`/jobs?category=${encodeURIComponent(cat.name)}`}
                className="card-surface card-surface-hover p-5 flex items-center gap-4"
              >
                <div
                  className={`w-12 h-12 rounded-2xl ${cat.tone} flex items-center justify-center text-[#292D32] shrink-0`}
                >
                  <Icon size={22} />
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-sm text-[#292D32] truncate">{cat.name}</h3>
                  <p className="text-xs text-[#747B85] mt-0.5">Browse open roles</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-white border-y border-[#E3E5E8] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#292D32]">
              How FreelanceTech Works
            </h2>
            <p className="text-[#747B85] mt-2">
              Structured workflows from job discovery to verified delivery and ratings.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                title: 'Create Profile or Post a Job',
                desc: 'Freelancers showcase verified skills, GitHub, and resumes. Companies post clear budgets, deadlines, and technical requirements.',
                tone: 'bg-[#E9E5FF]',
              },
              {
                step: '02',
                title: 'Shortlist & Hire with Confidence',
                desc: 'Compare proposals, budgets, and verified client ratings side by side. Accept an applicant to automatically spin up a tracked project.',
                tone: 'bg-[#CFE8FF]',
              },
              {
                step: '03',
                title: 'Deliver Milestones & Earn Reviews',
                desc: 'Manage work through transparent project states. Upon completion, clients submit verified 5-dimension ratings.',
                tone: 'bg-[#D9F5E5]',
              },
            ].map((item) => (
              <div key={item.step} className="card-surface p-6">
                <span
                  className={`inline-flex items-center justify-center w-10 h-10 rounded-xl ${item.tone} font-heading font-bold text-sm text-[#292D32]`}
                >
                  {item.step}
                </span>
                <h3 className="font-heading text-lg font-semibold text-[#292D32] mt-4">
                  {item.title}
                </h3>
                <p className="text-sm text-[#747B85] mt-2 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#292D32]">
              Featured Technology Jobs
            </h2>
            <p className="text-[#747B85] mt-1">Freshly posted opportunities from innovative teams.</p>
          </div>
          <Link to="/jobs" className="btn-sky px-4 py-2 text-sm inline-flex items-center gap-1.5">
            Explore All Jobs <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          {featuredJobs.map((job) => (
            <div key={job._id} className="card-surface card-surface-hover p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#5243C2]">{job.companyName}</p>
                    <Link
                      to={`/jobs/${job._id}`}
                      className="font-heading text-lg font-semibold text-[#292D32] hover:text-[#5243C2] mt-1 block"
                    >
                      {job.title}
                    </Link>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#D9F5E5] text-[#175B3A] shrink-0">
                    ${job.budget?.toLocaleString()}
                    {job.paymentType === 'hourly' ? '/hr' : ''}
                  </span>
                </div>
                <p className="text-sm text-[#747B85] mt-2.5 line-clamp-2">{job.description}</p>
                <div className="flex flex-wrap gap-1.5 mt-4">
                  {job.requiredSkills?.slice(0, 4).map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-1 rounded-lg bg-[#F5F5F5] border border-[#E3E5E8] text-xs font-medium text-[#292D32]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-[#E3E5E8] flex items-center justify-between text-xs text-[#747B85]">
                <span className="inline-flex items-center gap-1">
                  <Clock size={14} /> {formatRelativeTime(job.postedAt)}
                </span>
                <Link
                  to={`/jobs/${job._id}`}
                  className="font-semibold text-[#292D32] hover:text-[#5243C2]"
                >
                  View Details →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Top Rated Freelancers */}
      <section className="bg-white border-y border-[#E3E5E8] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#292D32]">
                Top Rated Freelancers
              </h2>
              <p className="text-[#747B85] mt-1">
                Verified engineers and designers with proven project delivery.
              </p>
            </div>
            <Link to="/freelancers" className="btn-lavender px-4 py-2 text-sm">
              Browse Talent Directory
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {topFreelancers.map((f) => (
              <div key={f._id} className="card-surface card-surface-hover p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3.5">
                    <Avatar src={f.avatarUrl} name={f.user?.name} size="lg" />
                    <div className="min-w-0">
                      <h3 className="font-heading font-semibold text-[#292D32] truncate">
                        {f.user?.name}
                      </h3>
                      <p className="text-xs text-[#747B85] truncate">{f.headline}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <StarRating value={f.averageRating || 0} size={14} showValue />
                        <span className="text-xs text-[#747B85]">
                          ({f.totalReviews || 0} reviews)
                        </span>
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-[#747B85] mt-4 line-clamp-2">{f.bio}</p>
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {f.skills?.slice(0, 4).map((s) => (
                      <span
                        key={s}
                        className="px-2.5 py-0.5 rounded-lg bg-[#E9E5FF]/60 text-xs font-medium text-[#292D32]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[#E3E5E8] flex items-center justify-between">
                  <span className="text-xs font-medium text-[#747B85]">
                    {f.completedProjectsCount || 0} completed projects
                  </span>
                  <Link
                    to={`/freelancers/${f.user?._id}`}
                    className="text-xs font-semibold text-[#5243C2] hover:underline"
                  >
                    View Profile →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose FreelanceTech + Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
        <div className="grid lg:grid-cols-2 gap-8 items-start">
          <div className="card-surface p-7">
            <h2 className="font-heading text-2xl font-bold text-[#292D32]">
              Why Choose FreelanceTech?
            </h2>
            <p className="text-sm text-[#747B85] mt-1">
              Engineered specifically for software teams and independent technologists.
            </p>
            <div className="mt-6 space-y-4">
              {[
                {
                  icon: Award,
                  title: 'Verified Project-Only Reviews',
                  desc: 'Reviews can only be submitted by the hiring client once a project reaches completed status—no fake ratings.',
                  bg: 'bg-[#D9F5E5]',
                },
                {
                  icon: Clock,
                  title: 'Automatic UTC Timestamp Audit Trail',
                  desc: 'Every job posting, application, hire, submission, and completion records immutable server timestamps.',
                  bg: 'bg-[#CFE8FF]',
                },
                {
                  icon: DollarSign,
                  title: 'Transparent Fixed & Hourly Scoping',
                  desc: 'Compare proposals, expected budgets, and estimated delivery timelines with zero hidden surprises.',
                  bg: 'bg-[#E9E5FF]',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex gap-3.5">
                    <div
                      className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center text-[#292D32] shrink-0`}
                    >
                      <Icon size={18} />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-[#292D32]">{item.title}</h3>
                      <p className="text-xs text-[#747B85] mt-0.5 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="font-heading text-2xl font-bold text-[#292D32]">
              What Teams & Builders Say
            </h2>
            {[
              {
                quote:
                  'We hired a senior React and Node.js architect in 48 hours. The project status workflow kept our engineering sprint completely aligned.',
                author: 'Marcus Chen',
                role: 'VP Engineering, NovaCloud Systems',
              },
              {
                quote:
                  'Verified 5-dimension ratings on FreelanceTech helped my consulting practice win three enterprise contracts in one quarter.',
                author: 'Arjun Mehta',
                role: 'Senior Full-Stack Freelancer',
              },
            ].map((t) => (
              <div key={t.author} className="card-surface p-6">
                <div className="flex items-center gap-1 text-[#F59E0B] mb-2">
                  <StarRating value={5} size={14} />
                </div>
                <p className="text-sm text-[#292D32] leading-relaxed">"{t.quote}"</p>
                <p className="text-xs font-semibold text-[#292D32] mt-3">{t.author}</p>
                <p className="text-xs text-[#747B85]">{t.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 w-full">
        <div className="rounded-3xl bg-[#E9E5FF] border border-[#D7CFFF] p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#292D32]">
              Ready to ship your next tech project?
            </h2>
            <p className="text-[#292D32]/80 mt-2 max-w-xl text-sm sm:text-base">
              Join FreelanceTech as a Job Seeker or Job Poster and experience transparent hiring,
              milestone tracking, and verified reviews.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/register" className="btn-dark px-6 py-3 text-sm inline-flex items-center gap-2">
              <CheckCircle2 size={17} />
              Create Free Account
            </Link>
            <Link to="/jobs" className="bg-white border border-[#E3E5E8] rounded-xl px-6 py-3 text-sm font-semibold text-[#292D32] hover:bg-[#F5F5F5]">
              Browse Jobs
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-[#E3E5E8] mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid sm:grid-cols-4 gap-8 text-sm">
          <div className="sm:col-span-2">
            <span className="font-heading font-bold text-lg text-[#292D32]">
              Freelance<span className="text-[#5243C2]">Tech</span>
            </span>
            <p className="text-[#747B85] mt-2 max-w-sm">
              A modern SaaS marketplace connecting vetted technology freelancers with innovative
              engineering teams worldwide.
            </p>
          </div>
          <div>
            <p className="font-semibold text-[#292D32] mb-2">Marketplace</p>
            <ul className="space-y-1.5 text-[#747B85]">
              <li><Link to="/jobs" className="hover:text-[#292D32]">Browse Jobs</Link></li>
              <li><Link to="/freelancers" className="hover:text-[#292D32]">Find Freelancers</Link></li>
              <li><Link to="/register" className="hover:text-[#292D32]">Create Account</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-[#292D32] mb-2">Account</p>
            <ul className="space-y-1.5 text-[#747B85]">
              <li><Link to="/login" className="hover:text-[#292D32]">Sign In</Link></li>
              <li><Link to="/forgot-password" className="hover:text-[#292D32]">Forgot Password</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[#E3E5E8] py-4 text-center text-xs text-[#747B85]">
          © {new Date().getFullYear()} FreelanceTech Marketplace. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
