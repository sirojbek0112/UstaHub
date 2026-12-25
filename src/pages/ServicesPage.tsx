import { useMemo, useState } from 'react';
import { Search, ArrowRight } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { CATEGORIES } from '../data/demoData';
import { formatUzs, UZBEK_CITIES } from '../lib/i18n';
import { SmartImage } from '../components/ui/SmartImage';

export function ServicesPage() {
  const { services, specialists, openBookingModal, navigate } = useApp();
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [city, setCity] = useState('');
  const [sortBy, setSortBy] = useState<'popular' | 'price_asc' | 'price_desc'>('popular');

  const filtered = useMemo(() => {
    const queryLower = q.trim().toLowerCase();
    const list = services.filter((s) => {
      if (category && s.categorySlug !== category) return false;
      if (city && s.city !== city) return false;
      if (
        queryLower &&
        !s.title.toLowerCase().includes(queryLower) &&
        !s.description.toLowerCase().includes(queryLower) &&
        !s.specialistName.toLowerCase().includes(queryLower)
      ) {
        return false;
      }
      return true;
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      return (b.completedCount || 0) - (a.completedCount || 0);
    });
  }, [services, q, category, city, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
          Barcha xizmatlar
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-2">
          Narx, hudud va kategoriya bo‘yicha taqqoslang va to‘g‘ridan-to‘g‘ri buyurtma bering.
        </p>
      </div>

      {/* Filters bar */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 mb-8">
        <div className="sm:col-span-5 flex items-center gap-2 px-3 py-2 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950">
          <Search className="w-4 h-4 text-zinc-400" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Xizmat yoki mutaxassis nomi..."
            className="w-full bg-transparent text-sm focus:outline-none text-zinc-900 dark:text-zinc-100"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="sm:col-span-3 px-3 py-2 text-sm border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none cursor-pointer"
        >
          <option value="">Barcha kategoriyalar</option>
          {CATEGORIES.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.titleUz}
            </option>
          ))}
        </select>
        <select
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="sm:col-span-2 px-3 py-2 text-sm border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none cursor-pointer"
        >
          <option value="">Barcha shaharlar</option>
          {UZBEK_CITIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'popular' | 'price_asc' | 'price_desc')}
          className="sm:col-span-2 px-3 py-2 text-sm border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:outline-none cursor-pointer"
        >
          <option value="popular">Ommabop</option>
          <option value="price_asc">Arzonroq avval</option>
          <option value="price_desc">Qimmatroq avval</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 border border-zinc-200 dark:border-zinc-800 text-center">
          <p className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Mos xizmat topilmadi
          </p>
          <p className="text-sm text-zinc-500 mt-1">
            Filtrlarni tozalab ko‘ring yoki boshqa kalit so‘z kiriting.
          </p>
          <button
            onClick={() => {
              setQ('');
              setCategory('');
              setCity('');
            }}
            className="mt-4 px-4 py-2 text-xs font-semibold bg-[#A3E635] text-zinc-950 cursor-pointer"
          >
            Filtrlarni tozalash
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((srv) => {
            const cat = CATEGORIES.find((c) => c.slug === srv.categorySlug);
            const matchedSpecialist =
              specialists.find((sp) => sp.id === srv.specialistId) || {
                id: srv.specialistId,
                uid: srv.ownerUid,
                name: srv.specialistName,
                profession: cat?.titleUz || 'Mutaxassis',
                categorySlug: srv.categorySlug,
                groupId: cat?.groupId || 'other',
                city: srv.city,
                district: '',
                rating: srv.rating || 4.8,
                reviewCount: srv.completedCount || 1,
                experienceYears: 3,
                completedJobs: srv.completedCount || 1,
                startingPrice: srv.price,
                priceUnit: srv.priceType === 'hourly' ? ('so‘m/soat' as const) : ('so‘m' as const),
                verified: false,
                availableToday: true,
                isCompany: false,
                initials: srv.specialistName.slice(0, 2).toUpperCase(),
                avatarTone: 'from-zinc-700 to-zinc-900',
                bio: srv.description,
                skills: [],
                schedule: 'Kelishuv asosida',
                responseTime: '30 daqiqa',
                lat: 41.3,
                lng: 69.25,
                mapX: 65,
                mapY: 38,
                portfolio: [],
              };

            return (
              <article
                key={srv.id}
                className="flex flex-col border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 overflow-hidden"
              >
                <div className="aspect-[16/9] bg-zinc-800 overflow-hidden">
                  <SmartImage
                    src={srv.image || cat?.image}
                    alt={srv.title}
                    fallbackTitle={cat?.titleUz || srv.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-xs text-zinc-500">
                    {cat?.titleUz || srv.categorySlug} · {srv.city}
                    {!srv.isDemo && ' · Yangi'}
                  </p>
                  <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white mt-1.5 line-clamp-2">
                    {srv.title}
                  </h2>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 line-clamp-2 flex-1">
                    {srv.description}
                  </p>
                  <div className="mt-5 pt-4 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3">
                    <div>
                      <span className="font-mono text-sm font-semibold text-zinc-950 dark:text-white tabular-nums">
                        {formatUzs(srv.price)}
                      </span>
                      <span className="block text-[11px] text-zinc-500">
                        {srv.specialistName}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => navigate('/specialist', srv.specialistId)}
                        className="p-2 border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:border-zinc-900 dark:hover:border-zinc-400 cursor-pointer"
                        aria-label="Profil"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => openBookingModal(matchedSpecialist, srv)}
                        className="px-3.5 py-2 text-xs font-semibold bg-[#A3E635] text-zinc-950 hover:bg-[#BEF264] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Buyurtma
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
