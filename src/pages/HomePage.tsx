import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  MapPin,
  ArrowRight,
  ChevronDown,
  ShieldCheck,
  Clock3,
  MessageSquareText,
  Sparkles,
  Star,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import {
  ASSETS,
  CATEGORIES,
  CATEGORY_GROUPS,
  DEMO_REVIEWS,
  FAQ_ITEMS,
  PORTFOLIO_SHOWCASE,
} from '../data/demoData';
import { formatUzs, UZBEK_CITIES } from '../lib/i18n';
import { CountUpNumber, EASE_PREMIUM, FadeReveal } from '../components/animations/MotionPrimitives';
import { SmartImage } from '../components/ui/SmartImage';
import { SpecialistCard } from '../components/specialists/SpecialistCard';

export function HomePage() {
  const {
    t,
    lang,
    navigate,
    specialists,
    services,
    setSearchQuery,
    setSearchCity,
  } = useApp();

  const [queryInput, setQueryInput] = useState('');
  const [cityInput, setCityInput] = useState('');
  const [openFaq, setOpenFaq] = useState<string | null>(FAQ_ITEMS[0].id);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(queryInput);
    setSearchCity(cityInput);
    navigate('/specialists');
  };

  const getGroupTitle = (g: (typeof CATEGORY_GROUPS)[number]) =>
    lang === 'ru' ? g.titleRu : lang === 'en' ? g.titleEn : g.titleUz;

  return (
    <div className="bg-zinc-50 dark:bg-[#09090B]">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-zinc-200 dark:border-zinc-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left content */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: EASE_PREMIUM }}
              className="lg:col-span-6 flex flex-col justify-center"
            >
              <p className="text-xs font-semibold text-lime-700 dark:text-[#A3E635] mb-4">
                {t.hero.kicker}
              </p>
              <h1
                className="font-display font-extrabold tracking-tight text-zinc-950 dark:text-white leading-[1.06] mb-5"
                style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.65rem)' }}
              >
                {t.hero.title}
              </h1>
              <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-xl mb-8">
                {t.hero.subtitle}
              </p>

              {/* Hero Search Form */}
              <form
                onSubmit={handleHeroSearch}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 p-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
              >
                <div className="sm:col-span-6 flex items-center gap-2.5 px-3 py-2.5">
                  <Search className="w-4 h-4 text-zinc-400 shrink-0" />
                  <input
                    type="text"
                    value={queryInput}
                    onChange={(e) => setQueryInput(e.target.value)}
                    placeholder={t.hero.servicePlaceholder}
                    className="w-full bg-transparent text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-3 flex items-center gap-2 px-3 py-2.5 sm:border-l border-t sm:border-t-0 border-zinc-200 dark:border-zinc-800">
                  <MapPin className="w-4 h-4 text-zinc-400 shrink-0" />
                  <select
                    value={cityInput}
                    onChange={(e) => setCityInput(e.target.value)}
                    className="w-full bg-transparent text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none cursor-pointer"
                  >
                    <option value="" className="bg-white dark:bg-zinc-900">
                      {t.hero.allRegions}
                    </option>
                    {UZBEK_CITIES.map((city) => (
                      <option key={city} value={city} className="bg-white dark:bg-zinc-900">
                        {city}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  className="sm:col-span-3 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-[#A3E635] text-zinc-950 hover:bg-[#BEF264] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.hero.searchBtn}
                </button>
              </form>

              {/* Subtle quick category routes */}
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-zinc-500 dark:text-zinc-400">
                <span>Tez tanlov:</span>
                {CATEGORIES.slice(0, 4).map((cat) => (
                  <button
                    key={cat.slug}
                    onClick={() => navigate('/categories', cat.slug)}
                    className="text-zinc-700 dark:text-zinc-300 underline decoration-zinc-300 dark:decoration-zinc-700 underline-offset-4 hover:decoration-lime-500 hover:text-zinc-950 dark:hover:text-[#A3E635] transition-colors cursor-pointer"
                  >
                    {cat.titleUz}
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Right visual frame */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.1, ease: EASE_PREMIUM }}
              className="lg:col-span-6 relative min-h-[340px] lg:min-h-[460px] overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-900"
            >
              <SmartImage
                src={ASSETS.hero}
                alt="UstaHub professional mutaxassis ish jarayonida"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="text-xs text-zinc-300">Toshkent · Mirzo Ulug‘bek</p>
                  <p className="font-display text-lg font-semibold text-white mt-0.5">
                    Elektrik, santexnik, klining va IT mutaxassislari bir platformada
                  </p>
                </div>
                <button
                  onClick={() => navigate('/ai-assistant')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-white text-zinc-950 hover:bg-[#A3E635] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  AI bilan tanlash
                </button>
              </div>
            </motion.div>
          </div>

          {/* 4-column Platform Stats Strip below hero split */}
          <div className="mt-14 pt-8 border-t border-zinc-200 dark:border-zinc-800/80 grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <p className="font-display text-3xl font-bold text-zinc-950 dark:text-white">
                <CountUpNumber target={2400} suffix="+" />
              </p>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                Tasdiqlangan mutaxassislar
              </p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-zinc-950 dark:text-white">
                <CountUpNumber target={18500} suffix="+" />
              </p>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                Yakunlangan buyurtmalar
              </p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-zinc-950 dark:text-white tabular-nums">
                4.9 / 5
              </p>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                O‘rtacha mijozlar bahosi
              </p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-zinc-950 dark:text-white">
                <CountUpNumber target={10} />
              </p>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                O‘zbekiston bo‘ylab shaharlar
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. POPULAR CATEGORIES (Asymmetric Bento Grid) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <FadeReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
                {t.sections.popularCategories}
              </h2>
              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-2 max-w-xl">
                7 ta asosiy yo‘nalish va 12 dan ortiq ommabop xizmat turlari bo‘yicha tekshirilgan ustalar.
              </p>
            </div>
            <button
              onClick={() => navigate('/categories')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-900 dark:text-[#A3E635] hover:opacity-80 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.common.viewAll}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {CATEGORY_GROUPS.slice(0, 4).map((group, idx) => {
              const span = idx === 0 || idx === 3 ? 'md:col-span-7' : 'md:col-span-5';
              const targetCat = CATEGORIES.find((c) => c.groupId === group.id);
              return (
                <button
                  key={group.id}
                  onClick={() => navigate('/categories', targetCat?.slug)}
                  className={`${span} group relative overflow-hidden min-h-[240px] border border-zinc-200 dark:border-zinc-800 bg-zinc-900 text-left cursor-pointer`}
                >
                  <SmartImage
                    src={group.image}
                    alt={getGroupTitle(group)}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 opacity-75"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/15" />
                  <div className="absolute inset-x-0 bottom-0 p-6 flex items-end justify-between gap-4">
                    <div>
                      <h3 className="font-display text-2xl font-bold text-white">
                        {getGroupTitle(group)}
                      </h3>
                      <p className="text-sm text-zinc-300 mt-1 max-w-md line-clamp-2">
                        {group.descriptionUz}
                      </p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-[#A3E635] shrink-0 transition-transform group-hover:translate-x-1" />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-5">
            {CATEGORY_GROUPS.slice(4).map((group) => {
              const targetCat = CATEGORIES.find((c) => c.groupId === group.id);
              return (
                <button
                  key={group.id}
                  onClick={() => navigate('/categories', targetCat?.slug)}
                  className="group p-6 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 hover:border-lime-500/70 transition-colors text-left cursor-pointer flex items-center justify-between gap-4"
                >
                  <div>
                    <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
                      {getGroupTitle(group)}
                    </h3>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 line-clamp-2">
                      {group.descriptionUz}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-lime-600 dark:group-hover:text-[#A3E635] shrink-0 transition-transform group-hover:translate-x-1" />
                </button>
              );
            })}
          </div>
        </FadeReveal>
      </section>

      {/* 3. FEATURED SPECIALISTS */}
      <section className="border-t border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-[#0B0B0E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <FadeReveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
                  {t.sections.featuredSpecialists}
                </h2>
                <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-2">
                  Yuqori reyting va mijozlar ishonchini qozongan mutaxassislar ({t.common.demoNote}).
                </p>
              </div>
              <button
                onClick={() => navigate('/specialists')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-900 dark:text-[#A3E635] hover:opacity-80 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.common.viewAll}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {specialists.slice(0, 6).map((sp) => (
                <SpecialistCard key={sp.id} specialist={sp} />
              ))}
            </div>
          </FadeReveal>
        </div>
      </section>

      {/* 4. MOST REQUESTED SERVICES & HOW IT WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <FadeReveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Left: How it works editorial numbered list */}
            <div className="lg:col-span-5">
              <h2 className="font-display text-3xl font-bold tracking-tight text-zinc-950 dark:text-white mb-3">
                {t.sections.howItWorks}
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-8 leading-relaxed">
                Ortiqcha qo‘ng‘iroqlarsiz — vazifangizni tasvirlang, mos mutaxassisni solishtiring va xavfsiz buyurtma bering.
              </p>

              <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-t border-b border-zinc-200 dark:border-zinc-800">
                {[
                  {
                    num: '01.',
                    title: 'Xizmat yoki mutaxassis tanlang',
                    desc: 'Kategoriya, hudud va narx bo‘yicha qidiring yoki Gemini AI yordamchisidan maslahat oling.',
                  },
                  {
                    num: '02.',
                    title: 'Bosqichma-bosqich buyurtma yarating',
                    desc: 'Muammo, manzil, qulay sana va vaqtni belgilab, shaxsiy buyurtma raqamiga ega bo‘ling.',
                  },
                  {
                    num: '03.',
                    title: 'Chatda kelishing va baholang',
                    desc: 'Real vaqt rejimidagi chat orqali tafsilotlarni muhokama qiling va ish yakunlangach sharh qoldiring.',
                  },
                ].map((step) => (
                  <div key={step.num} className="py-5 flex gap-4">
                    <span className="font-mono text-sm font-semibold text-lime-700 dark:text-[#A3E635] tabular-nums">
                      {step.num}
                    </span>
                    <div>
                      <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-white">
                        {step.title}
                      </h3>
                      <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Top requested services table-like clean list */}
            <div className="lg:col-span-7">
              <div className="flex items-end justify-between gap-4 mb-6">
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
                  {t.sections.popularServices}
                </h2>
                <button
                  onClick={() => navigate('/services')}
                  className="text-xs font-semibold text-zinc-700 dark:text-[#A3E635] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.common.viewAll}
                </button>
              </div>
              <div className="border-t border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-200 dark:divide-zinc-800">
                {services.slice(0, 5).map((srv) => (
                  <button
                    key={srv.id}
                    onClick={() => navigate('/specialist', srv.specialistId)}
                    className="w-full py-4 flex items-center justify-between gap-4 text-left hover:bg-zinc-100/70 dark:hover:bg-zinc-900/60 px-2 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-base font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                        {srv.title}
                      </h3>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        {srv.specialistName} · {srv.city}
                      </p>
                    </div>
                    <span className="font-mono text-sm font-semibold text-zinc-950 dark:text-[#A3E635] whitespace-nowrap shrink-0 tabular-nums">
                      {formatUzs(srv.price)}
                    </span>
                  </button>
                ))}
              </div>

              {/* Trust anchors */}
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-zinc-200 dark:border-zinc-800">
                <div className="space-y-1.5">
                  <ShieldCheck className="w-5 h-5 text-lime-600 dark:text-[#A3E635]" />
                  <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    Haqiqiy sharhlar
                  </p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    Faqat yakunlangan buyurtmaga ega mijozlar baholay oladi.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <Clock3 className="w-5 h-5 text-lime-600 dark:text-[#A3E635]" />
                  <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    Tez javob berish
                  </p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    O‘rtacha javob vaqti 15–30 daqiqa oralig‘ida.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <MessageSquareText className="w-5 h-5 text-lime-600 dark:text-[#A3E635]" />
                  <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    To‘g‘ridan-to‘g‘ri chat
                  </p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    Real vaqt rejimidagi muloqot va buyurtma tarixi.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </FadeReveal>
      </section>

      {/* 5. PORTFOLIO SHOWCASE (Before / After) */}
      <section className="border-t border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-[#0B0B0E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <FadeReveal>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white mb-10">
              {t.sections.recentPortfolio}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {PORTFOLIO_SHOWCASE.map((item) => (
                <article
                  key={item.id}
                  className="border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 overflow-hidden flex flex-col"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-zinc-800">
                    <SmartImage
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5 space-y-3 flex-1 flex flex-col">
                    <p className="text-xs text-zinc-500">
                      {item.category} · {item.location} · {item.year}
                    </p>
                    <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
                      {item.title}
                    </h3>
                    <div className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400 flex-1">
                      <p>
                        <strong className="text-zinc-900 dark:text-zinc-200">Oldin:</strong>{' '}
                        {item.beforeSummary}
                      </p>
                      <p>
                        <strong className="text-lime-700 dark:text-[#A3E635]">Keyin:</strong>{' '}
                        {item.afterSummary}
                      </p>
                    </div>
                    <p className="pt-3 border-t border-zinc-200 dark:border-zinc-800 font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums">
                      {item.costLabel}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </FadeReveal>
        </div>
      </section>

      {/* 6. TESTIMONIALS & FAQ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <FadeReveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-14">
            <div className="lg:col-span-6 space-y-6">
              <h2 className="font-display text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
                {t.sections.testimonials}
              </h2>
              <div className="space-y-5">
                {DEMO_REVIEWS.map((rev) => (
                  <blockquote
                    key={rev.id}
                    className="p-6 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 space-y-3"
                  >
                    <div className="flex items-center gap-1 text-amber-500">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5" fill="currentColor" />
                      ))}
                    </div>
                    <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                      “{rev.comment}”
                    </p>
                    <footer className="text-xs text-zinc-500">
                      <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                        {rev.customerName}
                      </span>{' '}
                      · {rev.dateLabel}
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <h2 className="font-display text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
                {t.sections.faq}
              </h2>
              <div className="border-t border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-200 dark:divide-zinc-800">
                {FAQ_ITEMS.map((item) => {
                  const isOpen = openFaq === item.id;
                  return (
                    <div key={item.id} className="py-4">
                      <button
                        onClick={() => setOpenFaq(isOpen ? null : item.id)}
                        className="w-full flex items-center justify-between gap-4 text-left font-medium text-sm sm:text-base text-zinc-900 dark:text-zinc-100 cursor-pointer"
                      >
                        <span>{item.question}</span>
                        <ChevronDown
                          className={`w-4 h-4 shrink-0 text-zinc-500 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-lime-600 dark:text-[#A3E635]' : ''
                          }`}
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <p className="pt-3 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                              {item.answer}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </FadeReveal>
      </section>

      {/* 7. BECOME A PRO CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <FadeReveal>
          <div className="p-8 sm:p-12 bg-zinc-950 dark:bg-zinc-900 border border-zinc-800 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
                {t.sections.ctaTitle}
              </h2>
              <p className="text-zinc-300 mt-3 text-base leading-relaxed">
                {t.sections.ctaBody}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                onClick={() => navigate('/register')}
                className="px-6 py-3 text-sm font-semibold bg-[#A3E635] text-zinc-950 hover:bg-[#BEF264] transition-colors whitespace-nowrap cursor-pointer"
              >
                {t.sections.ctaButton}
              </button>
              <button
                onClick={() => navigate('/pricing')}
                className="px-6 py-3 text-sm font-semibold text-white border border-zinc-700 hover:border-zinc-500 transition-colors whitespace-nowrap cursor-pointer"
              >
                {t.nav.pricing}
              </button>
            </div>
          </div>
        </FadeReveal>
      </section>
    </div>
  );
}
