import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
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
  Search,
  Zap,
  Layers,
  TrendingUp,
  Briefcase,
  Activity,
  Terminal,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import StarRating from '../components/StarRating';
import Avatar from '../components/Avatar';
import { CardSkeleton } from '../components/FeedbackStates';
import {
  AnimatedCounter,
  AuroraOrbs,
  EASE_OUT_EXPO,
  KineticWords,
  Magnetic,
  MorphingTabs,
  Reveal,
  SPRING_SNAPPY,
  SpotlightCard,
  StaggerContainer,
  StaggerItem,
} from '../components/MotionPrimitives';
import api from '../api/client';
import { formatRelativeTime } from '../utils/date';

const CURRENT_YEAR = new Date().getFullYear();

const PLACEHOLDER_HINTS = [
  'Search React 19, TypeScript, or Next.js...',
  'Search AI RAG pipelines or PyTorch...',
  'Search Kubernetes, AWS, or Terraform...',
  'Search Product Design Systems or Figma...',
];

const CATEGORIES = [
  {
    name: 'Full-Stack Development',
    icon: Code2,
    accent: 'from-[#6344F5] to-[#4F46E5]',
    glow: 'rgba(99, 68, 245, 0.22)',
    pill: 'bg-[#ECE8FF] text-[#4C2FE0] border-[#C9BEFF]',
  },
  {
    name: 'AI & Machine Learning',
    icon: Cpu,
    accent: 'from-[#0EA5E9] to-[#2563EB]',
    glow: 'rgba(14, 165, 233, 0.22)',
    pill: 'bg-[#E0F2FE] text-[#0369A1] border-[#BAE6FD]',
  },
  {
    name: 'DevOps & Cloud',
    icon: Cloud,
    accent: 'from-[#059669] to-[#10B981]',
    glow: 'rgba(5, 150, 105, 0.22)',
    pill: 'bg-[#D1FAE5] text-[#047857] border-[#A7F3D0]',
  },
  {
    name: 'UI/UX & Product Design',
    icon: Palette,
    accent: 'from-[#FF5C39] to-[#F97316]',
    glow: 'rgba(255, 92, 57, 0.22)',
    pill: 'bg-[#FFEAE2] text-[#C2410C] border-[#FDBA74]',
  },
  {
    name: 'Mobile Development',
    icon: Smartphone,
    accent: 'from-[#8B5CF6] to-[#EC4899]',
    glow: 'rgba(139, 92, 246, 0.22)',
    pill: 'bg-[#ECE8FF] text-[#6D28D9] border-[#DDD6FE]',
  },
  {
    name: 'Cybersecurity',
    icon: ShieldCheck,
    accent: 'from-[#0284C7] to-[#0D9488]',
    glow: 'rgba(2, 132, 199, 0.22)',
    pill: 'bg-[#E0F2FE] text-[#0E7490] border-[#A5F3FC]',
  },
  {
    name: 'Data Engineering',
    icon: Database,
    accent: 'from-[#10B981] to-[#84CC16]',
    glow: 'rgba(16, 185, 129, 0.22)',
    pill: 'bg-[#D1FAE5] text-[#065F46] border-[#A7F3D0]',
  },
  {
    name: 'Backend & APIs',
    icon: Terminal,
    accent: 'from-[#F97316] to-[#EAB308]',
    glow: 'rgba(249, 115, 22, 0.22)',
    pill: 'bg-[#FFEAE2] text-[#B45309] border-[#FED7AA]',
  },
];

const TRENDING_SKILLS = ['React', 'Node.js', 'Python', 'AWS', 'Figma', 'MongoDB'];

const MARQUEE_ROW_ONE = [
  'React 19',
  'TypeScript',
  'Next.js',
  'Python',
  'PyTorch',
  'Kubernetes',
  'Terraform',
  'Node.js',
  'Go',
  'Rust',
];

const MARQUEE_ROW_TWO = [
  'AWS Architecture',
  'GraphQL',
  'PostgreSQL',
  'MongoDB',
  'Figma Systems',
  'LangChain & RAG',
  'Docker',
  'CI/CD Pipelines',
  'Tailwind CSS',
  'Zero-Trust Security',
];

