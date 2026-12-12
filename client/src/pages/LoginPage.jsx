import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, LogIn, Briefcase } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login, getHomePath } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPwd, setShowPwd] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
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

  const fillDemo = (email) => {
    setValue('email', email);
    setValue('password', 'Password123!');
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md card-surface p-7 sm:p-8">
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-2xl bg-[#E9E5FF] border border-[#D7CFFF] flex items-center justify-center mx-auto text-[#292D32] mb-3">
              <Briefcase size={22} />
            </div>
            <h1 className="font-heading text-2xl font-bold text-[#292D32]">Welcome Back</h1>
            <p className="text-sm text-[#747B85] mt-1">Sign in to your FreelanceTech workspace</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#292D32] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                className="input-field"
                placeholder="you@example.com"
                {...register('email', { required: 'Email is required' })}
              />
              {errors.email && (
                <p className="text-xs text-[#991B1B] mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium text-[#292D32]">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-[#5243C2] hover:underline"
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
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#747B85] hover:text-[#292D32]"
                >
                  {showPwd ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-[#991B1B] mt-1">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full btn-lavender py-3 text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogIn size={17} />
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Quick Demo Accounts */}
          <div className="mt-6 pt-5 border-t border-[#E3E5E8]">
            <p className="text-xs font-semibold text-[#747B85] uppercase tracking-wider mb-2.5">
              Quick Demo Credentials (Password123!)
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => fillDemo('freelancer@freelancetech.dev')}
                className="px-2.5 py-2 rounded-xl bg-[#E9E5FF]/60 hover:bg-[#E9E5FF] text-xs font-medium text-[#292D32] cursor-pointer"
              >
                Job Seeker
              </button>
              <button
                type="button"
                onClick={() => fillDemo('client@novacloud.io')}
                className="px-2.5 py-2 rounded-xl bg-[#CFE8FF]/70 hover:bg-[#CFE8FF] text-xs font-medium text-[#292D32] cursor-pointer"
              >
                Job Poster
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin@freelancetech.dev')}
                className="px-2.5 py-2 rounded-xl bg-[#D9F5E5]/80 hover:bg-[#D9F5E5] text-xs font-medium text-[#292D32] cursor-pointer"
              >
                Admin
              </button>
            </div>
          </div>

          <p className="text-center text-sm text-[#747B85] mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-[#5243C2] hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
