'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, X, RefreshCw, MapPin, Calendar, Tag, Grid3X3, List } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import ItemCard from '@/components/items/ItemCard';
import ItemCardSkeleton from '@/components/items/ItemCardSkeleton';
import { itemsAPI } from '@/lib/api';
import { useItemsStore } from '@/store';

const CATEGORIES = [
  'Electronics', 'Jewelry', 'Clothing', 'Bags & Wallets',
  'Keys', 'Documents', 'Pets', 'Toys', 'Sports Equipment',
  'Books', 'Glasses', 'Vehicles', 'Other'
];

function ItemsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { filters, setFilter, resetFilters } = useItemsStore();

  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1, hasMore: false });
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [localSearch, setLocalSearch] = useState('');

  // Sync URL params to filters
  useEffect(() => {
    const type = searchParams.get('type') || '';
    const category = searchParams.get('category') || '';
    const search = searchParams.get('search') || '';
    if (type) setFilter('type', type);
    if (category) setFilter('category', category);
    if (search) { setFilter('search', search); setLocalSearch(search); }
  }, []);

  const fetchItems = useCallback(async (pageNum = 1, append = false) => {
    setLoading(!append);
    try {
      const params: Record<string, any> = { page: pageNum, limit: 12 };
      if (filters.type) params.type = filters.type;
      if (filters.category) params.category = filters.category;
      if (filters.search) params.search = filters.search;
      if (filters.city) params.city = filters.city;
      if (filters.status) params.status = filters.status;

      const res = await itemsAPI.getAll(params);
      const { data, pagination: pag } = res.data;

      setItems(append ? (prev) => [...prev, ...data] : data);
      setPagination(pag);
    } catch (_) {}
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => {
    setPage(1);
    fetchItems(1, false);
  }, [filters]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilter('search', localSearch);
    }, 400);
    return () => clearTimeout(timer);
  }, [localSearch]);

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchItems(nextPage, true);
  };

  const activeFilterCount = [filters.type, filters.category, filters.city].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-[#0a0a12]">
      <Navbar />
      <div className="pt-24 px-4 pb-16 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-black text-white mb-2"
          >
            {filters.type === 'lost' ? '🔍 Lost Items' : filters.type === 'found' ? '✅ Found Items' : '📦 All Items'}
            <span className="ml-3 text-lg font-normal text-slate-400">({pagination.total})</span>
          </motion.h1>
          <p className="text-slate-400">Browse items from your community</p>
        </div>

        {/* Search & Filters Bar */}
        <div className="flex flex-col lg:flex-row gap-3 mb-6">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search by title, description, location..."
              className="input-field pl-10 h-12"
            />
            {localSearch && (
              <button onClick={() => { setLocalSearch(''); setFilter('search', ''); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Type Tabs */}
          <div className="flex gap-1 glass rounded-xl p-1 border border-white/10">
            {[['', 'All'], ['lost', '🔍 Lost'], ['found', '✅ Found']].map(([val, label]) => (
              <button
                key={val}
                onClick={() => setFilter('type', val)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  filters.type === val
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Filter Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-all ${
              showFilters || activeFilterCount > 0
                ? 'bg-brand-600 border-brand-500 text-white'
                : 'glass border-white/10 text-slate-300 hover:text-white'
            }`}
          >
            <Filter className="h-4 w-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="bg-white/20 text-white text-xs px-1.5 py-0.5 rounded-full">{activeFilterCount}</span>
            )}
          </button>

          {/* View Toggle */}
          <div className="flex gap-1 glass rounded-xl p-1 border border-white/10">
            <button onClick={() => setViewMode('grid')} className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white/10 text-white' : 'text-slate-400'}`}>
              <Grid3X3 className="h-4 w-4" />
            </button>
            <button onClick={() => setViewMode('list')} className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white/10 text-white' : 'text-slate-400'}`}>
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Expanded Filters */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 glass rounded-2xl border border-white/10 p-5"
            >
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">Category</label>
                  <select
                    value={filters.category}
                    onChange={(e) => setFilter('category', e.target.value)}
                    className="input-field py-2 text-sm"
                  >
                    <option value="">All Categories</option>
                    {CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">City</label>
                  <input
                    type="text"
                    value={filters.city}
                    onChange={(e) => setFilter('city', e.target.value)}
                    placeholder="Enter city..."
                    className="input-field py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">Status</label>
                  <select
                    value={filters.status}
                    onChange={(e) => setFilter('status', e.target.value)}
                    className="input-field py-2 text-sm"
                  >
                    <option value="active">Active</option>
                    <option value="resolved">Resolved</option>
                    <option value="">All</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    onClick={resetFilters}
                    className="flex items-center gap-2 w-full justify-center px-4 py-2 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:border-white/20 text-sm transition-all"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Reset Filters
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Items Grid */}
        {loading ? (
          <div className={`grid gap-5 ${viewMode === 'grid' ? 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1'}`}>
            {Array.from({ length: 8 }).map((_, i) => <ItemCardSkeleton key={i} />)}
          </div>
        ) : items.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-24"
          >
            <div className="text-6xl mb-4">🔎</div>
            <h3 className="text-xl font-bold text-white mb-2">No items found</h3>
            <p className="text-slate-400 mb-6">Try adjusting your filters or search terms</p>
            <button onClick={resetFilters} className="btn-brand">Clear All Filters</button>
          </motion.div>
        ) : (
          <>
            <motion.div
              layout
              className={`grid gap-5 ${viewMode === 'grid' ? 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1 max-w-3xl'}`}
            >
              <AnimatePresence>
                {items.map((item, i) => (
                  <motion.div
                    key={item._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3, delay: i < 8 ? i * 0.05 : 0 }}
                  >
                    <ItemCard item={item} viewMode={viewMode} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>

            {/* Load More */}
            {pagination.hasMore && (
              <div className="flex justify-center mt-10">
                <button
                  onClick={loadMore}
                  className="flex items-center gap-2 glass border border-white/10 text-slate-300 hover:text-white hover:border-white/20 px-8 py-3 rounded-xl font-medium transition-all"
                >
                  <RefreshCw className="h-4 w-4" />
                  Load More ({pagination.total - items.length} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function ItemsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0a0a12]"><Navbar /><div className="pt-24 flex justify-center"><div className="text-white">Loading...</div></div></div>}>
      <ItemsContent />
    </Suspense>
  );
}
