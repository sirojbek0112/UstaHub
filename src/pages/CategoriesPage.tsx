import { useState, useMemo } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { CATEGORIES, CATEGORY_GROUPS } from '../data/demoData';
import { UZBEK_CITIES } from '../lib/i18n';
import { SpecialistCard } from '../components/specialists/SpecialistCard';
import { SmartImage } from '../components/ui/SmartImage';

export function CategoriesPage() {
  const { route, navigate, specialists } = useApp();
  const activeSlug = route.param;

  const [cityFilter, setCityFilter] = useState('');
  const [minRating, setMinRating] = useState(0);
  const [maxPrice, setMaxPrice] = useState(0);

  const selectedCategory = useMemo(
    () => CATEGORIES.find((c) => c.slug === activeSlug) || null,
    [activeSlug]
  );

  const categorySpecialists = useMemo(() => {
    if (!selectedCategory) return [];
    return specialists.filter((sp) => {
      if (sp.categorySlug !== selectedCategory.slug) return false;
      if (cityFilter && sp.city !== cityFilter) return false;
      if (minRating && sp.rating < minRating) return false;
      if (maxPrice && sp.startingPrice > maxPrice) return false;
      return true;
    });
  }, [selectedCategory, specialists, cityFilter, minRating, maxPrice]);

  if (selectedCategory) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <button
          onClick={() => navigate('/categories')}
          className="inline-flex items-center gap-1.5 text-sm text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Barcha kategoriyalar
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-12 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 overflow-hidden">
          <div className="lg:col-span-5 min-h-[220px] bg-zinc-900">
            <SmartImage
              src={selectedCategory.image}
              alt={selectedCategory.titleUz}
              fallbackTitle={selectedCategory.titleUz}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-7 p-8 flex flex-col justify-center">
            <p className="text-xs font-medium text-lime-700 dark:text-[#A3E635]">
              {selectedCategory.specialistsCount} mutaxassis · {selectedCategory.servicesCount} xizmat
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-zinc-950 dark:text-white mt-2">
              {selectedCategory.titleUz}
            </h1>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-3 leading-relaxed">
              {selectedCategory.descriptionUz}
            </p>
            <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs text-zinc-600 dark:text-zinc-300">
              {selectedCategory.subServices.map((sub) => (
                <span key={sub}>· {sub}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-8">
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="px-3.5 py-2 text-sm border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 cursor-pointer"
          >
            <option value="">Barcha hududlar</option>
            {UZBEK_CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={minRating}
            onChange={(e) => setMinRating(Number(e.target.value))}
            className="px-3.5 py-2 text-sm border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 cursor-pointer"
          >
            <option value={0}>Har qanday reyting</option>
            <option value={4.5}>4.5+ yulduz</option>
            <option value={4.9}>4.9+ yulduz</option>
          </select>
          <select
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="px-3.5 py-2 text-sm border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 cursor-pointer"
          >
            <option value={0}>Har qanday narx</option>
            <option value={250000}>250 000 so‘mgacha</option>
            <option value={500000}>500 000 so‘mgacha</option>
            <option value={1000000}>1 000 000 so‘mgacha</option>
          </select>
        </div>

        {categorySpecialists.length === 0 ? (
          <div className="p-12 border border-zinc-200 dark:border-zinc-800 text-center">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Ushbu filtrlar bo‘yicha mutaxassis topilmadi.
            </p>
            <button
              onClick={() => navigate('/specialists')}
              className="mt-4 px-4 py-2 text-xs font-semibold bg-[#A3E635] text-zinc-950 cursor-pointer"
            >
              Barcha mutaxassislarni ko‘rish
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categorySpecialists.map((sp) => (
              <SpecialistCard key={sp.id} specialist={sp} />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-12">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
          Xizmat kategoriyalari
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-2 max-w-2xl">
          Uy xizmatlari, tozalash, IT, dizayn, ta’lim, media va kundalik ehtiyojlar uchun to‘liq katalog.
        </p>
      </div>

      <div className="space-y-12">
        {CATEGORY_GROUPS.map((group) => {
          const items = CATEGORIES.filter((c) => c.groupId === group.id);
          return (
            <section key={group.id}>
              <div className="border-b border-zinc-200 dark:border-zinc-800 pb-3 mb-6">
                <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-white">
                  {group.titleUz}
                </h2>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                  {group.descriptionUz}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {items.map((cat) => (
                  <button
                    key={cat.slug}
                    onClick={() => navigate('/categories', cat.slug)}
                    className="group p-6 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 hover:border-lime-500/70 transition-colors text-left cursor-pointer flex flex-col"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
                        {cat.titleUz}
                      </h3>
                      <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-lime-600 dark:group-hover:text-[#A3E635] shrink-0 transition-transform group-hover:translate-x-1" />
                    </div>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 flex-1">
                      {cat.descriptionUz}
                    </p>
                    <p className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800/80 text-xs text-zinc-500 tabular-nums">
                      {cat.specialistsCount} mutaxassis · {cat.servicesCount} xizmat
                    </p>
                  </button>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
