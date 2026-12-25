import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Navigation, Star, ArrowUpRight } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { CATEGORIES } from '../data/demoData';
import { formatUzs, UZBEK_CITIES } from '../lib/i18n';

export function MapPage() {
  const { specialists, navigate, openBookingModal, showToast } = useApp();
  const [city, setCity] = useState('');
  const [category, setCategory] = useState('');
  const [selectedId, setSelectedId] = useState<string>(specialists[0].id);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);

  const visible = useMemo(() => {
    return specialists.filter((sp) => {
      if (city && sp.city !== city) return false;
      if (category && sp.categorySlug !== category) return false;
      return true;
    });
  }, [specialists, city, category]);

  const activeSpecialist =
    visible.find((s) => s.id === selectedId) || visible[0] || null;

  const requestLocation = () => {
    if (!navigator.geolocation) {
      showToast('Brauzeringiz geolokatsiyani qo‘llab-quvvatlamaydi.', 'error');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({
          lat: Number(pos.coords.latitude.toFixed(4)),
          lng: Number(pos.coords.longitude.toFixed(4)),
        });
        showToast('Joylashuvingiz aniqlandi.', 'success');
      },
      () => {
        showToast('Joylashuvga ruxsat berilmadi.', 'info');
      }
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Hudud bo‘yicha xarita
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            O‘zbekiston shaharlari bo‘yicha mutaxassislarni xaritadan tanlang.
          </p>
        </div>
        <button
          onClick={requestLocation}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold border border-zinc-300 dark:border-zinc-700 hover:border-lime-500 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Navigation className="w-3.5 h-3.5" />
          {userCoords ? `${userCoords.lat}, ${userCoords.lng}` : 'Joylashuvimni aniqlash'}
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <select
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="px-3.5 py-2 text-sm border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 cursor-pointer"
        >
          <option value="">Barcha shaharlar</option>
          {UZBEK_CITIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3.5 py-2 text-sm border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 cursor-pointer"
        >
          <option value="">Barcha kategoriyalar</option>
          {CATEGORIES.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.titleUz}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Interactive Vector Map of Uzbekistan */}
        <div className="lg:col-span-8 relative min-h-[420px] border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-[#0D1014] overflow-hidden p-4">
          <svg
            viewBox="0 0 100 75"
            className="w-full h-full opacity-90"
            role="img"
            aria-label="O‘zbekiston mutaxassislar xaritasi"
          >
            <defs>
              <pattern id="grid" width="8" height="8" patternUnits="userSpaceOnUse">
                <path
                  d="M 8 0 L 0 0 0 8"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.06"
                  strokeWidth="0.25"
                />
              </pattern>
            </defs>
            <rect width="100" height="75" fill="url(#grid)" />
            {/* Stylized Uzbekistan outline */}
            <path
              d="M 7 25 L 18 22 L 24 31 L 34 33 L 45 27 L 55 30 L 62 24 L 69 27 L 75 34 L 84 31 L 94 38 L 91 48 L 80 51 L 73 43 L 64 46 L 56 59 L 47 68 L 36 62 L 27 52 L 16 47 L 8 38 Z"
              className="fill-zinc-200/80 dark:fill-zinc-800/70 stroke-zinc-400 dark:stroke-zinc-600"
              strokeWidth="0.5"
            />
            {/* Key city labels */}
            {[
              { name: 'Nukus', x: 14, y: 31 },
              { name: 'Xiva', x: 20, y: 46 },
              { name: 'Buxoro', x: 34, y: 60 },
              { name: 'Samarqand', x: 48, y: 63 },
              { name: 'Toshkent', x: 65, y: 30 },
              { name: 'Namangan', x: 82, y: 33 },
              { name: 'Andijon', x: 90, y: 40 },
              { name: 'Farg‘ona', x: 84, y: 51 },
            ].map((lbl) => (
              <text
                key={lbl.name}
                x={lbl.x}
                y={lbl.y}
                textAnchor="middle"
                className="fill-zinc-600 dark:fill-zinc-400 text-[2.4px] font-medium select-none"
              >
                {lbl.name}
              </text>
            ))}
          </svg>

          {/* Animated Markers */}
          {visible.map((sp) => {
            const isSelected = activeSpecialist?.id === sp.id;
            return (
              <motion.button
                key={sp.id}
                whileHover={{ scale: 1.15 }}
                onClick={() => setSelectedId(sp.id)}
                style={{ left: `${sp.mapX}%`, top: `${sp.mapY}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center transition-colors cursor-pointer ${
                  isSelected
                    ? 'w-9 h-9 bg-[#A3E635] text-zinc-950 shadow-lg ring-4 ring-[#A3E635]/30 z-20'
                    : 'w-7 h-7 bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 shadow-md z-10'
                }`}
                title={`${sp.name} — ${sp.city}`}
              >
                <MapPin className="w-4 h-4" />
              </motion.button>
            );
          })}
        </div>

        {/* Selected Specialist Details */}
        <aside className="lg:col-span-4 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 flex flex-col justify-between gap-6">
          {activeSpecialist ? (
            <div className="space-y-4">
              <div>
                <p className="text-xs text-lime-700 dark:text-[#A3E635]">
                  {activeSpecialist.city} · {activeSpecialist.district}
                </p>
                <h2 className="font-display text-2xl font-bold text-zinc-950 dark:text-white mt-1">
                  {activeSpecialist.name}
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  {activeSpecialist.profession}
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs text-zinc-600 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1 font-semibold text-zinc-950 dark:text-white tabular-nums">
                  <Star className="w-3.5 h-3.5 text-amber-500" fill="currentColor" />
                  {activeSpecialist.rating.toFixed(1)}
                </span>
                <span>{activeSpecialist.reviewCount} sharh</span>
                <span>{activeSpecialist.experienceYears} yil tajriba</span>
              </div>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {activeSpecialist.bio}
              </p>
              <p className="font-mono text-lg font-bold text-zinc-950 dark:text-white tabular-nums">
                {formatUzs(activeSpecialist.startingPrice)}
              </p>
              <div className="space-y-2 pt-2">
                <button
                  onClick={() => openBookingModal(activeSpecialist)}
                  className="w-full py-2.5 text-sm font-semibold bg-[#A3E635] text-zinc-950 hover:bg-[#BEF264] cursor-pointer"
                >
                  Buyurtma berish
                </button>
                <button
                  onClick={() => navigate('/specialist', activeSpecialist.id)}
                  className="w-full py-2.5 inline-flex items-center justify-center gap-1.5 text-xs font-semibold border border-zinc-300 dark:border-zinc-700 cursor-pointer"
                >
                  Profilni ochish
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-zinc-500">Tanlangan filtr bo‘yicha mutaxassis topilmadi.</p>
          )}
        </aside>
      </div>
    </div>
  );
}
