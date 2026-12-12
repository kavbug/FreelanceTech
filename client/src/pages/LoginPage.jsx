import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, LogIn, Layers, ShieldCheck, Sparkles, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { AuroraOrbs, Magnetic, Reveal, SpotlightCard } from '../components/MotionPrimitives';

export default function LoginPage() {
  const { login, getHomePath } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPwd, setShowPwd] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values) => {
    try {
      const user = await login(values.email, values.password);
      toast.success(`Welcome back, ${user.name}!`);
      const redirectTo = location.state?.from || getHomePath(user);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen ambient-hero flex flex-col relative overflow-hidden">
      <AuroraOrbs variant="hero" />
      <Navbar />
      <div className="relative z-10 flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-5xl grid lg:grid-cols-12 gap-8 items-center">
          {/* Left Studio Ambiance Panel */}
          <Reveal immediate direction="right" className="hidden lg:block lg:col-span-6">
            <SpotlightCard className="p-8 space-y-6">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--accent-lavender)] border border-[var(--border-strong)] text-xs font-bold text-[#6344F5]">
                  <Sparkles size={13} /> Prism Studio Workspace
                </span>
                <h2 className="font-heading text-3xl font-bold text-[var(--text-main)] mt-4 leading-snug">
                  Step back into your active contracts & proposals.
                </h2>
                <p className="text-sm text-[var(--text-muted)] mt-2 leading-relaxed">
                  Manage milestones, collaborate on deliverables, and review verified 5-dimension
                  feedback with real-time MongoDB persistence.
                </p>
              </div>

              <div className="space-y-3">
                {[
                  {
                    title: 'Role-Based Dashboards',
                    desc: 'Dedicated workspaces for Job Seekers, Hiring Teams, and Admins.',
                  },
                  {
                    title: 'Verified Project Reviews',
                    desc: 'Authentic client ratings tied strictly to completed projects.',
                  },
                  {
                    title: 'Instant Notifications',
                    desc: 'Stay synced on shortlists, hires, and milestone approvals.',
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex items-start gap-3 p-3.5 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-light)]"
                  >
                    <CheckCircle2 size={17} className="text-[#6344F5] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-[var(--text-main)]">{item.title}</p>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] pt-1">
                <ShieldCheck size={15} className="text-[#10B981]" />
                Secured with JWT authentication and bcrypt password hashing
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Right Form Card */}
          <Reveal immediate direction="left" className="lg:col-span-6 w-full max-w-md mx-auto">
            <SpotlightCard tilt={false} className="p-7 sm:p-8">
              <div className="text-center mb-6">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#6344F5] to-[#0EA5E9] flex items-center justify-center mx-auto text-white mb-3 shadow-md">
                  <Layers size={21} />
                </div>
                <h1 className="font-heading text-2xl font-bold text-[var(--text-main)]">
                  Welcome Back
                </h1>
                <p className="text-sm text-[var(--text-muted)] mt-1">
                  Sign in to your FreelanceTech workspace
                </p>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-main)] mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    className="input-field"
                    placeholder="you@example.com"
                    {...register('email', { required: 'Email is required' })}
                  />
                  {errors.email && (
                    <p className="text-xs text-[#FF5C39] mt-1">{errors.email.message}</p>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-sm font-medium text-[var(--text-main)]">Password</label>
                    <Link
                      to="/forgot-password"
                      className="text-xs font-semibold text-[#6344F5] hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <input
                      type={showPwd ? 'text' : 'password'}
                      className="input-field pr-10"
                      placeholder="••••••••"
                      {...register('password', { required: 'Password is required' })}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPwd((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-main)]"
                    >
                      {showPwd ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-xs text-[#FF5C39] mt-1">{errors.password.message}</p>
                  )}
                </div>

                <Magnetic className="w-full">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full btn-prism py-3 text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LogIn size={17} />
                    {isSubmitting ? 'Signing in...' : 'Sign In'}
                  </button>
                </Magnetic>
              </form>

              <p className="text-center text-sm text-[var(--text-muted)] mt-6 pt-5 border-t border-[var(--border-light)]">
                Don't have an account?{' '}
                <Link to="/register" className="font-semibold text-[#6344F5] hover:underline">
                  Create an account
                </Link>
              </p>
            </SpotlightCard>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
