import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UserCircle,
  Search,
  FileText,
  FolderKanban,
  Star,
  Bell,
  Settings,
  LogOut,
  PlusCircle,
  Briefcase,
  Users,
  CheckCircle2,
  Bookmark,
  Shield,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import NotificationDropdown from './NotificationDropdown';
import Avatar from './Avatar';

function SidebarContent({ user, profile, navItems, isLinkActive, handleLogout, onNavigate }) {
  return (
    <div className="flex flex-col h-full">
      <div className="h-16 px-5 flex items-center gap-2.5 border-b border-[#E3E5E8]">
        <Link to="/" className="flex items-center gap-2.5" onClick={onNavigate}>
          <div className="w-9 h-9 rounded-xl bg-[#E9E5FF] border border-[#D7CFFF] flex items-center justify-center text-[#292D32]">
            <Briefcase size={18} />
          </div>
          <span className="font-heading font-bold text-lg text-[#292D32]">
            Freelance<span className="text-[#5243C2]">Tech</span>
          </span>
        </Link>
      </div>

      <div className="p-4 border-b border-[#E3E5E8]">
        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#F5F5F5]">
          <Avatar
            src={profile?.avatarUrl || profile?.logoUrl}
            name={user?.name}
            size="md"
            tone={user?.role === 'job_poster' ? 'sky' : 'lavender'}
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#292D32] truncate">{user?.name}</p>
            <p className="text-xs text-[#747B85] capitalize">
              {user?.role?.replace('_', ' ')}
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isLinkActive(item.to);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                active
                  ? 'bg-[#E9E5FF] text-[#292D32] font-semibold'
                  : 'text-[#747B85] hover:bg-[#F5F5F5] hover:text-[#292D32]'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon size={17} />
                {item.label}
              </span>
              {item.badge > 0 && (
                <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-[#292D32] text-white">
                  {item.badge > 99 ? '99+' : item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-[#E3E5E8]">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#747B85] hover:bg-[#FEE2E2]/60 hover:text-[#991B1B] transition-colors cursor-pointer"
        >
          <LogOut size={17} />
          Logout
        </button>
      </div>
    </div>
  );
}

export default function DashboardLayout({ title, subtitle, actions, children }) {
  const { user, profile, logout, unreadNotifications } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const seekerLinks = [
    { to: '/seeker/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/seeker/profile', label: 'My Profile', icon: UserCircle },
    { to: '/jobs', label: 'Find Jobs', icon: Search },
    { to: '/seeker/saved-jobs', label: 'Saved Jobs', icon: Bookmark },
    { to: '/seeker/applications', label: 'My Applications', icon: FileText },
    { to: '/seeker/projects', label: 'My Projects', icon: FolderKanban },
    { to: '/seeker/reviews', label: 'Reviews & Ratings', icon: Star },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadNotifications },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  const posterLinks = [
    { to: '/poster/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/poster/post-job', label: 'Post a Job', icon: PlusCircle },
    { to: '/poster/jobs', label: 'Manage Jobs', icon: Briefcase },
    { to: '/freelancers', label: 'Find Freelancers', icon: Users },
    { to: '/poster/applications', label: 'Applications', icon: FileText },
    { to: '/poster/projects?filter=active', label: 'Active Projects', icon: FolderKanban },
    { to: '/poster/projects?filter=completed', label: 'Completed Projects', icon: CheckCircle2 },
    { to: '/poster/reviews', label: 'Feedback & Reviews', icon: Star },
    { to: '/poster/profile', label: 'Company Profile', icon: UserCircle },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadNotifications },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  const adminLinks = [
    { to: '/admin', label: 'Admin Dashboard', icon: Shield },
    { to: '/jobs', label: 'Browse Jobs', icon: Search },
    { to: '/freelancers', label: 'Freelancers', icon: Users },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadNotifications },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  const navItems =
    user?.role === 'job_poster'
      ? posterLinks
      : user?.role === 'admin'
        ? adminLinks
        : seekerLinks;

  const isLinkActive = (to) => {
    if (to.includes('?')) {
      return `${location.pathname}${location.search}` === to;
    }
    return location.pathname === to;
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-[#E3E5E8] z-30">
        <SidebarContent
          user={user}
          profile={profile}
          navItems={navItems}
          isLinkActive={isLinkActive}
          handleLogout={handleLogout}
        />
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#292D32]/30 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full border-r border-[#E3E5E8] z-10">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-[#F5F5F5] text-[#292D32]"
            >
              <X size={18} />
            </button>
            <SidebarContent
              user={user}
              profile={profile}
              navItems={navItems}
              isLinkActive={isLinkActive}
              handleLogout={handleLogout}
              onNavigate={() => setDrawerOpen(false)}
            />
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur border-b border-[#E3E5E8] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#E3E5E8] text-[#292D32]"
              aria-label="Open navigation"
            >
              <Menu size={19} />
            </button>
            <div className="min-w-0">
              <h1 className="font-heading text-lg sm:text-xl font-bold text-[#292D32] truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs text-[#747B85] truncate hidden sm:block">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {actions}
            <NotificationDropdown />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
