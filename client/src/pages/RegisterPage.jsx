import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Code2, Building2, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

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
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-lg card-surface p-7 sm:p-8">
          <div className="text-center mb-6">
            <h1 className="font-heading text-2xl font-bold text-[#292D32]">
              Create Your FreelanceTech Account
            </h1>
            <p className="text-sm text-[#747B85] mt-1">
              Choose how you want to participate in the marketplace
            </p>
          </div>

          {/* Role Selection */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <button
              type="button"
              onClick={() => setSelectedRole('job_seeker')}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                selectedRole === 'job_seeker'
                  ? 'bg-[#E9E5FF] border-[#9F91F5] shadow-sm'
                  : 'bg-[#F5F5F5] border-[#E3E5E8] hover:bg-white'
              }`}
            >
              <Code2 size={20} className="text-[#292D32] mb-2" />
              <p className="font-semibold text-sm text-[#292D32]">Job Seeker</p>
              <p className="text-xs text-[#747B85] mt-0.5">Find freelance tech projects</p>
            </button>

            <button
              type="button"
              onClick={() => setSelectedRole('job_poster')}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                selectedRole === 'job_poster'
                  ? 'bg-[#CFE8FF] border-[#7DBCF5] shadow-sm'
                  : 'bg-[#F5F5F5] border-[#E3E5E8] hover:bg-white'
              }`}
            >
              <Building2 size={20} className="text-[#292D32] mb-2" />
              <p className="font-semibold text-sm text-[#292D32]">Job Poster</p>
              <p className="text-xs text-[#747B85] mt-0.5">Hire technology talent</p>
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#292D32] mb-1.5">Full Name</label>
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
                <p className="text-xs text-[#991B1B] mt-1">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#292D32] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                className="input-field"
                placeholder="jane@example.com"
                {...register('email', { required: 'Email is required' })}
              />
              {errors.email && (
                <p className="text-xs text-[#991B1B] mt-1">{errors.email.message}</p>
              )}
            </div>

            {selectedRole === 'job_seeker' ? (
              <div>
                <label className="block text-sm font-medium text-[#292D32] mb-1.5">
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
                <label className="block text-sm font-medium text-[#292D32] mb-1.5">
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
                  <p className="text-xs text-[#991B1B] mt-1">{errors.companyName.message}</p>
                )}
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-[#292D32] mb-1.5">Password</label>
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
                  <p className="text-xs text-[#991B1B] mt-1">{errors.password.message}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-[#292D32] mb-1.5">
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
                  <p className="text-xs text-[#991B1B] mt-1">{errors.confirmPassword.message}</p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-3 text-sm inline-flex items-center justify-center gap-2 cursor-pointer ${
                selectedRole === 'job_poster' ? 'btn-sky' : 'btn-lavender'
              }`}
            >
              <UserPlus size={17} />
              {isSubmitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-[#747B85] mt-6">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#5243C2] hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
