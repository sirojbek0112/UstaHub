import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  CalendarClock,
  Heart,
  MapPin,
  MessageSquare,
  Star,
} from 'lucide-react';
import {
  addDoc,
  collection,
  getDocs,
  limit,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { useApp } from '../contexts/AppContext';
import { DEMO_REVIEWS } from '../data/demoData';
import { formatUzs } from '../lib/i18n';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { ReviewRecord } from '../types';
import { SmartImage } from '../components/ui/SmartImage';
import { SpecialistCard } from '../components/specialists/SpecialistCard';

export function SpecialistProfilePage() {
  const {
    route,
    navigate,
    specialists,
    services,
    isFavorite,
    toggleFavorite,
    openBookingModal,
    startChatWithSpecialist,
    firebaseUser,
    profile,
    showToast,
  } = useApp();

  const specialist = useMemo(
    () => specialists.find((s) => s.id === route.param) || specialists[0],
    [specialists, route.param]
  );

  const specialistServices = useMemo(
    () => services.filter((s) => s.specialistId === specialist.id),
    [services, specialist.id]
  );

  const similar = useMemo(
    () =>
      specialists
        .filter((s) => s.id !== specialist.id && s.groupId === specialist.groupId)
        .slice(0, 3),
    [specialists, specialist]
  );

  const [liveReviews, setLiveReviews] = useState<ReviewRecord[]>([]);
  const [completedBookingId, setCompletedBookingId] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const q = query(
          collection(db, 'reviews'),
          where('specialistId', '==', specialist.id),
          limit(20)
        );
        const snap = await getDocs(q);
        if (!active) return;
        setLiveReviews(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ReviewRecord, 'id'>) }))
        );
      } catch (err) {
        console.warn('Reviews fetch skipped:', err);
      }

      if (firebaseUser) {
        try {
          const bkQ = query(
            collection(db, 'bookings'),
            where('customerUid', '==', firebaseUser.uid),
            where('specialistId', '==', specialist.id),
            where('status', '==', 'completed'),
            limit(1)
          );
          const bkSnap = await getDocs(bkQ);
          if (active) {
            setCompletedBookingId(bkSnap.empty ? null : bkSnap.docs[0].id);
          }
        } catch {
          // ignore if none
        }
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [specialist.id, firebaseUser]);

  const allReviews = useMemo(() => {
    const demo = DEMO_REVIEWS.filter((r) => r.specialistId === specialist.id);
    return [...liveReviews, ...demo];
  }, [liveReviews, specialist.id]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !completedBookingId || reviewText.trim().length < 3) return;
    setSubmittingReview(true);
    try {
      await addDoc(collection(db, 'reviews'), {
        bookingId: completedBookingId,
        customerUid: firebaseUser.uid,
        customerName: profile?.displayName || firebaseUser.displayName || 'Mijoz',
        specialistId: specialist.id,
        rating: reviewRating,
        comment: reviewText.trim(),
        createdAt: serverTimestamp(),
      });
      setLiveReviews((prev) => [
        {
          id: `local-${Date.now()}`,
          bookingId: completedBookingId,
          customerUid: firebaseUser.uid,
          customerName: profile?.displayName || 'Mijoz',
          specialistId: specialist.id,
          rating: reviewRating,
          comment: reviewText.trim(),
          dateLabel: 'Hozirgina',
        },
        ...prev,
      ]);
      setReviewText('');
      showToast('Sharhingiz muvaffaqiyatli qo‘shildi!', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'reviews');
    } finally {
      setSubmittingReview(false);
    }
  };

  const fav = isFavorite(specialist.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <button
        onClick={() => navigate('/specialists')}
        className="inline-flex items-center gap-1.5 text-sm text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Mutaxassislar katalogiga qaytish
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Column */}
        <div className="lg:col-span-8 space-y-10">
          {/* Header block */}
          <div className="p-6 sm:p-8 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 flex flex-col sm:flex-row gap-6">
            <div className="w-24 h-24 sm:w-28 sm:h-28 shrink-0 overflow-hidden bg-zinc-800">
              <SmartImage
                src={specialist.avatar}
                alt={specialist.name}
                fallbackInitials={specialist.initials}
                fallbackTone={specialist.avatarTone}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white">
                  {specialist.name}
                </h1>
                {specialist.verified && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-lime-700 dark:text-[#A3E635]">
                    <BadgeCheck className="w-4 h-4" />
                    Tasdiqlangan
                  </span>
                )}
              </div>
              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-1">
                {specialist.profession}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300">
                <span className="inline-flex items-center gap-1 font-semibold text-zinc-950 dark:text-white tabular-nums">
                  <Star className="w-4 h-4 text-amber-500" fill="currentColor" />
                  {specialist.rating.toFixed(1)} ({specialist.reviewCount} sharh)
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  {specialist.city}, {specialist.district}
                </span>
                <span className="tabular-nums">
                  {specialist.experienceYears} yil tajriba · {specialist.completedJobs} ta ish
                </span>
              </div>
            </div>
          </div>

          {/* About */}
          <section className="space-y-3">
            <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-white">
              Mutaxassis haqida
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {specialist.bio}
            </p>
            <div className="pt-2 flex flex-wrap gap-x-5 gap-y-2 text-xs text-zinc-600 dark:text-zinc-400">
              {specialist.skills.map((skill) => (
                <span key={skill}>· {skill}</span>
              ))}
            </div>
          </section>

          {/* Services & Pricing */}
          <section className="space-y-4">
            <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-white">
              Xizmatlar va narxlar
            </h2>
            <div className="border-t border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-200 dark:divide-zinc-800">
              {specialistServices.length > 0 ? (
                specialistServices.map((srv) => (
                  <div
                    key={srv.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <h3 className="text-sm sm:text-base font-semibold text-zinc-950 dark:text-white">
                        {srv.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                        {srv.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <span className="font-mono text-sm font-semibold text-zinc-950 dark:text-[#A3E635] tabular-nums">
                        {formatUzs(srv.price)}
                      </span>
                      <button
                        onClick={() => openBookingModal(specialist, srv)}
                        className="px-3.5 py-2 text-xs font-semibold border border-zinc-300 dark:border-zinc-700 hover:bg-[#A3E635] hover:border-[#A3E635] hover:text-zinc-950 transition-colors cursor-pointer"
                      >
                        Tanlash
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-4 flex items-center justify-between">
                  <span className="text-sm text-zinc-600 dark:text-zinc-400">
                    Boshlang‘ich konsultatsiya va diagnostika
                  </span>
                  <span className="font-mono text-sm font-semibold tabular-nums">
                    {formatUzs(specialist.startingPrice)}
                  </span>
                </div>
              )}
            </div>
          </section>

          {/* Portfolio */}
          {specialist.portfolio.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-white">
                Portfolio (Oldin / Keyin)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {specialist.portfolio.map((work) => (
                  <div
                    key={work.id}
                    className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 overflow-hidden"
                  >
                    <div className="aspect-[16/10] bg-zinc-900">
                      <SmartImage src={work.image} alt={work.title} fallbackTitle={work.title} />
                    </div>
                    <div className="p-4 space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
                      <h3 className="font-display text-sm font-semibold text-zinc-950 dark:text-white">
                        {work.title}
                      </h3>
                      <p>Oldin: {work.beforeSummary}</p>
                      <p className="text-lime-700 dark:text-[#A3E635]">Keyin: {work.afterSummary}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Reviews */}
          <section className="space-y-5">
            <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-white">
              Mijozlar sharhlari ({allReviews.length})
            </h2>

            {completedBookingId ? (
              <form
                onSubmit={handleReviewSubmit}
                className="p-5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 space-y-3"
              >
                <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                  Yakunlangan buyurtmangiz uchun sharh qoldiring
                </p>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      type="button"
                      key={num}
                      onClick={() => setReviewRating(num)}
                      className="cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          num <= reviewRating ? 'text-amber-500' : 'text-zinc-400'
                        }`}
                        fill={num <= reviewRating ? 'currentColor' : 'none'}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  required
                  rows={3}
                  placeholder="Ish sifati va vaqtga rioya qilish haqida fikringiz..."
                  className="w-full p-3 text-sm border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-4 py-2 text-xs font-semibold bg-[#A3E635] text-zinc-950 cursor-pointer disabled:opacity-60"
                >
                  {submittingReview ? 'Yuborilmoqda...' : 'Sharhni yuborish'}
                </button>
              </form>
            ) : (
              <p className="text-xs text-zinc-500">
                Soxta sharhlarni oldini olish maqsadida faqat yakunlangan buyurtmaga ega mijozlar sharh qoldira oladi.
              </p>
            )}

            <div className="space-y-4">
              {allReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs text-zinc-500">
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {rev.customerName}
                    </span>
                    <span>{rev.dateLabel || 'Tasdiqlangan buyurtma'}</span>
                  </div>
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5" fill="currentColor" />
                    ))}
                  </div>
                  <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                    {rev.comment}
                  </p>
                  {rev.specialistReply && (
                    <div className="mt-2 pt-2 border-t border-zinc-200 dark:border-zinc-800 text-xs text-zinc-600 dark:text-zinc-400">
                      <span className="font-semibold text-zinc-900 dark:text-zinc-200">
                        Mutaxassis javobi:
                      </span>{' '}
                      {rev.specialistReply}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sticky Sidebar Action Module */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 space-y-5">
          <div>
            <p className="text-xs text-zinc-500">Boshlang‘ich narx</p>
            <p className="font-mono text-2xl font-bold text-zinc-950 dark:text-white mt-0.5 tabular-nums">
              {formatUzs(specialist.startingPrice)}
            </p>
          </div>

          <div className="space-y-2.5 text-xs text-zinc-600 dark:text-zinc-400 border-t border-b border-zinc-200 dark:border-zinc-800 py-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5">
                <CalendarClock className="w-3.5 h-3.5" />
                Ish jadvali
              </span>
              <span className="text-zinc-900 dark:text-zinc-100">{specialist.schedule}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Javob berish vaqti</span>
              <span className="text-zinc-900 dark:text-zinc-100">{specialist.responseTime}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Holat</span>
              <span className={specialist.availableToday ? 'text-lime-700 dark:text-[#A3E635]' : 'text-amber-500'}>
                {specialist.availableToday ? 'Bugun buyurtma qabul qiladi' : 'Band / Oldindan yozilish'}
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            <button
              onClick={() => openBookingModal(specialist, specialistServices[0] || null)}
              className="w-full py-3 text-sm font-semibold bg-[#A3E635] text-zinc-950 hover:bg-[#BEF264] transition-colors cursor-pointer"
            >
              Buyurtma berish
            </button>
            <button
              onClick={() => startChatWithSpecialist(specialist)}
              className="w-full py-3 inline-flex items-center justify-center gap-2 text-sm font-semibold border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              Xabar yuborish
            </button>
            <button
              onClick={() => toggleFavorite(specialist)}
              className={`w-full py-2.5 inline-flex items-center justify-center gap-2 text-xs font-semibold transition-colors cursor-pointer ${
                fav
                  ? 'text-rose-500'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
              }`}
            >
              <Heart className="w-3.5 h-3.5" fill={fav ? 'currentColor' : 'none'} />
              {fav ? 'Sevimlilarda saqlangan' : 'Sevimlilarga qo‘shish'}
            </button>
          </div>
        </aside>
      </div>

      {/* Similar Specialists */}
      {similar.length > 0 && (
        <section className="mt-16 pt-12 border-t border-zinc-200 dark:border-zinc-800">
          <h2 className="font-display text-2xl font-bold text-zinc-950 dark:text-white mb-6">
            O‘xshash mutaxassislar
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {similar.map((sp) => (
              <SpecialistCard key={sp.id} specialist={sp} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