const WORKFLOW_BY_ROLE = {
  seeker: [
    {
      step: '01',
      title: 'Craft a Verified Tech Profile',
      desc: 'Showcase your stack, GitHub, portfolio repos, hourly rate, and resume with live profile completion tracking.',
      accent: 'from-[#6344F5] to-[#4F46E5]',
    },
    {
      step: '02',
      title: 'Pitch Tailored Proposals',
      desc: 'Filter open contracts by budget, skill, or timeline. Submit proposals with supporting architecture docs in seconds.',
      accent: 'from-[#0EA5E9] to-[#0284C7]',
    },
    {
      step: '03',
      title: 'Ship Milestones & Earn 5★ Proof',
      desc: 'Track project states from kickoff to review. Completed contracts unlock verified 5-dimension client reviews.',
      accent: 'from-[#059669] to-[#10B981]',
    },
  ],
  poster: [
    {
      step: '01',
      title: 'Scope Your Technical Role',
      desc: 'Publish fixed-price or hourly contracts with required skills, openings, visibility controls, and clear deadlines.',
      accent: 'from-[#FF5C39] to-[#F97316]',
    },
    {
      step: '02',
      title: 'Shortlist & Spin Up Projects',
      desc: 'Compare applicant budgets, resumes, and verified ratings side by side. One click to hire spins up your workspace.',
      accent: 'from-[#6344F5] to-[#4F46E5]',
    },
    {
      step: '03',
      title: 'Approve Deliverables & Rate',
      desc: 'Request revisions or approve final deliverables with an immutable audit trail, then submit verified client ratings.',
      accent: 'from-[#0EA5E9] to-[#059669]',
    },
  ],
};

