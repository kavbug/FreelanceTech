import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Briefcase, Menu, X, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import NotificationDropdown from './NotificationDropdown';
import Avatar from './Avatar';

export default function Navbar() {
  const { user, profile, logout, getHomePath } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-[#292D32] font-semibold' : 'text-[#747B85] hover:text-[#292D32]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#E3E5E8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#E9E5FF] border border-[#D7CFFF] flex items-center justify-center text-[#292D32]">
            <Briefcase size={18} />
          </div>
          <span className="font-heading font-bold text-lg tracking-tight text-[#292D32]">
            Freelance<span className="text-[#5243C2]">Tech</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-7">
          <NavLink to="/jobs" className={navLinkClass}>
            Browse Jobs
          </NavLink>
          <NavLink to="/freelancers" className={navLinkClass}>
            Find Freelancers
          </NavLink>
          {user && (
            <NavLink to={getHomePath()} className={navLinkClass}>
              Dashboard
            </NavLink>
          )}
          {user?.role === 'job_poster' && (
            <NavLink to="/poster/post-job" className={navLinkClass}>
              Post a Job
            </NavLink>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <NotificationDropdown />
              <Link
                to={getHomePath()}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F5F5F5] border border-[#E3E5E8] hover:bg-[#E9E5FF]/50 transition-colors"
              >
                <Avatar
                  src={profile?.avatarUrl || profile?.logoUrl}
                  name={user.name}
                  size="sm"
                />
                <span className="text-sm font-medium text-[#292D32]">{user.name}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="p-2.5 rounded-xl border border-[#E3E5E8] text-[#747B85] hover:text-[#292D32] hover:bg-[#F5F5F5] cursor-pointer"
                title="Logout"
              >
                <LogOut size={17} />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-semibold text-[#292D32] hover:bg-[#F5F5F5] rounded-xl transition-colors"
              >
                Log In
              </Link>
              <Link to="/register" className="btn-lavender px-4 py-2 text-sm">
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="md:hidden p-2 rounded-xl border border-[#E3E5E8] text-[#292D32]"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E3E5E8] bg-white px-4 py-4 space-y-3">
          <Link
            to="/jobs"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm font-medium text-[#292D32]"
          >
            Browse Jobs
          </Link>
          <Link
            to="/freelancers"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm font-medium text-[#292D32]"
          >
            Find Freelancers
          </Link>
          {user ? (
            <>
              <Link
                to={getHomePath()}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 py-2 text-sm font-semibold text-[#5243C2]"
              >
                <LayoutDashboard size={16} />
                Go to Dashboard
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  handleLogout();
                }}
                className="w-full text-left py-2 text-sm font-medium text-[#991B1B]"
              >
                Logout
              </button>
            </>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2.5 rounded-xl border border-[#E3E5E8] text-sm font-semibold"
              >
                Log In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2.5 btn-lavender text-sm"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
