import { motion } from 'framer-motion';
import { BadgeCheck, Heart, MapPin, Star, ArrowUpRight } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { formatUzs } from '../../lib/i18n';
import type { Specialist } from '../../types';
import { SmartImage } from '../ui/SmartImage';

interface SpecialistCardProps {
  specialist: Specialist;
}

export function SpecialistCard({ specialist }: SpecialistCardProps) {
  const { navigate, isFavorite, toggleFavorite, t } = useApp();
  const fav = isFavorite(specialist.id);

  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="group flex flex-col border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 transition-colors hover:border-zinc-400 dark:hover:border-zinc-700"
    >
      {/* Top portrait / visual band */}
      <div className="p-5 flex items-start justify-between gap-4">
        <button
          onClick={() => navigate('/specialist', specialist.id)}
          className="flex items-center gap-3.5 text-left min-w-0 cursor-pointer"
        >
          <div className="w-14 h-14 shrink-0 overflow-hidden bg-zinc-800">
            <SmartImage
              src={specialist.avatar}
              alt={specialist.name}
              fallbackInitials={specialist.initials}
              fallbackTone={specialist.avatarTone}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                {specialist.name}
              </h3>
              {specialist.verified && (
                <BadgeCheck
                  className="w-4 h-4 text-lime-600 dark:text-[#A3E635] shrink-0"
                  aria-label={t.common.verified}
                />
              )}
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-1 mt-0.5">
              {specialist.profession}
            </p>
          </div>
        </button>

        <button
          onClick={() => toggleFavorite(specialist)}
          className={`p-2 transition-colors shrink-0 cursor-pointer ${
            fav
              ? 'text-rose-500'
              : 'text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
          }`}
          aria-label="Sevimlilarga qo‘shish"
        >
          <Heart className="w-4 h-4" fill={fav ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* Unboxed metadata row */}
      <div className="px-5 pb-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400">
        <span className="inline-flex items-center gap-1 font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
          <Star className="w-3.5 h-3.5 text-amber-500" fill="currentColor" />
          {specialist.rating.toFixed(1)}
        </span>
        <span className="tabular-nums">({specialist.reviewCount})</span>
        <span aria-hidden="true">·</span>
        <span className="inline-flex items-center gap-1">
          <MapPin className="w-3 h-3" />
          {specialist.city}
        </span>
        <span aria-hidden="true">·</span>
        <span className="tabular-nums">
          {specialist.experienceYears} {t.common.years}
        </span>
      </div>

      {/* Quiet bio */}
      <p className="px-5 pb-5 text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed flex-1">
        {specialist.bio}
      </p>

      {/* Footer price + action */}
      <div className="px-5 py-4 border-t border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between gap-3 mt-auto">
        <div className="min-w-0">
          <span className="block text-[11px] text-zinc-500">{t.common.startingFrom}</span>
          <span className="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
            {formatUzs(specialist.startingPrice)}
          </span>
        </div>

        <button
          onClick={() => navigate('/specialist', specialist.id)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100 border border-zinc-300 dark:border-zinc-700 hover:bg-[#A3E635] hover:border-[#A3E635] hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {t.common.viewProfile}
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.article>
  );
}
