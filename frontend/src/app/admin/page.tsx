'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Users, Package, CheckCircle, TrendingUp, Shield, Trash2, UserX, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import Navbar from '@/components/layout/Navbar';
import { adminAPI } from '@/lib/api';
import { useAuthStore } from '@/store';
import toast from 'react-hot-toast';

export default function AdminPage() {
  const { user, isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [items, setItems] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'items'>('overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    if (user?.role !== 'admin') { router.push('/dashboard'); return; }
    loadData();
  }, [isAuthenticated, user]);

  const loadData = async () => {
    try {
      const [dashRes, usersRes, itemsRes] = await Promise.all([
        adminAPI.getDashboard(),
        adminAPI.getUsers(),
        adminAPI.getItems(),
      ]);
      setData(dashRes.data.data);
      setUsers(usersRes.data.data);
      setItems(itemsRes.data.data);
    } catch (_) {}
    finally { setLoading(false); }
  };

  const toggleUser = async (id: string) => {
    try {
      await adminAPI.toggleUser(id);
      setUsers(prev => prev.map(u => u._id === id ? { ...u, isActive: !u.isActive } : u));
      toast.success('User status updated');
    } catch (_) {}
  };

  const removeItem = async (id: string) => {
    try {
      await adminAPI.removeItem(id);
      setItems(prev => prev.map(i => i._id === id ? { ...i, status: 'removed' } : i));
      toast.success('Item removed');
    } catch (_) {}
  };

  if (!isAuthenticated || user?.role !== 'admin') return null;

  const overviewStats = data ? [
    { label: 'Total Users', value: data.overview.totalUsers, icon: <Users className="h-5 w-5" />, color: 'from-blue-500/20 border-blue-500/20', sub: `+${data.overview.newUsers} this week` },
    { label: 'Total Items', value: data.overview.totalItems, icon: <Package className="h-5 w-5" />, color: 'from-purple-500/20 border-purple-500/20', sub: `${data.overview.activeItems} active` },
    { label: 'Resolved', value: data.overview.resolvedItems, icon: <CheckCircle className="h-5 w-5 text-emerald-400" />, color: 'from-emerald-500/20 border-emerald-500/20', sub: `${data.resolutionRate}% rate` },
    { label: 'Lost Reports', value: data.overview.lostItems, icon: <AlertTriangle className="h-5 w-5 text-amber-400" />, color: 'from-amber-500/20 border-amber-500/20', sub: `${data.overview.foundItems} found items` },
  ] : [];

  return (
    <div className="min-h-screen bg-[#0a0a12]">
      <Navbar />
      <div className="pt-24 pb-16 px-4 max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-red-500 to-orange-600 flex items-center justify-center">
            <Shield className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-white">Admin Panel</h1>
            <p className="text-slate-400 text-sm">Platform management & analytics</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 glass rounded-xl p-1 border border-white/10 w-fit mb-8">
          {(['overview', 'users', 'items'] as const).map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-lg text-sm font-medium capitalize transition-all ${activeTab === tab ? 'bg-brand-600 text-white' : 'text-slate-400 hover:text-white'}`}>
              {tab}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-28 glass rounded-2xl animate-pulse border border-white/5" />)}
          </div>
        ) : activeTab === 'overview' ? (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {overviewStats.map((s, i) => (
                <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                  className={`glass rounded-2xl border bg-gradient-to-br ${s.color} to-transparent p-5`}>
                  <div className="flex items-center justify-between mb-2">{s.icon}<span className="text-xs text-slate-500">{s.sub}</span></div>
                  <div className="text-3xl font-black text-white mb-1">{s.value}</div>
                  <div className="text-sm text-slate-400">{s.label}</div>
                </motion.div>
              ))}
            </div>
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Recent Items */}
              <div className="glass rounded-2xl border border-white/10 p-5">
                <h3 className="font-bold text-white mb-4">Recent Items</h3>
                <div className="space-y-3">
                  {data?.recentItems?.slice(0, 5).map((item: any) => (
                    <div key={item._id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors">
                      <span className={item.type === 'lost' ? 'badge-lost' : 'badge-found'}>{item.type}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">{item.title}</p>
                        <p className="text-xs text-slate-500">{item.postedBy?.name}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {/* Top Categories */}
              <div className="glass rounded-2xl border border-white/10 p-5">
                <h3 className="font-bold text-white mb-4">Top Categories</h3>
                <div className="space-y-3">
                  {data?.topCategories?.map((cat: any) => {
                    const pct = Math.round((cat.count / data.overview.totalItems) * 100);
                    return (
                      <div key={cat._id}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-slate-300">{cat._id}</span>
                          <span className="text-slate-500">{cat.count}</span>
                        </div>
                        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-brand-500 to-purple-600 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </>
        ) : activeTab === 'users' ? (
          <div className="glass rounded-2xl border border-white/10 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase">User</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase hidden md:table-cell">Role</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase hidden lg:table-cell">Items</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase hidden lg:table-cell">Joined</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-white/3 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
                          {u.name?.charAt(0)?.toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{u.name}</p>
                          <p className="text-xs text-slate-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 hidden md:table-cell">
                      <span className={`text-xs px-2 py-1 rounded-full ${u.role === 'admin' ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'}`}>{u.role}</span>
                    </td>
                    <td className="px-5 py-3 text-sm text-slate-400 hidden lg:table-cell">{u.itemCount || 0}</td>
                    <td className="px-5 py-3 text-xs text-slate-500 hidden lg:table-cell">{format(new Date(u.createdAt), 'MMM d, yyyy')}</td>
                    <td className="px-5 py-3">
                      {u.role !== 'admin' && (
                        <button onClick={() => toggleUser(u._id)}
                          className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-all ${u.isActive ? 'text-red-400 hover:bg-red-500/10' : 'text-emerald-400 hover:bg-emerald-500/10'}`}>
                          <UserX className="h-3.5 w-3.5" />{u.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="glass rounded-2xl border border-white/10 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase">Item</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase hidden md:table-cell">Type</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase hidden lg:table-cell">Posted By</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase hidden lg:table-cell">Status</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {items.map((item) => (
                  <tr key={item._id} className="hover:bg-white/3 transition-colors">
                    <td className="px-5 py-3">
                      <p className="text-sm font-medium text-white truncate max-w-[200px]">{item.title}</p>
                      <p className="text-xs text-slate-500">{item.category}</p>
                    </td>
                    <td className="px-5 py-3 hidden md:table-cell">
                      <span className={item.type === 'lost' ? 'badge-lost' : 'badge-found'}>{item.type}</span>
                    </td>
                    <td className="px-5 py-3 text-sm text-slate-400 hidden lg:table-cell">{item.postedBy?.name}</td>
                    <td className="px-5 py-3 hidden lg:table-cell">
                      <span className={`text-xs px-2 py-1 rounded-full ${item.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' : item.status === 'resolved' ? 'bg-blue-500/20 text-blue-400' : 'bg-red-500/20 text-red-400'}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      {item.status !== 'removed' && (
                        <button onClick={() => removeItem(item._id)}
                          className="flex items-center gap-1.5 text-xs text-red-400 hover:bg-red-500/10 px-3 py-1.5 rounded-lg transition-all">
                          <Trash2 className="h-3.5 w-3.5" />Remove
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
