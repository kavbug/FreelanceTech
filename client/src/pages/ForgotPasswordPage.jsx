import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import api from '../api/client';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [devToken, setDevToken] = useState('');
  const [sentMessage, setSentMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;
    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setSentMessage(data.message);
      if (data.devResetToken) {
        setDevToken(data.devResetToken);
      }
      toast.success('Reset instructions generated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to process request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md card-surface p-7 sm:p-8">
          <div className="w-12 h-12 rounded-2xl bg-[#CFE8FF] flex items-center justify-center text-[#292D32] mb-4">
            <Mail size={22} />
          </div>
          <h1 className="font-heading text-2xl font-bold text-[#292D32]">Forgot Password</h1>
          <p className="text-sm text-[#747B85] mt-1">
            Enter your account email and we will generate a password reset token.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#292D32] mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="you@example.com"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full btn-sky py-3 text-sm cursor-pointer"
            >
              {submitting ? 'Generating...' : 'Send Reset Link'}
            </button>
          </form>

          {sentMessage && (
            <div className="mt-5 p-4 rounded-xl bg-[#D9F5E5] border border-[#B6E8CA] text-xs text-[#175B3A] space-y-2">
              <p className="font-medium">{sentMessage}</p>
              {devToken && (
                <div>
                  <p className="font-semibold">Development Reset Link:</p>
                  <Link
                    to={`/reset-password?token=${devToken}`}
                    className="underline font-semibold break-all"
                  >
                    Proceed to Reset Password →
                  </Link>
                </div>
              )}
            </div>
          )}

          <Link
            to="/login"
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#747B85] hover:text-[#292D32]"
          >
            <ArrowLeft size={15} /> Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
