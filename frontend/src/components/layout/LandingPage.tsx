'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin, TrendingUp, Users, CheckCircle, ArrowRight, Star, Zap } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { itemsAPI } from '@/lib/api';

interface Stats {
  totalItems?: number;
  totalResolved?: number;
  totalUsers?: number;
  lost?: { active: number };
  found?: { active: number };
}

const CATEGORIES = [
  { label: 'Electronics', emoji: '📱', color: 'from-blue-500 to-cyan-500' },
  { label: 'Jewelry', emoji: '💍', color: 'from-yellow-500 to-amber-500' },
  { label: 'Keys', emoji: '🔑', color: 'from-purple-500 to-violet-500' },
  { label: 'Bags', emoji: '👜', color: 'from-pink-500 to-rose-500' },
  { label: 'Pets', emoji: '🐾', color: 'from-emerald-500 to-teal-500' },
  { label: 'Documents', emoji: '📄', color: 'from-slate-500 to-gray-500' },
];

const ANIMATED_WORDS = ['Reunite', 'Recover', 'Return', 'Restore'];

export default function LandingPage() {
  const [search, setSearch] = useState('');
  const [stats, setStats] = useState<Stats>({});
  const [wordIndex, setWordIndex] = useState(0);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setWordIndex((i) => (i + 1) % ANIMATED_WORDS.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    itemsAPI.getStats()
      .then((res) => setStats(res.data.data))
      .catch(() => { });
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      router.push(`/items?search=${encodeURIComponent(search)}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a12]">
      {/* ─── Hero Section ─── */}
      <section className="hero-bg relative min-h-[100vh] flex items-center justify-center px-4">
        {/* Animated orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-1/4 right-1/4 w-80 h-80 rounded-full bg-brand-500/10 blur-3xl"
          />
          <motion.div
            animate={{ x: [0, -20, 0], y: [0, 30, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
            className="absolute bottom-1/4 left-1/4 w-60 h-60 rounded-full bg-purple-500/10 blur-3xl"
          />
          {/* Floating dots */}
          {mounted && Array.from({ length: 15 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 rounded-full bg-white/20"
              style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%` }}
              animate={{ opacity: [0.2, 1, 0.2], scale: [1, 1.5, 1] }}
              transition={{ duration: 2 + Math.random() * 3, repeat: Infinity, delay: Math.random() * 2 }}
            />
          ))}
        </div>

        <div className="relative z-10 text-center max-w-5xl mx-auto">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 glass rounded-full px-5 py-2 text-sm text-brand-300 border border-brand-500/30 mb-8"
          >
            <Zap className="h-3.5 w-3.5 fill-current" />
            <span>Community-Powered Lost & Found Platform</span>
            <Star className="h-3.5 w-3.5 fill-current" />
          </motion.div>

          {/* Headline */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
          >
            <h1 className="text-5xl sm:text-7xl font-black text-white leading-[1.05] tracking-tight mb-4">
              Help{' '}
              <AnimatePresence mode="wait">
                <motion.span
                  key={wordIndex}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4 }}
                  className="gradient-text inline-block"
                >
                  {ANIMATED_WORDS[wordIndex]}
                </motion.span>
              </AnimatePresence>
              <br />
              <span className="text-slate-200">What Matters Most</span>
            </h1>
            <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed mt-4">
              A beautifully designed platform where communities connect to report lost items,
              share found belongings, and restore what was lost — together.
            </p>
          </motion.div>

          {/* Search Bar */}
          <motion.form
            onSubmit={handleSearch}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="mt-10 flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto"
          >
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search for lost keys, phone, wallet..."
                className="input-field pl-11 h-14 text-base rounded-2xl"
              />
            </div>
            <button type="submit" className="btn-brand h-14 px-8 text-base rounded-2xl whitespace-nowrap">
              Search Items
            </button>
          </motion.form>

          {/* Category Quick Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="mt-8 flex flex-wrap justify-center gap-3"
          >
            {CATEGORIES.map((cat, i) => (
              <Link
                key={cat.label}
                href={`/items?category=${cat.label}`}
                className="flex items-center gap-2 glass rounded-full px-4 py-2 text-sm text-slate-300 border border-white/10 hover:border-white/30 hover:text-white transition-all hover:-translate-y-0.5"
              >
                <span>{cat.emoji}</span>
                {cat.label}
              </Link>
            ))}
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.45 }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link href="/items/new?type=lost" className="btn-brand flex items-center gap-2 text-base px-8 py-3.5 rounded-2xl">
              Report Lost Item
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/items/new?type=found" className="flex items-center gap-2 glass border border-white/20 text-white rounded-2xl px-8 py-3.5 font-semibold text-base hover:bg-white/10 transition-all">
              I Found Something
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="mt-16 grid grid-cols-3 gap-4 max-w-lg mx-auto"
          >
            {[
              { value: stats.totalItems || '500+', label: 'Items Listed', icon: <MapPin className="h-4 w-4" /> },
              { value: stats.totalResolved || '200+', label: 'Items Returned', icon: <CheckCircle className="h-4 w-4" /> },
              { value: stats.totalUsers || '1000+', label: 'Community Members', icon: <Users className="h-4 w-4" /> },
            ].map((stat, i) => (
              <div key={i} className="glass rounded-2xl p-4 border border-white/10">
                <div className="flex items-center justify-center gap-1.5 text-brand-400 mb-1.5">
                  {stat.icon}
                </div>
                <div className="text-2xl font-black text-white">{stat.value}</div>
                <div className="text-xs text-slate-400 mt-0.5">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-6 h-10 rounded-full border-2 border-white/20 flex items-start justify-center p-1.5"
          >
            <div className="w-1 h-2 rounded-full bg-white/40" />
          </motion.div>
        </motion.div>
      </section>

      {/* ─── Features Section ─── */}
      <section className="py-24 px-4 bg-[#0d0d1a]">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-black text-white mb-4">
              Everything You Need to <span className="gradient-text">Reconnect</span>
            </h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              A complete platform built with community in mind, packed with features to help reunite people with their belongings.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: '🔍',
                title: 'Smart Search',
                desc: 'Advanced filters by category, location, date, and keywords. Find items instantly with AI-powered suggestions.',
                gradient: 'from-blue-500/20 to-cyan-500/10',
                border: 'border-blue-500/20',
              },
              {
                icon: '📸',
                title: 'Photo Upload',
                desc: 'Upload up to 5 high-quality images per item. Cloudinary optimization ensures fast loading on all devices.',
                gradient: 'from-purple-500/20 to-pink-500/10',
                border: 'border-purple-500/20',
              },
              {
                icon: '🔔',
                title: 'Instant Alerts',
                desc: 'Get notified when similar items matching your lost report are posted by community members.',
                gradient: 'from-amber-500/20 to-orange-500/10',
                border: 'border-amber-500/20',
              },
              {
                icon: '🗺️',
                title: 'Location-Based',
                desc: 'Find items in your area with Google Maps integration and city-based filtering.',
                gradient: 'from-emerald-500/20 to-teal-500/10',
                border: 'border-emerald-500/20',
              },
              {
                icon: '🛡️',
                title: 'Secure Platform',
                desc: 'JWT authentication, bcrypt encryption, and role-based access control protect every account.',
                gradient: 'from-brand-500/20 to-indigo-500/10',
                border: 'border-brand-500/20',
              },
              {
                icon: '✨',
                title: 'Premium UI/UX',
                desc: 'Glassmorphism effects, smooth animations, dark/light mode, and fully responsive design.',
                gradient: 'from-pink-500/20 to-rose-500/10',
                border: 'border-pink-500/20',
              },
            ].map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${feature.gradient} border ${feature.border} p-6 group hover:-translate-y-1 transition-all duration-300`}
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-lg font-bold text-white mb-2">{feature.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA Section ─── */}
      <section className="py-24 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-600 to-purple-700 p-12 text-center"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-brand-500/20 to-transparent" />
            <div className="relative z-10">
              <h2 className="text-4xl font-black text-white mb-4">
                Lost something? Found something?
              </h2>
              <p className="text-brand-200 text-lg mb-8 max-w-xl mx-auto">
                Join thousands of community members helping each other. Post your item in under 2 minutes.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/auth/register" className="bg-white text-brand-700 font-bold px-8 py-4 rounded-2xl hover:bg-brand-50 transition-colors inline-flex items-center gap-2">
                  Join the Community
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/items" className="glass border border-white/30 text-white font-semibold px-8 py-4 rounded-2xl hover:bg-white/10 transition-all">
                  Browse All Items
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-10 px-4 bg-[#0a0a12]">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-purple-600">
              <MapPin className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-white">Lost & Found Portal</span>
          </div>
          <p className="text-slate-500 text-sm">
            Done By Hemapranay :) Indu Told me to do it 😊
          </p>
          <div className="flex gap-4">
            {['Privacy', 'Terms', 'Contact'].map((item) => (
              <Link key={item} href="#" className="text-sm text-slate-500 hover:text-slate-300 transition-colors">
                {item}
              </Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
