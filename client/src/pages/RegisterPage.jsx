import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { Code2, Building2, UserPlus, Sparkles, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import {
  AuroraOrbs,
  Magnetic,
  Reveal,
  SPRING_SNAPPY,
  SpotlightCard,
} from '../components/MotionPrimitives';

export default function RegisterPage() {
  const { register: registerUser, getHomePath } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'job_poster' ? 'job_poster' : 'job_seeker';
  const [selectedRole, setSelectedRole] = useState(initialRole);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm();

  const passwordVal = watch('password');

  const onSubmit = async (values) => {
    try {
      const user = await registerUser({
        name: values.name,
        email: values.email,
        password: values.password,
        role: selectedRole,
        headline: selectedRole === 'job_seeker' ? values.headline : undefined,
        companyName: selectedRole === 'job_poster' ? values.companyName : undefined,
      });
      toast.success('Account created successfully!');
      navigate(getHomePath(user), { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen ambient-hero flex flex-col relative overflow-hidden">
      <AuroraOrbs variant="hero" />
      <Navbar />
      <div className="relative z-10 flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-5xl grid lg:grid-cols-12 gap-8 items-center">
          {/* Left Studio Ambiance Panel */}
          <Reveal immediate direction="right" className="hidden lg:block lg:col-span-5">
            <SpotlightCard className="p-8 space-y-6">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--accent-sky)] border border-[#0EA5E9]/30 text-xs font-bold text-[#0EA5E9]">
                  <Sparkles size={13} /> Join FreelanceTech
                </span>
                <h2 className="font-heading text-3xl font-bold text-[var(--text-main)] mt-4 leading-snug">
                  {selectedRole === 'job_seeker'
                    ? 'Launch your tech consulting profile.'
                    : 'Hire vetted engineering talent fast.'}
                </h2>
                <p className="text-sm text-[var(--text-muted)] mt-2 leading-relaxed">
                  {selectedRole === 'job_seeker'
                    ? 'Apply to curated fixed-price and hourly contracts, manage deliverables, and earn verified 5-star client proof.'
                    : 'Publish transparent technical scopes, shortlist qualified engineers, and track project delivery in one workspace.'}
                </p>
              </div>

              <div className="space-y-3">
                {[
                  'Instant workspace setup with automatic profile',
                  'Full UTC timestamp tracking on all milestones',
                  'Zero hidden fees or opaque algorithms',
                ].map((line) => (
                  <div
                    key={line}
                    className="flex items-center gap-2.5 p-3 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-light)] text-xs font-medium text-[var(--text-main)]"
                  >
                    <CheckCircle2 size={16} className="text-[#10B981] shrink-0" />
                    <span>{line}</span>
                  </div>
                ))}
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Right Form Card */}
          <Reveal immediate direction="left" className="lg:col-span-7 w-full max-w-lg mx-auto">
            <SpotlightCard tilt={false} className="p-7 sm:p-8">
              <div className="text-center mb-6">
                <h1 className="font-heading text-2xl font-bold text-[var(--text-main)]">
                  Create Your FreelanceTech Account
                </h1>
                <p className="text-sm text-[var(--text-muted)] mt-1">
                  Choose how you want to participate in the marketplace
                </p>
              </div>

              {/* Morphing Role Selection */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                {[
                  {
                    role: 'job_seeker',
                    icon: Code2,
                    title: 'Job Seeker',
                    sub: 'Find freelance tech projects',
                    color: 'text-[#6344F5]',
                  },
                  {
                    role: 'job_poster',
                    icon: Building2,
                    title: 'Job Poster',
                    sub: 'Hire technology talent',
                    color: 'text-[#0EA5E9]',
                  },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = selectedRole === opt.role;
                  return (
                    <button
                      key={opt.role}
                      type="button"
                      onClick={() => setSelectedRole(opt.role)}
                      className="relative p-4 rounded-2xl border border-[var(--border-light)] text-left cursor-pointer bg-[var(--bg-subtle)] overflow-hidden"
                    >
                      {active && (
                        <motion.span
                          layoutId="register-role-highlight"
                          transition={SPRING_SNAPPY}
                          className="absolute inset-0 rounded-2xl border-2 border-[#6344F5] bg-[var(--accent-lavender)]/60"
                        />
                      )}
                      <div className="relative z-10">
                        <Icon size={20} className={`${opt.color} mb-2`} />
                        <p className="font-heading font-bold text-sm text-[var(--text-main)]">
                          {opt.title}
                        </p>
                        <p className="text-xs text-[var(--text-muted)] mt-0.5">{opt.sub}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-main)] mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="Jane Doe"
                    {...register('name', {
                      required: 'Full name is required',
                      minLength: { value: 2, message: 'At least 2 characters' },
                    })}
                  />
                  {errors.name && (
                    <p className="text-xs text-[#FF5C39] mt-1">{errors.name.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-[var(--text-main)] mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    className="input-field"
                    placeholder="jane@example.com"
                    {...register('email', { required: 'Email is required' })}
                  />
                  {errors.email && (
                    <p className="text-xs text-[#FF5C39] mt-1">{errors.email.message}</p>
                  )}
                </div>

                {selectedRole === 'job_seeker' ? (
                  <div>
                    <label className="block text-sm font-medium text-[var(--text-main)] mb-1.5">
                      Professional Headline
                    </label>
                    <input
                      type="text"
                      className="input-field"
                      placeholder="e.g., Full-Stack React & Node.js Engineer"
                      {...register('headline')}
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-sm font-medium text-[var(--text-main)] mb-1.5">
                      Company / Organization Name
                    </label>
                    <input
                      type="text"
                      className="input-field"
                      placeholder="e.g., Acme Cloud Inc."
                      {...register('companyName', {
                        required: 'Company name is required for Job Posters',
                      })}
                    />
                    {errors.companyName && (
                      <p className="text-xs text-[#FF5C39] mt-1">{errors.companyName.message}</p>
                    )}
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-[var(--text-main)] mb-1.5">
                      Password
                    </label>
                    <input
                      type="password"
                      className="input-field"
                      placeholder="Min 6 characters"
                      {...register('password', {
                        required: 'Password is required',
                        minLength: { value: 6, message: 'Minimum 6 characters' },
                      })}
                    />
                    {errors.password && (
                      <p className="text-xs text-[#FF5C39] mt-1">{errors.password.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[var(--text-main)] mb-1.5">
                      Confirm Password
                    </label>
                    <input
                      type="password"
                      className="input-field"
                      placeholder="Repeat password"
                      {...register('confirmPassword', {
                        required: 'Please confirm password',
                        validate: (v) => v === passwordVal || 'Passwords do not match',
                      })}
                    />
                    {errors.confirmPassword && (
                      <p className="text-xs text-[#FF5C39] mt-1">{errors.confirmPassword.message}</p>
                    )}
                  </div>
                </div>

                <Magnetic className="w-full">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`w-full py-3 text-sm inline-flex items-center justify-center gap-2 cursor-pointer ${
                      selectedRole === 'job_poster' ? 'btn-coral' : 'btn-prism'
                    }`}
                  >
                    <UserPlus size={17} />
                    {isSubmitting ? 'Creating Account...' : 'Create Account'}
                  </button>
                </Magnetic>
              </form>

              <p className="text-center text-sm text-[var(--text-muted)] mt-6">
                Already have an account?{' '}
                <Link to="/login" className="font-semibold text-[#6344F5] hover:underline">
                  Sign In
                </Link>
              </p>
            </SpotlightCard>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
