'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Plus, Search, Bookmark, CheckCircle, AlertCircle, TrendingUp, Package } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import ItemCard from '@/components/items/ItemCard';
import { itemsAPI } from '@/lib/api';
import { useAuthStore } from '@/store';

export default function DashboardPage() {
  const { user, isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [myItems, setMyItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, active: 0, resolved: 0, lost: 0, found: 0 });

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    Promise.all([
      itemsAPI.getMyItems({ limit: 6 }),
    ]).then(([itemsRes]) => {
      const items = itemsRes.data.data;
      setMyItems(items);
      setStats({
        total: itemsRes.data.pagination.total,
        active: items.filter((i: any) => i.status === 'active').length,
        resolved: items.filter((i: any) => i.status === 'resolved').length,
        lost: items.filter((i: any) => i.type === 'lost').length,
        found: items.filter((i: any) => i.type === 'found').length,
      });
    }).finally(() => setLoading(false));
  }, [isAuthenticated]);

  if (!isAuthenticated) return null;

  const statCards = [
    { label: 'Total Posts', value: stats.total, icon: <Package className="h-5 w-5" />, color: 'from-brand-500/20 to-purple-500/10 border-brand-500/20' },
    { label: 'Active', value: stats.active, icon: <AlertCircle className="h-5 w-5 text-amber-400" />, color: 'from-amber-500/20 to-orange-500/10 border-amber-500/20' },
    { label: 'Resolved', value: stats.resolved, icon: <CheckCircle className="h-5 w-5 text-emerald-400" />, color: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/20' },
    { label: 'Lost Reports', value: stats.lost, icon: <Search className="h-5 w-5 text-red-400" />, color: 'from-red-500/20 to-rose-500/10 border-red-500/20' },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a12]">
      <Navbar />
      <div className="pt-24 pb-16 px-4 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black text-white">
              Welcome, {user?.name?.split(' ')[0]} 👋
            </h1>
            <p className="text-slate-400 mt-1">Manage your lost & found posts</p>
          </div>
          <Link href="/items/new" className="btn-brand flex items-center gap-2">
            <Plus className="h-4 w-4" /> Post Item
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {statCards.map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
              className={`glass rounded-2xl border bg-gradient-to-br ${s.color} p-5`}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-slate-400 text-sm">{s.label}</span>
                {s.icon}
              </div>
              <div className="text-3xl font-black text-white">{loading ? '–' : s.value}</div>
            </motion.div>
          ))}
        </div>

        {/* My Items */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">My Recent Posts</h2>
          <Link href="/items?myItems=true" className="text-sm text-brand-400 hover:text-brand-300 transition-colors">View all →</Link>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-64 glass rounded-2xl animate-pulse border border-white/5" />
            ))}
          </div>
        ) : myItems.length === 0 ? (
          <div className="glass rounded-2xl border border-white/10 p-16 text-center">
            <div className="text-5xl mb-4">📭</div>
            <h3 className="text-lg font-bold text-white mb-2">No posts yet</h3>
            <p className="text-slate-400 mb-6">Start by reporting a lost or found item</p>
            <Link href="/items/new" className="btn-brand inline-flex items-center gap-2">
              <Plus className="h-4 w-4" /> Post Your First Item
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {myItems.map((item) => <ItemCard key={item._id} item={item} />)}
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { href: '/items/new?type=lost', label: 'Report Lost', emoji: '🔍', desc: 'Post a lost item' },
            { href: '/items/new?type=found', label: 'Post Found', emoji: '✅', desc: 'Share what you found' },
            { href: '/items', label: 'Browse All', emoji: '📦', desc: 'See all items' },
            { href: '/profile', label: 'My Profile', emoji: '👤', desc: 'Edit your profile' },
          ].map((action) => (
            <Link key={action.href} href={action.href}
              className="glass rounded-2xl border border-white/10 p-5 hover:border-white/20 hover:-translate-y-1 transition-all text-center group">
              <div className="text-3xl mb-2">{action.emoji}</div>
              <div className="text-sm font-bold text-white group-hover:text-brand-300 transition-colors">{action.label}</div>
              <div className="text-xs text-slate-500 mt-0.5">{action.desc}</div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
