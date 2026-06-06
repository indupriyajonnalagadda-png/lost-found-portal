'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Upload, X, MapPin, Calendar, Tag, Info, Image as ImageIcon, Loader2 } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import { itemsAPI } from '@/lib/api';
import { useAuthStore } from '@/store';
import toast from 'react-hot-toast';
import Image from 'next/image';

const CATEGORIES = [
  'Electronics', 'Jewelry', 'Clothing', 'Bags & Wallets',
  'Keys', 'Documents', 'Pets', 'Toys', 'Sports Equipment',
  'Books', 'Glasses', 'Vehicles', 'Other'
];

const schema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(100),
  type: z.enum(['lost', 'found']),
  category: z.string().min(1, 'Please select a category'),
  description: z.string().min(10, 'Description must be at least 10 characters').max(1000),
  date: z.string().min(1, 'Date is required'),
  locationAddress: z.string().min(3, 'Location is required'),
  locationCity: z.string().optional(),
  contactName: z.string().optional(),
  contactEmail: z.string().email().optional().or(z.literal('')),
  contactPhone: z.string().optional(),
  reward: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

function NewItemContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated, user } = useAuthStore();
  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: (searchParams.get('type') as 'lost' | 'found') || 'lost',
      contactName: user?.name || '',
      contactEmail: user?.email || '',
    },
  });

  const itemType = watch('type');

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
    }
  }, [isAuthenticated]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const newFiles = [...images, ...files].slice(0, 5);
    setImages(newFiles);
    setPreviews(newFiles.map((f) => URL.createObjectURL(f)));
  };

  const removeImage = (i: number) => {
    const newFiles = images.filter((_, idx) => idx !== i);
    const newPreviews = previews.filter((_, idx) => idx !== i);
    setImages(newFiles);
    setPreviews(newPreviews);
  };

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const form = new FormData();
      Object.entries(data).forEach(([key, val]) => { if (val) form.append(key, val); });
      images.forEach((img) => form.append('images', img));

      await itemsAPI.create(form);
      toast.success('Item posted successfully! 🎉');
      router.push('/items');
    } catch (_) {}
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-[#0a0a12]">
      <Navbar />
      <div className="pt-24 pb-16 px-4 max-w-2xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="mb-8">
            <h1 className="text-3xl font-black text-white mb-2">Post an Item</h1>
            <p className="text-slate-400">Fill in the details to help the community</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Type Toggle */}
            <div className="glass rounded-2xl border border-white/10 p-5">
              <label className="block text-sm font-semibold text-white mb-3">Item Type *</label>
              <div className="grid grid-cols-2 gap-3">
                {(['lost', 'found'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setValue('type', t)}
                    className={`py-4 rounded-xl font-semibold text-sm transition-all border ${
                      itemType === t
                        ? t === 'lost'
                          ? 'bg-red-500/20 border-red-500/50 text-red-300'
                          : 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                        : 'border-white/10 text-slate-400 hover:border-white/20'
                    }`}
                  >
                    {t === 'lost' ? '🔍 I Lost Something' : '✅ I Found Something'}
                  </button>
                ))}
              </div>
            </div>

            {/* Basic Info */}
            <div className="glass rounded-2xl border border-white/10 p-5 space-y-4">
              <h2 className="font-bold text-white flex items-center gap-2"><Info className="h-4 w-4 text-brand-400" />Basic Information</h2>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">Item Title *</label>
                <input {...register('title')} placeholder="e.g. Black iPhone 15, Gold Ring, Car Keys..." className="input-field" />
                {errors.title && <p className="text-red-400 text-xs mt-1">{errors.title.message}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">Category *</label>
                <select {...register('category')} className="input-field">
                  <option value="">Select a category...</option>
                  {CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                </select>
                {errors.category && <p className="text-red-400 text-xs mt-1">{errors.category.message}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">Description *</label>
                <textarea {...register('description')} rows={4} placeholder="Describe the item in detail — color, brand, distinguishing marks, circumstances..." className="input-field resize-none" />
                {errors.description && <p className="text-red-400 text-xs mt-1">{errors.description.message}</p>}
              </div>
            </div>

            {/* Location & Date */}
            <div className="glass rounded-2xl border border-white/10 p-5 space-y-4">
              <h2 className="font-bold text-white flex items-center gap-2"><MapPin className="h-4 w-4 text-brand-400" />Location & Date</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-slate-400 mb-2">Address / Place *</label>
                  <input {...register('locationAddress')} placeholder="Street, landmark, or area..." className="input-field" />
                  {errors.locationAddress && <p className="text-red-400 text-xs mt-1">{errors.locationAddress.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">City</label>
                  <input {...register('locationCity')} placeholder="City name..." className="input-field" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">{itemType === 'lost' ? 'Date Lost' : 'Date Found'} *</label>
                  <input type="date" {...register('date')} max={new Date().toISOString().split('T')[0]} className="input-field" />
                  {errors.date && <p className="text-red-400 text-xs mt-1">{errors.date.message}</p>}
                </div>
              </div>
            </div>

            {/* Images */}
            <div className="glass rounded-2xl border border-white/10 p-5">
              <h2 className="font-bold text-white flex items-center gap-2 mb-4"><ImageIcon className="h-4 w-4 text-brand-400" />Photos (up to 5)</h2>
              <div className="flex flex-wrap gap-3">
                {previews.map((src, i) => (
                  <div key={i} className="relative w-24 h-24 rounded-xl overflow-hidden border border-white/10">
                    <Image src={src} alt="" fill className="object-cover" />
                    <button type="button" onClick={() => removeImage(i)} className="absolute top-1 right-1 bg-black/60 rounded-full p-0.5 text-white hover:bg-red-500/80 transition-colors">
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                {previews.length < 5 && (
                  <label className="w-24 h-24 rounded-xl border-2 border-dashed border-white/20 flex flex-col items-center justify-center cursor-pointer hover:border-brand-500/50 hover:bg-brand-500/5 transition-all">
                    <Upload className="h-5 w-5 text-slate-400 mb-1" />
                    <span className="text-xs text-slate-500">Add Photo</span>
                    <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageChange} />
                  </label>
                )}
              </div>
            </div>

            {/* Contact */}
            <div className="glass rounded-2xl border border-white/10 p-5 space-y-4">
              <h2 className="font-bold text-white flex items-center gap-2"><Tag className="h-4 w-4 text-brand-400" />Contact & Optional</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">Contact Name</label>
                  <input {...register('contactName')} className="input-field" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">Contact Phone</label>
                  <input {...register('contactPhone')} placeholder="+1 234 567 8900" className="input-field" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-slate-400 mb-2">Contact Email</label>
                  <input {...register('contactEmail')} type="email" className="input-field" />
                  {errors.contactEmail && <p className="text-red-400 text-xs mt-1">{errors.contactEmail.message}</p>}
                </div>
                {itemType === 'lost' && (
                  <div className="col-span-2">
                    <label className="block text-xs font-medium text-slate-400 mb-2">Reward (optional)</label>
                    <input {...register('reward')} placeholder="e.g. $50 reward for return" className="input-field" />
                  </div>
                )}
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-brand w-full py-4 text-base flex items-center justify-center gap-2">
              {loading ? <><Loader2 className="h-5 w-5 animate-spin" />Posting...</> : `Post ${itemType === 'lost' ? 'Lost' : 'Found'} Item`}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}

export default function NewItemPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0a0a12]" />}>
      <NewItemContent />
    </Suspense>
  );
}
