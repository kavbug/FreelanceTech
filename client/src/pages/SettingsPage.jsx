import { useState } from 'react';
import { Save, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatFullTimestamp } from '../utils/date';

export default function SettingsPage() {
  const { user, refreshAuth } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [prefs, setPrefs] = useState(
    user?.notificationPreferences || {
      emailAlerts: true,
      jobAlerts: true,
      applicationUpdates: true,
      projectUpdates: true,
      reviewAlerts: true,
    }
  );
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingSettings, setSavingSettings] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await api.put('/auth/settings', { name, notificationPreferences: prefs });
      await refreshAuth();
      toast.success('Settings saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save settings');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    setSavingPwd(true);
    try {
      const { data } = await api.put('/auth/change-password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      toast.success(data.message);
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update password');
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <DashboardLayout
      title="Account Settings"
      subtitle="Manage your account identity, notification preferences, and security"
    >
      <div className="space-y-6 max-w-3xl">
        <form onSubmit={handleSaveSettings} className="card-surface p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[#E3E5E8] pb-3">
            <div>
              <h2 className="font-heading text-lg font-semibold text-[#292D32]">Account Details</h2>
              <p className="text-xs text-[#747B85]">
                Last login: {formatFullTimestamp(user?.lastLoginAt)}
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#E9E5FF] text-xs font-semibold capitalize">
              {user?.role?.replace('_', ' ')}
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#292D32] mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#292D32] mb-1">Email Address</label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="input-field bg-[#F5F5F5] text-[#747B85]"
              />
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            <p className="text-sm font-semibold text-[#292D32]">Notification Preferences</p>
            {[
              ['jobAlerts', 'New matching job alerts'],
              ['applicationUpdates', 'Application status & shortlisting updates'],
              ['projectUpdates', 'Project milestone submissions & revisions'],
              ['reviewAlerts', 'Verified client review alerts'],
            ].map(([key, label]) => (
              <label key={key} className="flex items-center gap-2.5 text-sm text-[#292D32] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(prefs[key])}
                  onChange={(e) => setPrefs((p) => ({ ...p, [key]: e.target.checked }))}
                  className="w-4 h-4 rounded"
                />
                {label}
              </label>
            ))}
          </div>

          <button
            type="submit"
            disabled={savingSettings}
            className="btn-lavender px-5 py-2.5 text-sm inline-flex items-center gap-2 cursor-pointer"
          >
            <Save size={16} />
            {savingSettings ? 'Saving...' : 'Save Preferences'}
          </button>
        </form>

        <form onSubmit={handleChangePassword} className="card-surface p-6 space-y-4">
          <h2 className="font-heading text-lg font-semibold text-[#292D32] flex items-center gap-2">
            <Shield size={18} /> Security & Password
          </h2>
          <div>
            <label className="block text-sm font-medium text-[#292D32] mb-1">
              Current Password
            </label>
            <input
              type="password"
              required
              value={passwords.currentPassword}
              onChange={(e) =>
                setPasswords((p) => ({ ...p, currentPassword: e.target.value }))
              }
              className="input-field"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#292D32] mb-1">New Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={passwords.newPassword}
                onChange={(e) => setPasswords((p) => ({ ...p, newPassword: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#292D32] mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                value={passwords.confirmPassword}
                onChange={(e) =>
                  setPasswords((p) => ({ ...p, confirmPassword: e.target.value }))
                }
                className="input-field"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={savingPwd}
            className="btn-sky px-5 py-2.5 text-sm cursor-pointer"
          >
            {savingPwd ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}
