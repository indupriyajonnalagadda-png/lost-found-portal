'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  MapPin, Calendar, Tag, Phone, Mail, User,
  Bookmark, BookmarkCheck, ChevronLeft, Share2,
  Eye, CheckCircle, Trash2, Edit, Flag
} from 'lucide-react';
import { format } from 'date-fns';
import Navbar from '@/components/layout/Navbar';
import { itemsAPI } from '@/lib/api';
import { useAuthStore } from '@/store';
import toast from 'react-hot-toast';

export default function ItemDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [item, setItem] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [bookmarked, setBookmarked] = useState(false);

  useEffect(() => {
    if (id) {
      itemsAPI.getById(id as string)
        .then((res) => {
          setItem(res.data.data);
          setBookmarked(res.data.data.bookmarkedBy?.includes(user?.id));
        })
        .catch(() => router.push('/404'))
        .finally(() => setLoading(false));
    }
  }, [id]);

  const handleBookmark = async () => {
    if (!isAuthenticated) { toast.error('Please login to bookmark'); return; }
    try {
      const res = await itemsAPI.toggleBookmark(id as string);
      setBookmarked(res.data.bookmarked);
      toast.success(res.data.message);
    } catch (_) {}
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    try {
      await itemsAPI.delete(id as string);
      toast.success('Item deleted');
      router.push('/items');
    } catch (_) {}
  };

  const handleMarkResolved = async () => {
    try {
      const form = new FormData();
      form.append('status', 'resolved');
      const res = await itemsAPI.update(id as string, form);
      setItem(res.data.data);
      toast.success('Marked as resolved! 🎉');
    } catch (_) {}
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a12]">
        <Navbar />
        <div className="pt-24 max-w-5xl mx-auto px-4 grid md:grid-cols-2 gap-8 animate-pulse">
          <div className="h-80 bg-white/5 rounded-2xl" />
          <div className="space-y-4">
            <div className="h-8 bg-white/5 rounded-xl w-3/4" />
            <div className="h-4 bg-white/5 rounded w-1/2" />
            <div className="h-20 bg-white/5 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!item) return null;

  const isOwner = user?.id === item.postedBy?._id;
  const isAdmin = user?.role === 'admin';

  return (
    <div className="min-h-screen bg-[#0a0a12]">
      <Navbar />
      <div className="pt-20 pb-16 px-4 max-w-5xl mx-auto">
        {/* Back */}
        <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 mt-4 transition-colors">
          <ChevronLeft className="h-4 w-4" />
          Back to items
        </button>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Images */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-slate-900 border border-white/10">
              {item.images?.length > 0 ? (
                <Image src={item.images[activeImage]?.url} alt={item.title} fill className="object-cover" />
              ) : (
                <div className="flex items-center justify-center h-full text-8xl opacity-30">
                  {item.type === 'lost' ? '🔍' : '✅'}
                </div>
              )}
              {item.status === 'resolved' && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <div className="glass rounded-2xl px-6 py-3 flex items-center gap-2 text-white font-bold">
                    <CheckCircle className="h-5 w-5 text-emerald-400" />
                    Resolved
                  </div>
                </div>
              )}
            </div>
            {/* Thumbnails */}
            {item.images?.length > 1 && (
              <div className="flex gap-2 mt-3">
                {item.images.map((img: any, i: number) => (
                  <button key={i} onClick={() => setActiveImage(i)}
                    className={`relative w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${i === activeImage ? 'border-brand-500' : 'border-white/10'}`}>
                    <Image src={img.url} alt="" fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Details */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className={item.type === 'lost' ? 'badge-lost' : 'badge-found'}>
                  {item.type === 'lost' ? '🔍 Lost' : '✅ Found'}
                </span>
                <span className="badge-resolved capitalize">{item.category}</span>
              </div>
              <h1 className="text-3xl font-black text-white mb-2">{item.title}</h1>
              <div className="flex items-center gap-4 text-sm text-slate-400">
                <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" />{item.views} views</span>
              </div>
            </div>

            <p className="text-slate-300 leading-relaxed">{item.description}</p>

            {/* Info Grid */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: <MapPin className="h-4 w-4 text-brand-400" />, label: 'Location', value: item.location?.address },
                { icon: <Calendar className="h-4 w-4 text-brand-400" />, label: item.type === 'lost' ? 'Date Lost' : 'Date Found', value: format(new Date(item.date), 'MMMM d, yyyy') },
                ...(item.location?.city ? [{ icon: <MapPin className="h-4 w-4 text-purple-400" />, label: 'City', value: item.location.city }] : []),
                ...(item.reward ? [{ icon: <Tag className="h-4 w-4 text-amber-400" />, label: 'Reward', value: item.reward }] : []),
              ].map((info, i) => (
                <div key={i} className="glass rounded-xl border border-white/10 p-3">
                  <div className="flex items-center gap-2 mb-1">{info.icon}<span className="text-xs text-slate-500 font-medium">{info.label}</span></div>
                  <p className="text-sm text-white font-medium">{info.value}</p>
                </div>
              ))}
            </div>

            {/* Contact */}
            {item.contactInfo && (
              <div className="glass rounded-xl border border-white/10 p-4 space-y-2">
                <h3 className="text-sm font-bold text-white mb-3">Contact Information</h3>
                {item.contactInfo.name && (
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <User className="h-4 w-4 text-brand-400" />{item.contactInfo.name}
                  </div>
                )}
                {item.contactInfo.email && (
                  <a href={`mailto:${item.contactInfo.email}`} className="flex items-center gap-2 text-sm text-brand-400 hover:text-brand-300 transition-colors">
                    <Mail className="h-4 w-4" />{item.contactInfo.email}
                  </a>
                )}
                {item.contactInfo.phone && (
                  <a href={`tel:${item.contactInfo.phone}`} className="flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors">
                    <Phone className="h-4 w-4 text-brand-400" />{item.contactInfo.phone}
                  </a>
                )}
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 flex-wrap">
              <button onClick={handleBookmark}
                className="flex items-center gap-2 glass border border-white/10 hover:border-white/20 text-slate-300 hover:text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-all">
                {bookmarked ? <BookmarkCheck className="h-4 w-4 text-amber-400" /> : <Bookmark className="h-4 w-4" />}
                {bookmarked ? 'Bookmarked' : 'Bookmark'}
              </button>
              <button onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success('Link copied!'); }}
                className="flex items-center gap-2 glass border border-white/10 hover:border-white/20 text-slate-300 hover:text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-all">
                <Share2 className="h-4 w-4" />Share
              </button>

              {(isOwner || isAdmin) && item.status === 'active' && (
                <button onClick={handleMarkResolved}
                  className="flex items-center gap-2 bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-600/30 px-4 py-2.5 rounded-xl text-sm font-medium transition-all">
                  <CheckCircle className="h-4 w-4" />Mark Resolved
                </button>
              )}
              {(isOwner || isAdmin) && (
                <>
                  <Link href={`/items/${id}/edit`}
                    className="flex items-center gap-2 glass border border-white/10 hover:border-white/20 text-slate-300 hover:text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-all">
                    <Edit className="h-4 w-4" />Edit
                  </Link>
                  <button onClick={handleDelete}
                    className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 px-4 py-2.5 rounded-xl text-sm font-medium transition-all">
                    <Trash2 className="h-4 w-4" />Delete
                  </button>
                </>
              )}
            </div>

            {/* Posted by */}
            {item.postedBy && (
              <div className="glass rounded-xl border border-white/10 p-4 flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white font-bold">
                  {item.postedBy.name?.charAt(0)?.toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{item.postedBy.name}</p>
                  <p className="text-xs text-slate-400">Posted {format(new Date(item.createdAt), 'MMM d, yyyy')}</p>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
