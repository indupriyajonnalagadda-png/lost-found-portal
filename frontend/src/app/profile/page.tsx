'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { User, Mail, Phone, MapPin, FileText, Lock, Loader2, Save } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import { authAPI } from '@/lib/api';
import { useAuthStore } from '@/store';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, isAuthenticated, setUser } = useAuthStore();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);

  const { register, handleSubmit, reset } = useForm({
    defaultValues: { name: user?.name || '', phone: user?.phone || '', location: user?.location || '', bio: user?.bio || '' }
  });
  const { register: regPw, handleSubmit: handlePw, reset: resetPw, formState: { errors: pwErrors } } = useForm<any>();

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    reset({ name: user?.name, phone: user?.phone, location: user?.location, bio: user?.bio });
  }, [user]);

  const onSaveProfile = async (data: any) => {
    setLoading(true);
    try {
      const res = await authAPI.updateProfile(data);
      setUser(res.data.user);
      toast.success('Profile updated!');
    } catch (_) {} finally { setLoading(false); }
  };

  const onChangePassword = async (data: any) => {
    if (data.newPassword !== data.confirm) { toast.error('Passwords do not match'); return; }
    setPwLoading(true);
    try {
      await authAPI.changePassword({ currentPassword: data.currentPassword, newPassword: data.newPassword });
      toast.success('Password changed!');
      resetPw();
    } catch (_) {} finally { setPwLoading(false); }
  };

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-[#0a0a12]">
      <Navbar />
      <div className="pt-24 pb-16 px-4 max-w-2xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="mb-8">
            <h1 className="text-3xl font-black text-white mb-2">My Profile</h1>
            <p className="text-slate-400">Manage your account settings</p>
          </div>

          {/* Avatar */}
          <div className="glass rounded-2xl border border-white/10 p-6 mb-6 flex items-center gap-5">
            <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white text-3xl font-black">
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{user?.name}</h2>
              <p className="text-slate-400">{user?.email}</p>
              <span className={`text-xs px-2 py-0.5 rounded-full mt-1 inline-block ${user?.role === 'admin' ? 'bg-red-500/20 text-red-400' : 'bg-brand-500/20 text-brand-400'}`}>
                {user?.role}
              </span>
            </div>
          </div>

          {/* Edit Profile */}
          <div className="glass rounded-2xl border border-white/10 p-6 mb-6">
            <h3 className="font-bold text-white mb-5 flex items-center gap-2"><User className="h-4 w-4 text-brand-400" />Profile Information</h3>
            <form onSubmit={handleSubmit(onSaveProfile)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-slate-400 mb-2">Full Name</label>
                  <input {...register('name')} className="input-field" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">Phone</label>
                  <input {...register('phone')} className="input-field" placeholder="+1 234 567 8900" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">Location</label>
                  <input {...register('location')} className="input-field" placeholder="City, Country" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-slate-400 mb-2">Bio</label>
                  <textarea {...register('bio')} rows={3} className="input-field resize-none" placeholder="Tell the community about yourself..." />
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-brand flex items-center gap-2 px-6">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save Changes
              </button>
            </form>
          </div>

          {/* Change Password */}
          <div className="glass rounded-2xl border border-white/10 p-6">
            <h3 className="font-bold text-white mb-5 flex items-center gap-2"><Lock className="h-4 w-4 text-brand-400" />Change Password</h3>
            <form onSubmit={handlePw(onChangePassword)} className="space-y-4">
              {['currentPassword', 'newPassword', 'confirm'].map((field) => (
                <div key={field}>
                  <label className="block text-xs font-medium text-slate-400 mb-2">
                    {field === 'currentPassword' ? 'Current Password' : field === 'newPassword' ? 'New Password' : 'Confirm New Password'}
                  </label>
                  <input {...regPw(field, { required: true })} type="password" className="input-field" placeholder="••••••••" />
                </div>
              ))}
              <button type="submit" disabled={pwLoading} className="btn-brand flex items-center gap-2 px-6">
                {pwLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
                Update Password
              </button>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
