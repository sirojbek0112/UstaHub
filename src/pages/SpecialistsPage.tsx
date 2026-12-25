import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { CATEGORIES } from '../data/demoData';
import { UZBEK_CITIES } from '../lib/i18n';
import { SpecialistCard } from '../components/specialists/SpecialistCard';

export function SpecialistsPage() {
  const { specialists, searchQuery, setSearchQuery, searchCity, setSearchCity } = useApp();

  const [category, setCategory] = useState('');
  const [minRating, setMinRating] = useState(0);
  const [minExp, setMinExp] = useState(0);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [availableOnly, setAvailableOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return specialists.filter((sp) => {
      if (category && sp.categorySlug !== category) return false;
      if (searchCity && sp.city !== searchCity) return false;
      if (minRating && sp.rating < minRating) return false;
      if (minExp && sp.experienceYears < minExp) return false;
      if (verifiedOnly && !sp.verified) return false;
      if (availableOnly && !sp.availableToday) return false;
      if (
        q &&
        !sp.name.toLowerCase().includes(q) &&
        !sp.profession.toLowerCase().includes(q) &&
        !sp.bio.toLowerCase().includes(q) &&
        !sp.skills.some((s) => s.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });
  }, [specialists, searchQuery, searchCity, category, minRating, minExp, verifiedOnly, availableOnly]);

  const resetFilters = () => {
    setSearchQuery('');
    setSearchCity('');
    setCategory('');
    setMinRating(0);
    setMinExp(0);
    setVerifiedOnly(false);
    setAvailableOnly(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Mutaxassislar katalogi
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1 tabular-nums">
            {filtered.length} nafar mutaxassis topildi
          </p>
        </div>
        <button
          onClick={resetFilters}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Filtrlarni tiklash
        </button>
      </div>

      {/* Filter Panel */}
      <div className="p-4 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 mb-8 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2 flex items-center gap-2 px-3 py-2 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950">
            <Search className="w-4 h-4 text-zinc-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ism, kasb yoki ko‘nikma..."
              className="w-full bg-transparent text-sm focus:outline-none text-zinc-900 dark:text-zinc-100"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 text-sm border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 cursor-pointer"
          >
            <option value="">Kategoriya: Barchasi</option>
            {CATEGORIES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.titleUz}
              </option>
            ))}
          </select>
          <select
            value={searchCity}
            onChange={(e) => setSearchCity(e.target.value)}
            className="px-3 py-2 text-sm border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 cursor-pointer"
          >
            <option value="">Shahar: Barchasi</option>
            {UZBEK_CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={minRating}
            onChange={(e) => setMinRating(Number(e.target.value))}
            className="px-3 py-2 text-sm border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 cursor-pointer"
          >
            <option value={0}>Reyting: Barchasi</option>
            <option value={4.7}>4.7+ yulduz</option>
            <option value={4.9}>4.9+ yulduz</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 border-t border-zinc-100 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-300">
          <span className="inline-flex items-center gap-1.5 text-zinc-500">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Qo‘shimcha:
          </span>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="accent-lime-500"
            />
            Faqat tasdiqlanganlar
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(e) => setAvailableOnly(e.target.checked)}
              className="accent-lime-500"
            />
            Bugun bo‘sh mutaxassislar
          </label>
          <label className="inline-flex items-center gap-2">
            <span>Tajriba (kamida):</span>
            <select
              value={minExp}
              onChange={(e) => setMinExp(Number(e.target.value))}
              className="bg-transparent border-b border-zinc-300 dark:border-zinc-700 py-0.5 text-xs focus:outline-none cursor-pointer"
            >
              <option value={0} className="bg-white dark:bg-zinc-900">Barchasi</option>
              <option value={5} className="bg-white dark:bg-zinc-900">5+ yil</option>
              <option value={8} className="bg-white dark:bg-zinc-900">8+ yil</option>
            </select>
          </label>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-14 border border-zinc-200 dark:border-zinc-800 text-center">
          <p className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Qidiruv bo‘yicha mutaxassis topilmadi
          </p>
          <p className="text-sm text-zinc-500 mt-1">
            Boshqa shahar yoki kategoriya tanlab ko‘ring.
          </p>
          <button
            onClick={resetFilters}
            className="mt-4 px-5 py-2.5 text-xs font-semibold bg-[#A3E635] text-zinc-950 cursor-pointer"
          >
            Barchasini ko‘rsatish
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((sp) => (
            <SpecialistCard key={sp.id} specialist={sp} />
          ))}
        </div>
      )}
    </div>
  );
}
