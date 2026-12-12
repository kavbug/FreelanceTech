import { useEffect, useState } from 'react';
import { Save, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import Avatar from '../components/Avatar';
import { LoadingSpinner } from '../components/FeedbackStates';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function EditPosterProfilePage() {
  const { user, refreshAuth } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: '',
    companyName: '',
    industry: 'Technology',
    companySize: '11-50',
    website: '',
    location: '',
    bio: '',
    logoUrl: '',
  });

  useEffect(() => {
    api
      .get('/profiles/me')
      .then(({ data }) => {
        const p = data.profile || {};
        setForm({
          name: p.user?.name || user?.name || '',
          companyName: p.companyName || '',
          industry: p.industry || 'Technology',
          companySize: p.companySize || '11-50',
          website: p.website || '',
          location: p.location || '',
          bio: p.bio || '',
          logoUrl: p.logoUrl || '',
        });
      })
      .catch((err) => toast.error(err.response?.data?.message || 'Failed to load company profile'))
      .finally(() => setLoading(false));
  }, [user]);

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('avatar', file);
    try {
      const { data } = await api.post('/profiles/avatar', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({ ...prev, logoUrl: data.url }));
      await refreshAuth();
      toast.success('Company logo updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/profiles/poster', form);
      await refreshAuth();
      toast.success('Company profile saved!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save company profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="Company / Client Profile"
      subtitle="Build trust with freelancers by sharing your engineering culture and company details"
    >
      {loading ? (
        <LoadingSpinner label="Loading company profile..." />
      ) : (
        <form onSubmit={handleSave} className="card-surface p-6 sm:p-8 space-y-5 max-w-3xl">
          <div className="flex items-center gap-4">
            <Avatar src={form.logoUrl} name={form.companyName || form.name} size="xl" tone="sky" />
            <div>
              <p className="font-semibold text-sm text-[#292D32]">Company Logo</p>
              <p className="text-xs text-[#747B85] mb-2">PNG, JPG, or WebP up to 5MB</p>
              <label className="btn-sky px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer">
                <Upload size={14} /> Upload Logo
                <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
              </label>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#292D32] mb-1">Your Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#292D32] mb-1">Company Name</label>
              <input
                type="text"
                required
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#292D32] mb-1">Industry</label>
              <input
                type="text"
                value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#292D32] mb-1">Company Size</label>
              <select
                value={form.companySize}
                onChange={(e) => setForm({ ...form, companySize: e.target.value })}
                className="input-field"
              >
                {['Solo Client', '1-10', '11-50', '51-200', '201-500', '500+'].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#292D32] mb-1">Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="San Francisco, CA"
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#292D32] mb-1">Website</label>
            <input
              type="url"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              placeholder="https://company.com"
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#292D32] mb-1">Company Bio</label>
            <textarea
              rows={4}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Tell freelancers about your product, mission, and engineering stack..."
              className="input-field"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="btn-sky px-6 py-2.5 text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <Save size={16} />
              {saving ? 'Saving...' : 'Save Company Profile'}
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
}
