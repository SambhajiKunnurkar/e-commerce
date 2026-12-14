import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, CheckCircle2, ShieldAlert, KeyRound } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, fetchProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'India',
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Change Password state
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    setFormData({
      full_name: user.full_name || '',
      phone: user.phone || '',
      address: user.address || '',
      city: user.city || '',
      state: user.state || '',
      postal_code: user.postal_code || '',
      country: user.country || 'India',
    });
    setAvatarPreview(user.avatar || '');
  }, [user, navigate]);

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const payload = new FormData();
      Object.entries(formData).forEach(([key, val]) => payload.append(key, val));
      if (avatarFile) {
        payload.append('avatar', avatarFile);
      }
      await api.patch('/users/profile/', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      await fetchProfile();
      toast.success('Profile updated');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setChangingPassword(true);
    try {
      await api.post('/users/change-password/', {
        old_password: oldPassword,
        new_password: newPassword,
      });
      setOldPassword('');
      setNewPassword('');
      toast.success('Password changed successfully');
    } catch (err) {
      const msg =
        err.response?.data?.errors?.old_password?.[0] ||
        err.response?.data?.errors?.new_password?.[0] ||
        'Could not change password';
      toast.error(msg);
    } finally {
      setChangingPassword(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="pb-8 border-b border-[#E2DBD0] flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#C85A32] font-semibold">
            Account Settings
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold mt-1">My Profile</h1>
        </div>

        <button
          onClick={logout}
          className="px-5 py-2.5 rounded-full border border-[#141311]/30 text-xs font-semibold hover:bg-[#141311] hover:text-white transition cursor-pointer"
        >
          Sign Out
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Avatar & Verification Status */}
        <div className="lg:col-span-4 p-7 rounded-3xl bg-[#F1ECE4] border border-[#E2DBD0] text-center space-y-4">
          <div className="relative w-28 h-28 mx-auto">
            <img
              src={
                avatarPreview ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                  user.full_name || 'User'
                )}&background=141311&color=FAF8F5&size=200`
              }
              alt={user.full_name}
              className="w-28 h-28 rounded-full object-cover border-2 border-white shadow-md"
            />
            <label
              htmlFor="avatar-upload"
              className="absolute bottom-0 right-0 w-9 h-9 rounded-full bg-[#C85A32] text-white flex items-center justify-center cursor-pointer shadow-md hover:scale-105 transition"
              title="Upload Profile Picture"
            >
              <Camera size={15} />
              <input
                id="avatar-upload"
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <h2 className="font-editorial text-2xl font-semibold">{user.full_name}</h2>
            <p className="text-xs text-[#141311]/65">{user.email}</p>
          </div>

          <div className="pt-2 flex justify-center">
            {user.is_verified ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-medium">
                <CheckCircle2 size={13} /> Verified Member
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-medium">
                <ShieldAlert size={13} /> Unverified Email
              </span>
            )}
          </div>
        </div>

        {/* Right: Edit Profile & Security */}
        <div className="lg:col-span-8 space-y-8">
          <form
            onSubmit={handleProfileSave}
            className="p-7 rounded-3xl bg-white border border-[#E2DBD0] space-y-5"
          >
            <h3 className="font-editorial text-2xl font-semibold">Personal & Default Shipping</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E2DBD0] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E2DBD0] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                Street Address
              </label>
              <textarea
                rows={2}
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E2DBD0] text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                  City
                </label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E2DBD0] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                  State
                </label>
                <input
                  type="text"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E2DBD0] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                  Postal Code
                </label>
                <input
                  type="text"
                  value={formData.postal_code}
                  onChange={(e) => setFormData({ ...formData, postal_code: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E2DBD0] text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="px-7 py-3 rounded-full bg-[#141311] text-[#FAF8F5] text-xs font-semibold hover:bg-[#C85A32] transition cursor-pointer"
            >
              {savingProfile ? 'Saving Changes...' : 'Save Profile'}
            </button>
          </form>

          {/* Change Password */}
          <form
            onSubmit={handlePasswordChange}
            className="p-7 rounded-3xl bg-white border border-[#E2DBD0] space-y-4"
          >
            <div className="flex items-center gap-2">
              <KeyRound size={18} className="text-[#C85A32]" />
              <h3 className="font-editorial text-2xl font-semibold">Change Password</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="password"
                required
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="Current password"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E2DBD0] text-sm"
              />
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (min 8 chars)"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E2DBD0] text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={changingPassword}
              className="px-6 py-2.5 rounded-full border border-[#141311] text-xs font-semibold hover:bg-[#141311] hover:text-white transition cursor-pointer"
            >
              {changingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}