export default function LandingPage() {
  const navigate = useNavigate();
  const [heroQuery, setHeroQuery] = useState('');
  const [hintIdx, setHintIdx] = useState(0);
  const [deckTab, setDeckTab] = useState('jobs');
  const [activeJourney, setActiveJourney] = useState('seeker');
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [topFreelancers, setTopFreelancers] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [loadingFreelancers, setLoadingFreelancers] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setHintIdx((i) => (i + 1) % PLACEHOLDER_HINTS.length);
    }, 3200);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    api
      .get('/jobs?limit=4&sort=newest')
      .then((res) => setFeaturedJobs(res.data.jobs || []))
      .catch(() => {})
      .finally(() => setLoadingJobs(false));

    api
      .get('/profiles/freelancers?limit=3&sort=rating')
      .then((res) => setTopFreelancers(res.data.freelancers || []))
      .catch(() => {})
      .finally(() => setLoadingFreelancers(false));
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const trimmed = heroQuery.trim();
    navigate(trimmed ? `/jobs?search=${encodeURIComponent(trimmed)}` : '/jobs');
  };

  return (
    <div className="min-h-screen ambient-canvas flex flex-col">
      <Navbar />

      {/* Kinetic Prism Hero */}
      <section className="relative overflow-hidden ambient-hero border-b border-[var(--border-light)]">
        <AuroraOrbs variant="hero" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Kinetic Copy & Command Search */}
            <div className="lg:col-span-7">
              <Reveal immediate delay={0.04}>
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel text-xs font-semibold text-[var(--text-main)] mb-6">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#10B981]" />
                  </span>
                  <span>Live Technology Freelancing Studio</span>
                  <span className="px-1.5 py-0.5 rounded-md bg-[var(--accent-lavender)] text-[#6344F5] font-mono-num text-[10px]">
                    v2.0
                  </span>
                </span>
              </Reveal>

              <h1 className="font-heading text-4xl sm:text-5xl lg:text-[3.6rem] font-bold text-[var(--text-main)] tracking-tight leading-[1.08]">
                <KineticWords text="Ship Bold Tech." delay={0.08} />
                <br />
                <span className="prism-gradient-text">
                  <KineticWords text="Hire Vetted Builders." delay={0.25} />
                </span>
              </h1>

              <Reveal immediate delay={0.35}>
                <p className="mt-5 text-base sm:text-lg text-[var(--text-muted)] leading-relaxed max-w-2xl">
                  An electric, high-trust workspace connecting specialized engineers, AI architects,
                  and product designers with ambitious software teams—backed by milestone workflows
                  and verified 5-dimension client reviews.
                </p>
              </Reveal>

              {/* Command-Style Hero Search with Animated Placeholder */}
              <Reveal immediate delay={0.42}>
                <form
                  onSubmit={handleHeroSearch}
                  className="mt-7 p-2 rounded-2xl glass-panel border border-[var(--border-strong)] flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-2xl shadow-[0_18px_40px_-16px_rgba(99,68,245,0.28)]"
                >
                  <div className="relative flex-1 flex items-center">
                    <Search size={18} className="absolute left-3.5 text-[#6344F5]" />
                    <input
                      type="text"
                      value={heroQuery}
                      onChange={(e) => setHeroQuery(e.target.value)}
                      placeholder={PLACEHOLDER_HINTS[hintIdx]}
                      className="w-full pl-10 pr-4 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] bg-transparent focus:outline-none"
                    />
                  </div>
                  <Magnetic>
                    <button
                      type="submit"
                      className="btn-prism w-full sm:w-auto px-5 py-2.5 text-sm inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
                    >
                      Search Roles
                      <ArrowRight size={15} />
                    </button>
                  </Magnetic>
                </form>
              </Reveal>

              {/* Quick Skill Pills */}
              <Reveal immediate delay={0.5}>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-[var(--text-muted)]">Trending:</span>
                  {TRENDING_SKILLS.map((skill) => (
                    <motion.div
                      key={skill}
                      whileHover={{ y: -2, scale: 1.04 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Link
                        to={`/jobs?skills=${encodeURIComponent(skill)}`}
                        className="inline-block px-2.5 py-1 rounded-lg bg-[var(--bg-card-solid)] border border-[var(--border-light)] hover:border-[#6344F5] hover:text-[#6344F5] text-xs font-medium text-[var(--text-main)] transition-colors shadow-2xs"
                      >
                        {skill}
                      </Link>
                    </motion.div>
                  ))}
                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new CustomEvent('ft:open-command'))}
                    className="ml-1 px-2.5 py-1 rounded-lg bg-[var(--accent-lavender)] text-[#6344F5] text-xs font-semibold cursor-pointer hover:opacity-90 transition-opacity"
                  >
                    Press ⌘K to jump
                  </button>
                </div>
              </Reveal>

              <Reveal immediate delay={0.56}>
                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <Magnetic>
                    <Link
                      to="/jobs"
                      className="btn-prism px-6 py-3 text-sm inline-flex items-center gap-2"
                    >
                      Find Freelance Jobs
                      <ArrowRight size={16} />
                    </Link>
                  </Magnetic>
                  <Magnetic>
                    <Link
                      to="/freelancers"
                      className="btn-coral px-6 py-3 text-sm inline-flex items-center gap-2"
                    >
                      Hire Top Talent
                      <Users size={16} />
                    </Link>
                  </Magnetic>
                </div>
              </Reveal>
            </div>

            {/* Right Interactive Live Studio Deck */}
            <Reveal immediate delay={0.28} direction="left" className="lg:col-span-5">
              <SpotlightCard tilt glowColor="rgba(99, 68, 245, 0.2)" className="p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-[var(--border-light)]">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#6344F5] to-[#0EA5E9] flex items-center justify-center text-white shadow-sm">
                      <TrendingUp size={17} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[var(--text-main)]">Live Studio Deck</p>
                      <p className="text-[11px] text-[var(--text-muted)]">Real-time marketplace pulse</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#D1FAE5] text-[#065F46] text-[11px] font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-ping" /> Live
                  </span>
                </div>

                {/* Morphing Deck Tabs */}
                <div className="my-4">
                  <MorphingTabs
                    layoutId="hero-deck-tabs"
                    size="sm"
                    activeKey={deckTab}
                    onChange={setDeckTab}
                    className="w-full justify-between"
                    items={[
                      { key: 'jobs', label: 'Contracts', icon: Briefcase },
                      { key: 'talent', label: 'Talent', icon: Users },
                      { key: 'stats', label: 'Telemetry', icon: Activity },
                    ]}
                  />
                </div>

                {/* Deck Tab Body */}
                <div className="min-h-[210px]">
                  <AnimatePresence mode="wait">
                    {deckTab === 'jobs' && (
                      <motion.div
                        key="deck-jobs"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.22 }}
                        className="space-y-2.5"
                      >
                        {loadingJobs ? (
                          <div className="space-y-2.5">
                            <div className="h-16 rounded-2xl skeleton-shimmer" />
                            <div className="h-16 rounded-2xl skeleton-shimmer" />
                          </div>
                        ) : featuredJobs.length > 0 ? (
                          featuredJobs.slice(0, 2).map((job) => (
                            <Link
                              key={job._id}
                              to={`/jobs/${job._id}`}
                              className="block p-3.5 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-light)] hover:border-[#6344F5] transition-all group"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="text-[11px] font-bold text-[#6344F5] truncate">
                                    {job.companyName}
                                  </p>
                                  <p className="text-sm font-semibold text-[var(--text-main)] group-hover:text-[#6344F5] truncate mt-0.5">
                                    {job.title}
                                  </p>
                                </div>
                                <span className="px-2.5 py-1 rounded-lg bg-[#D1FAE5] text-[#065F46] text-xs font-bold font-mono-num shrink-0">
                                  ${job.budget?.toLocaleString()}
                                  {job.paymentType === 'hourly' ? '/hr' : ''}
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] mt-2">
                                <span>{job.category}</span>
                                <span className="font-mono-num">{formatRelativeTime(job.postedAt)}</span>
                              </div>
                            </Link>
                          ))
                        ) : (
                          <p className="text-xs text-[var(--text-muted)] py-8 text-center">
                            Explore open technology contracts in the marketplace.
                          </p>
                        )}
                      </motion.div>
                    )}

                    {deckTab === 'talent' && (
                      <motion.div
                        key="deck-talent"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.22 }}
                        className="space-y-2.5"
                      >
                        {loadingFreelancers ? (
                          <div className="space-y-2.5">
                            <div className="h-16 rounded-2xl skeleton-shimmer" />
                            <div className="h-16 rounded-2xl skeleton-shimmer" />
                          </div>
                        ) : topFreelancers.slice(0, 2).map((f) => (
                          <Link
                            key={f._id}
                            to={`/freelancers/${f.user?._id}`}
                            className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-light)] hover:border-[#0EA5E9] transition-all group"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <Avatar src={f.avatarUrl} name={f.user?.name} size="sm" />
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-[var(--text-main)] group-hover:text-[#0EA5E9] truncate">
                                  {f.user?.name}
                                </p>
                                <p className="text-[11px] text-[var(--text-muted)] truncate">
                                  {f.headline}
                                </p>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <StarRating value={f.averageRating || 0} size={12} showValue />
                              <p className="text-[10px] text-[var(--text-muted)] font-mono-num">
                                {f.completedProjectsCount || 0} shipped
                              </p>
                            </div>
                          </Link>
                        ))}
                      </motion.div>
                    )}

                    {deckTab === 'stats' && (
                      <motion.div
                        key="deck-stats"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.22 }}
                        className="grid grid-cols-2 gap-2.5"
                      >
                        {[
                          { label: 'Specialties', value: 10, suffix: '+', color: 'text-[#6344F5]' },
                          { label: 'Rating Dimensions', value: 5, suffix: '★', color: 'text-[#F59E0B]' },
                          { label: 'Audit Accuracy', value: 100, suffix: '%', color: 'text-[#059669]' },
                          { label: 'Milestone States', value: 5, suffix: ' Live', color: 'text-[#0EA5E9]' },
                        ].map((stat) => (
                          <div
                            key={stat.label}
                            className="p-3.5 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-light)]"
                          >
                            <p className={`font-heading text-xl font-bold ${stat.color}`}>
                              <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                            </p>
                            <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{stat.label}</p>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Compact Studio Metrics Strip */}
                <div className="grid grid-cols-3 gap-2.5 pt-3 border-t border-[var(--border-light)]">
                  {[
                    { label: 'Tech Tracks', value: '10+', bg: 'bg-[var(--accent-lavender)]' },
                    { label: 'Verified Only', value: '5★ Proof', bg: 'bg-[var(--accent-sky)]' },
                    { label: 'Audit Trail', value: 'UTC Live', bg: 'bg-[var(--accent-mint)]' },
                  ].map((m) => (
                    <div
                      key={m.label}
                      className={`p-2.5 rounded-2xl ${m.bg} border border-[var(--border-light)] text-center`}
                    >
                      <p className="font-heading text-xs font-bold text-[var(--text-main)]">{m.value}</p>
                      <p className="text-[10px] text-[var(--text-muted)]">{m.label}</p>
                    </div>
                  ))}
                </div>
              </SpotlightCard>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Dual-Direction Kinetic Tech Stack Marquee */}
      <section className="py-6 border-b border-[var(--border-light)] bg-[var(--bg-card-solid)]/65 overflow-hidden marquee-pause space-y-3">
        <div className="animate-marquee-left gap-3">
          {[...MARQUEE_ROW_ONE, ...MARQUEE_ROW_ONE].map((tech, idx) => (
            <Link
              key={`r1-${idx}`}
              to={`/jobs?search=${encodeURIComponent(tech.split(' ')[0])}`}
              className="mx-1.5 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-light)] hover:border-[#6344F5] text-xs font-semibold text-[var(--text-main)] whitespace-nowrap transition-colors"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#6344F5]" />
              {tech}
            </Link>
          ))}
        </div>
        <div className="animate-marquee-right gap-3">
          {[...MARQUEE_ROW_TWO, ...MARQUEE_ROW_TWO].map((tech, idx) => (
            <Link
              key={`r2-${idx}`}
              to={`/jobs?search=${encodeURIComponent(tech.split(' ')[0])}`}
              className="mx-1.5 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-light)] hover:border-[#FF5C39] text-xs font-semibold text-[var(--text-main)] whitespace-nowrap transition-colors"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF5C39]" />
              {tech}
            </Link>
          ))}
        </div>
      </section>

      {/* 3D Spotlight Category Matrix */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#6344F5]">
              Explore Disciplines
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[var(--text-main)] mt-1">
              Popular Technology Categories
            </h2>
          </div>
          <Link
            to="/jobs"
            className="text-sm font-semibold text-[#6344F5] hover:underline inline-flex items-center gap-1"
          >
            View all categories <ArrowRight size={15} />
          </Link>
        </Reveal>

        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <StaggerItem key={cat.name}>
                <Link to={`/jobs?category=${encodeURIComponent(cat.name)}`} className="block h-full">
                  <SpotlightCard
                    glowColor={cat.glow}
                    className="p-5 h-full group card-surface-hover"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div
                          className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${cat.accent} text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300`}
                        >
                          <Icon size={20} />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-heading font-semibold text-sm text-[var(--text-main)] leading-snug">
                            {cat.name}
                          </h3>
                          <p className="text-xs text-[var(--text-muted)] mt-0.5">Browse open roles</p>
                        </div>
                      </div>
                      <ArrowRight
                        size={15}
                        className="text-[var(--text-muted)] group-hover:text-[#6344F5] group-hover:translate-x-1 transition-all shrink-0"
                      />
                    </div>
                  </SpotlightCard>
                </Link>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </section>

      {/* Interactive Morphing Workflow Studio */}
      <section className="relative border-y border-[var(--border-light)] bg-[var(--bg-card-solid)]/60 py-16 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#FF5C39]">
                Workflow Architecture
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[var(--text-main)] mt-1">
                How FreelanceTech Works
              </h2>
              <p className="text-sm text-[var(--text-muted)] mt-1.5">
                Switch perspectives to preview the kinetic end-to-end journey.
              </p>
            </div>

            <MorphingTabs
              layoutId="workflow-role-pill"
              activeKey={activeJourney}
              onChange={setActiveJourney}
              items={[
                { key: 'seeker', label: 'For Freelancers', icon: Code2 },
                { key: 'poster', label: 'For Hiring Teams', icon: Briefcase },
              ]}
            />
          </Reveal>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeJourney}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
              className="relative grid md:grid-cols-3 gap-6"
            >
              {WORKFLOW_BY_ROLE[activeJourney].map((item, idx) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.08, duration: 0.42, ease: EASE_OUT_EXPO }}
                >
                  <SpotlightCard className="p-6 sm:p-7 h-full card-surface-hover">
                    <div className="flex items-center justify-between mb-5">
                      <span
                        className={`inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br ${item.accent} text-white font-heading font-bold text-sm shadow-md`}
                      >
                        {item.step}
                      </span>
                      <Layers size={16} className="text-[var(--text-muted)] opacity-50" />
                    </div>
                    <h3 className="font-heading text-lg font-bold text-[var(--text-main)]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[var(--text-muted)] mt-2 leading-relaxed">
                      {item.desc}
                    </p>
                  </SpotlightCard>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* Featured Open Contracts */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#6344F5]">
              Open Contracts
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[var(--text-main)] mt-1">
              Featured Technology Jobs
            </h2>
          </div>
          <Magnetic>
            <Link to="/jobs" className="btn-sky px-4 py-2.5 text-sm inline-flex items-center gap-1.5">
              Explore All Jobs <ArrowRight size={15} />
            </Link>
          </Magnetic>
        </Reveal>

        {loadingJobs ? (
          <CardSkeleton count={4} />
        ) : (
          <StaggerContainer className="grid md:grid-cols-2 gap-5">
            {featuredJobs.map((job) => (
              <StaggerItem key={job._id}>
                <SpotlightCard className="p-6 h-full flex flex-col justify-between card-surface-hover">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#6344F5]/15 to-[#0EA5E9]/20 border border-[var(--border-strong)] flex items-center justify-center font-heading font-bold text-sm text-[#6344F5] shrink-0">
                          {(job.companyName || 'FT').slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#6344F5] truncate">
                            {job.companyName}
                          </p>
                          <Link
                            to={`/jobs/${job._id}`}
                            className="font-heading text-lg font-bold text-[var(--text-main)] hover:text-[#6344F5] mt-0.5 block leading-snug transition-colors"
                          >
                            {job.title}
                          </Link>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full text-xs font-bold font-mono-num bg-[#D1FAE5] border border-[#A7F3D0] text-[#065F46] shrink-0">
                        ${job.budget?.toLocaleString()}
                        {job.paymentType === 'hourly' ? '/hr' : ''}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--text-muted)] mt-3 line-clamp-2 leading-relaxed">
                      {job.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-4">
                      {job.requiredSkills?.slice(0, 4).map((skill) => (
                        <span
                          key={skill}
                          className="px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-light)] text-xs font-medium text-[var(--text-main)]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[var(--border-light)] flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span className="inline-flex items-center gap-1.5 font-mono-num">
                      <Clock size={14} /> {formatRelativeTime(job.postedAt)}
                    </span>
                    <Link
                      to={`/jobs/${job._id}`}
                      className="font-semibold text-[var(--text-main)] hover:text-[#6344F5] inline-flex items-center gap-1 transition-colors"
                    >
                      View Details <ArrowRight size={13} />
                    </Link>
                  </div>
                </SpotlightCard>
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}
      </section>

      {/* Top Rated Freelancers */}
      <section className="border-y border-[var(--border-light)] bg-[var(--bg-card-solid)]/60 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#0EA5E9]">
                Vetted Specialists
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[var(--text-main)] mt-1">
                Top Rated Freelancers
              </h2>
            </div>
            <Magnetic>
              <Link to="/freelancers" className="btn-lavender px-4 py-2.5 text-sm inline-flex items-center gap-1.5">
                Browse Talent Directory <ArrowRight size={15} />
              </Link>
            </Magnetic>
          </Reveal>

          {loadingFreelancers ? (
            <CardSkeleton count={3} grid />
          ) : (
            <StaggerContainer className="grid md:grid-cols-3 gap-5">
              {topFreelancers.map((f) => (
                <StaggerItem key={f._id}>
                  <SpotlightCard
                    glowColor="rgba(14, 165, 233, 0.18)"
                    className="p-6 h-full flex flex-col justify-between card-surface-hover"
                  >
                    <div>
                      <div className="flex items-center gap-3.5">
                        <Avatar src={f.avatarUrl} name={f.user?.name} size="lg" />
                        <div className="min-w-0">
                          <h3 className="font-heading font-bold text-[var(--text-main)] truncate">
                            {f.user?.name}
                          </h3>
                          <p className="text-xs text-[var(--text-muted)] truncate">{f.headline}</p>
                          <div className="mt-1 flex items-center gap-2">
                            <StarRating value={f.averageRating || 0} size={14} showValue />
                            <span className="text-xs text-[var(--text-muted)] font-mono-num">
                              ({f.totalReviews || 0})
                            </span>
                          </div>
                        </div>
                      </div>
                      <p className="text-sm text-[var(--text-muted)] mt-4 line-clamp-2 leading-relaxed">
                        {f.bio}
                      </p>
                      <div className="flex flex-wrap gap-1.5 mt-4">
                        {f.skills?.slice(0, 4).map((s) => (
                          <span
                            key={s}
                            className="px-2.5 py-0.5 rounded-lg bg-[var(--accent-lavender)] border border-[var(--border-strong)] text-xs font-medium text-[var(--text-main)]"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[var(--border-light)] flex items-center justify-between">
                      <span className="text-xs font-medium text-[var(--text-muted)] font-mono-num">
                        {f.completedProjectsCount || 0} completed
                      </span>
                      <Link
                        to={`/freelancers/${f.user?._id}`}
                        className="text-xs font-bold text-[#6344F5] hover:underline"
                      >
                        View Profile →
                      </Link>
                    </div>
                  </SpotlightCard>
                </StaggerItem>
              ))}
            </StaggerContainer>
          )}
        </div>
      </section>

      {/* Bento Trust Architecture + Verified Outcomes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
        <div className="grid lg:grid-cols-12 gap-6 items-stretch">
          <Reveal direction="right" className="lg:col-span-7">
            <SpotlightCard className="p-7 sm:p-8 h-full flex flex-col justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#6344F5]">
                  <Zap size={13} /> Built for Clarity
                </span>
                <h2 className="font-heading text-2xl font-bold text-[var(--text-main)] mt-1">
                  Why Teams & Engineers Choose FreelanceTech
                </h2>
                <p className="text-sm text-[var(--text-muted)] mt-1">
                  Engineered specifically for software organizations and independent technologists.
                </p>
              </div>

              <div className="mt-6 grid gap-4">
                {[
                  {
                    icon: Award,
                    title: 'Verified Project-Only Reviews',
                    desc: 'Reviews can only be submitted by the hiring client once a project reaches completed status—zero synthetic ratings.',
                    gradient: 'from-[#059669] to-[#10B981]',
                  },
                  {
                    icon: Clock,
                    title: 'Automatic UTC Timestamp Audit Trail',
                    desc: 'Every job posting, application, hire, submission, and completion records immutable server timestamps.',
                    gradient: 'from-[#0EA5E9] to-[#2563EB]',
                  },
                  {
                    icon: DollarSign,
                    title: 'Transparent Fixed & Hourly Scoping',
                    desc: 'Compare proposals, expected budgets, and estimated delivery timelines with zero hidden surprises.',
                    gradient: 'from-[#6344F5] to-[#FF5C39]',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={item.title}
                      whileHover={{ x: 5 }}
                      transition={SPRING_SNAPPY}
                      className="flex gap-4 p-4 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-light)]"
                    >
                      <div
                        className={`w-10 h-10 rounded-xl bg-gradient-to-br ${item.gradient} text-white flex items-center justify-center shrink-0 shadow-sm`}
                      >
                        <Icon size={18} />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[var(--text-main)]">{item.title}</h3>
                        <p className="text-xs text-[var(--text-muted)] mt-0.5 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </SpotlightCard>
          </Reveal>

          <Reveal direction="left" className="lg:col-span-5 flex flex-col justify-between gap-4">
            <div className="px-1">
              <span className="text-xs font-bold uppercase tracking-widest text-[#FF5C39]">
                Verified Outcomes
              </span>
              <h2 className="font-heading text-2xl font-bold text-[var(--text-main)] mt-1">
                What Teams & Builders Say
              </h2>
            </div>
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
              <SpotlightCard
                key={t.author}
                glowColor="rgba(255, 92, 57, 0.16)"
                className="p-6 flex-1 flex flex-col justify-between card-surface-hover"
              >
                <div>
                  <div className="flex items-center gap-1 mb-2.5">
                    <StarRating value={5} size={14} />
                  </div>
                  <p className="text-sm text-[var(--text-main)] leading-relaxed">"{t.quote}"</p>
                </div>
                <div className="mt-4 pt-3 border-t border-[var(--border-light)]">
                  <p className="text-xs font-bold text-[var(--text-main)]">{t.author}</p>
                  <p className="text-xs text-[var(--text-muted)]">{t.role}</p>
                </div>
              </SpotlightCard>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Luminous Prism CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 w-full">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl p-8 sm:p-12 border border-[var(--border-strong)] glass-panel shadow-xl">
            <AuroraOrbs variant="cta" />
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--accent-lavender)] text-[#6344F5] text-xs font-bold mb-3">
                  <Sparkles size={12} /> Ready in 60 seconds
                </span>
                <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[var(--text-main)]">
                  Ready to ship your next tech project?
                </h2>
                <p className="text-[var(--text-muted)] mt-2 max-w-xl text-sm sm:text-base">
                  Join FreelanceTech as a Job Seeker or Job Poster and experience kinetic workflows,
                  transparent hiring, and verified reviews.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Magnetic>
                  <Link
                    to="/register"
                    className="btn-prism px-6 py-3 text-sm inline-flex items-center gap-2"
                  >
                    <CheckCircle2 size={17} />
                    Create Free Account
                  </Link>
                </Magnetic>
                <Link
                  to="/jobs"
                  className="bg-[var(--bg-card-solid)] border border-[var(--border-light)] hover:border-[var(--border-strong)] rounded-2xl px-6 py-3 text-sm font-semibold text-[var(--text-main)] shadow-2xs transition-all"
                >
                  Browse Jobs
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Footer */}
      <footer className="bg-[var(--bg-card-solid)] border-t border-[var(--border-light)] mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid sm:grid-cols-4 gap-8 text-sm">
          <div className="sm:col-span-2">
            <span className="font-heading font-bold text-lg text-[var(--text-main)]">
              Freelance<span className="prism-gradient-text">Tech</span>
            </span>
            <p className="text-[var(--text-muted)] mt-2 max-w-sm">
              A kinetic technology freelancing studio connecting vetted software engineers with
              innovative engineering teams worldwide.
            </p>
          </div>
          <div>
            <p className="font-heading font-semibold text-[var(--text-main)] mb-2">Marketplace</p>
            <ul className="space-y-1.5 text-[var(--text-muted)]">
              <li>
                <Link to="/jobs" className="hover:text-[#6344F5] transition-colors">
                  Browse Jobs
                </Link>
              </li>
              <li>
                <Link to="/freelancers" className="hover:text-[#6344F5] transition-colors">
                  Find Freelancers
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-[#6344F5] transition-colors">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="font-heading font-semibold text-[var(--text-main)] mb-2">Account</p>
            <ul className="space-y-1.5 text-[var(--text-muted)]">
              <li>
                <Link to="/login" className="hover:text-[#6344F5] transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/forgot-password" className="hover:text-[#6344F5] transition-colors">
                  Forgot Password
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[var(--border-light)] py-4 text-center text-xs text-[var(--text-muted)] font-mono-num">
          © {CURRENT_YEAR} FreelanceTech Prism Studio. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
