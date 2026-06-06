'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { MapPin, Calendar, Bookmark, BookmarkCheck, Eye, Tag } from 'lucide-react';
import { format } from 'date-fns';
import { itemsAPI } from '@/lib/api';
import { useAuthStore } from '@/store';
import toast from 'react-hot-toast';

interface ItemCardProps {
  item: any;
  viewMode?: 'grid' | 'list';
}

export default function ItemCard({ item, viewMode = 'grid' }: ItemCardProps) {
  const { isAuthenticated, user } = useAuthStore();
  const [bookmarked, setBookmarked] = useState(
    item.bookmarkedBy?.includes(user?.id) || false
  );
  const [bookmarkLoading, setBookmarkLoading] = useState(false);

  const handleBookmark = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please login to bookmark items');
      return;
    }
    setBookmarkLoading(true);
    try {
      const res = await itemsAPI.toggleBookmark(item._id);
      setBookmarked(res.data.bookmarked);
      toast.success(res.data.bookmarked ? 'Item bookmarked!' : 'Bookmark removed');
    } catch (_) {}
    finally { setBookmarkLoading(false); }
  };

  const imageUrl = item.images?.[0]?.url || '/placeholder.jpg';
  const isLost = item.type === 'lost';

  if (viewMode === 'list') {
    return (
      <Link href={`/items/${item._id}`}>
        <motion.div
          whileHover={{ x: 4 }}
          className="glass rounded-2xl border border-white/10 p-4 hover:border-white/20 transition-all flex gap-4"
        >
          <div className="relative w-24 h-24 rounded-xl overflow-hidden flex-shrink-0 bg-slate-800">
            {item.images?.[0] && (
              <Image src={imageUrl} alt={item.title} fill className="object-cover" />
            )}
            {!item.images?.length && (
              <div className="flex items-center justify-center h-full text-3xl">
                {isLost ? '🔍' : '✅'}
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className={isLost ? 'badge-lost' : 'badge-found'}>{isLost ? '🔍 Lost' : '✅ Found'}</span>
                <h3 className="font-bold text-white mt-1 truncate">{item.title}</h3>
              </div>
              <button onClick={handleBookmark} disabled={bookmarkLoading} className="text-slate-400 hover:text-amber-400 transition-colors flex-shrink-0">
                {bookmarked ? <BookmarkCheck className="h-5 w-5 text-amber-400" /> : <Bookmark className="h-5 w-5" />}
              </button>
            </div>
            <p className="text-slate-400 text-sm mt-1 line-clamp-1">{item.description}</p>
            <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
              <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{item.location?.city || item.location?.address?.slice(0, 20)}</span>
              <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{format(new Date(item.date), 'MMM d, yyyy')}</span>
              <span className="flex items-center gap-1"><Tag className="h-3 w-3" />{item.category}</span>
            </div>
          </div>
        </motion.div>
      </Link>
    );
  }

  return (
    <Link href={`/items/${item._id}`}>
      <motion.div
        whileHover={{ y: -4, scale: 1.01 }}
        transition={{ duration: 0.2 }}
        className="relative group glass rounded-2xl border border-white/10 hover:border-white/20 overflow-hidden card-hover h-full flex flex-col"
      >
        {/* Image */}
        <div className="relative h-44 bg-gradient-to-br from-slate-800 to-slate-900 overflow-hidden">
          {item.images?.length > 0 ? (
            <Image
              src={imageUrl}
              alt={item.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-5xl opacity-40">
              {isLost ? '🔍' : '✅'}
            </div>
          )}
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

          {/* Type badge */}
          <div className="absolute top-3 left-3">
            <span className={isLost ? 'badge-lost' : 'badge-found'}>
              {isLost ? '🔍 Lost' : '✅ Found'}
            </span>
          </div>

          {/* Resolved overlay */}
          {item.status === 'resolved' && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
              <span className="badge-resolved text-sm">✓ Resolved</span>
            </div>
          )}

          {/* Bookmark button */}
          <button
            onClick={handleBookmark}
            disabled={bookmarkLoading}
            className="absolute top-3 right-3 p-2 rounded-lg glass border border-white/20 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/20"
          >
            {bookmarked ? <BookmarkCheck className="h-4 w-4 text-amber-400" /> : <Bookmark className="h-4 w-4" />}
          </button>
        </div>

        {/* Content */}
        <div className="p-4 flex-1 flex flex-col">
          <div className="mb-1">
            <span className="text-xs font-medium text-brand-400 uppercase tracking-wide">{item.category}</span>
          </div>
          <h3 className="font-bold text-white text-base line-clamp-1 mb-1.5 group-hover:text-brand-300 transition-colors">
            {item.title}
          </h3>
          <p className="text-slate-400 text-xs line-clamp-2 mb-3 flex-1">{item.description}</p>

          {/* Meta */}
          <div className="space-y-1.5 pt-3 border-t border-white/5">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <MapPin className="h-3 w-3 text-brand-400 flex-shrink-0" />
              <span className="truncate">{item.location?.city || item.location?.address?.slice(0, 25) || 'Location unknown'}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Calendar className="h-3 w-3 text-slate-500" />
                <span>{format(new Date(item.date), 'MMM d, yyyy')}</span>
              </div>
              {item.views > 0 && (
                <div className="flex items-center gap-1 text-xs text-slate-600">
                  <Eye className="h-3 w-3" />
                  {item.views}
                </div>
              )}
            </div>
          </div>

          {/* Posted by */}
          {item.postedBy && (
            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-white/5">
              <div className="h-6 w-6 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
                {item.postedBy.name?.charAt(0)?.toUpperCase()}
              </div>
              <span className="text-xs text-slate-500 truncate">{item.postedBy.name}</span>
            </div>
          )}
        </div>
      </motion.div>
    </Link>
  );
}
