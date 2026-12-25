import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, X, ArrowLeft, ArrowRight } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { formatUzs, UZBEK_CITIES } from '../../lib/i18n';

export function BookingModal() {
  const {
    bookingModalSpecialist: specialist,
    bookingModalService: service,
    bookingDraftNote,
    closeBookingModal,
    firebaseUser,
    navigate,
    createBooking,
    showToast,
  } = useApp();

  const [step, setStep] = useState(1);
  const [serviceTitle, setServiceTitle] = useState('');
  const [description, setDescription] = useState('');
  const [city, setCity] = useState('Toshkent');
  const [address, setAddress] = useState('');
  const [scheduledDate, setScheduledDate] = useState('2026-12-26');
  const [scheduledTime, setScheduledTime] = useState('10:00');
  const [proposedPrice, setProposedPrice] = useState(200000);
  const [submitting, setSubmitting] = useState(false);
  const [createdOrderCode, setCreatedOrderCode] = useState<string | null>(null);

  useEffect(() => {
    if (specialist) {
      setStep(1);
      setCreatedOrderCode(null);
      setServiceTitle(service?.title || `${specialist.profession} xizmati`);
      setDescription(bookingDraftNote || '');
      setCity(specialist.city || 'Toshkent');
      setAddress('');
      setProposedPrice(service?.price || specialist.startingPrice);
    }
  }, [specialist, service, bookingDraftNote]);

  if (!specialist) return null;

  const canProceed = () => {
    if (step === 1) return serviceTitle.trim().length >= 3;
    if (step === 2) return description.trim().length >= 5;
    if (step === 3) return address.trim().length >= 3;
    if (step === 4) return Boolean(scheduledDate && scheduledTime);
    if (step === 5) return proposedPrice >= 0;
    return true;
  };

  const handleConfirm = async () => {
    if (!firebaseUser) {
      showToast('Buyurtmani tasdiqlash uchun avval tizimga kiring.', 'info');
      closeBookingModal();
      navigate('/login');
      return;
    }
    setSubmitting(true);
    try {
      const code = await createBooking({
        specialistId: specialist.id,
        specialistUid: specialist.uid,
        specialistName: specialist.name,
        serviceId: service?.id,
        serviceTitle: serviceTitle.trim(),
        categorySlug: service?.categorySlug || specialist.categorySlug,
        description: description.trim(),
        address: address.trim(),
        city,
        scheduledDate,
        scheduledTime,
        proposedPrice: Number(proposedPrice),
      });
      setCreatedOrderCode(code);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Buyurtma yaratishda xatolik.';
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0D0D11] text-zinc-900 dark:text-zinc-100 shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold">
                {createdOrderCode ? 'Buyurtma qabul qilindi' : 'Buyurtma yaratish'}
              </h2>
              {!createdOrderCode && (
                <p className="text-xs text-zinc-500 mt-0.5 tabular-nums">
                  {specialist.name} · {step}/6-bosqich
                </p>
              )}
            </div>
            <button
              onClick={closeBookingModal}
              className="p-1.5 text-zinc-500 hover:text-zinc-950 dark:hover:text-white cursor-pointer"
              aria-label="Yopish"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Progress strip */}
          {!createdOrderCode && (
            <div className="h-1 w-full bg-zinc-200 dark:bg-zinc-800">
              <div
                className="h-full bg-[#A3E635] transition-all duration-300"
                style={{ width: `${(step / 6) * 100}%` }}
              />
            </div>
          )}

          {/* Body */}
          <div className="p-6 min-h-[260px]">
            {createdOrderCode ? (
              <div className="text-center py-6 space-y-4">
                <CheckCircle2 className="w-12 h-12 text-lime-600 dark:text-[#A3E635] mx-auto" />
                <div>
                  <p className="text-xs text-zinc-500">Buyurtma raqamingiz</p>
                  <p className="font-mono text-2xl font-bold text-zinc-950 dark:text-white mt-1 tabular-nums">
                    {createdOrderCode}
                  </p>
                </div>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-sm mx-auto">
                  Buyurtmangiz bazada saqlandi. Holatini Mijoz kabinetidagi “Buyurtmalarim” bo‘limidan kuzatishingiz mumkin.
                </p>
                <div className="pt-3 flex items-center justify-center gap-3">
                  <button
                    onClick={() => {
                      closeBookingModal();
                      navigate('/customer', 'bookings');
                    }}
                    className="px-5 py-2.5 text-sm font-semibold bg-[#A3E635] text-zinc-950 hover:bg-[#BEF264] cursor-pointer"
                  >
                    Buyurtmalarimga o‘tish
                  </button>
                  <button
                    onClick={closeBookingModal}
                    className="px-5 py-2.5 text-sm font-medium border border-zinc-300 dark:border-zinc-700 cursor-pointer"
                  >
                    Yopish
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {step === 1 && (
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold">
                      1. Qanday xizmat kerak?
                    </label>
                    <input
                      type="text"
                      value={serviceTitle}
                      onChange={(e) => setServiceTitle(e.target.value)}
                      placeholder="Masalan: Elektroshit ta’mirlash"
                      className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:border-lime-500"
                    />
                    <p className="text-xs text-zinc-500">
                      Mutaxassis: {specialist.name} ({specialist.profession})
                    </p>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold">
                      2. Muammo yoki vazifani batafsil yozing
                    </label>
                    <textarea
                      rows={5}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Muammo qachondan beri bor, qanday hajmda ish kerakligi haqida yozing..."
                      className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:border-lime-500"
                    />
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-3">
                    <label className="block text-sm font-semibold">
                      3. Shahar va manzilni kiriting
                    </label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 focus:outline-none cursor-pointer"
                    >
                      {UZBEK_CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Tuman, ko‘cha, uy va xonadon raqami"
                      className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:border-lime-500"
                    />
                  </div>
                )}

                {step === 4 && (
                  <div className="space-y-3">
                    <label className="block text-sm font-semibold">
                      4. Qulay sana va vaqtni tanlang
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <span className="block text-xs text-zinc-500 mb-1">Sana</span>
                        <input
                          type="date"
                          value={scheduledDate}
                          onChange={(e) => setScheduledDate(e.target.value)}
                          className="w-full px-3 py-2.5 text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950"
                        />
                      </div>
                      <div>
                        <span className="block text-xs text-zinc-500 mb-1">Vaqt</span>
                        <select
                          value={scheduledTime}
                          onChange={(e) => setScheduledTime(e.target.value)}
                          className="w-full px-3 py-2.5 text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 cursor-pointer"
                        >
                          {['09:00', '10:00', '12:00', '14:00', '16:00', '18:00'].map((tm) => (
                            <option key={tm} value={tm}>
                              {tm}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {step === 5 && (
                  <div className="space-y-3">
                    <label className="block text-sm font-semibold">
                      5. Taklif qilinadigan narx (so‘m)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={10000}
                      value={proposedPrice}
                      onChange={(e) => setProposedPrice(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 font-mono text-base border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 tabular-nums focus:outline-none focus:border-lime-500"
                    />
                    <p className="text-xs text-zinc-500">
                      Mutaxassisning boshlang‘ich narxi: {formatUzs(specialist.startingPrice)}. Yakuniy summa ko‘rikdan so‘ng kelishiladi.
                    </p>
                  </div>
                )}

                {step === 6 && (
                  <div className="space-y-3 text-sm">
                    <p className="font-semibold">6. Buyurtma ma’lumotlarini tasdiqlang</p>
                    <dl className="divide-y divide-zinc-200 dark:divide-zinc-800 border border-zinc-200 dark:border-zinc-800 px-4">
                      <div className="py-2.5 flex justify-between gap-4">
                        <dt className="text-zinc-500">Xizmat</dt>
                        <dd className="font-medium text-right">{serviceTitle}</dd>
                      </div>
                      <div className="py-2.5 flex justify-between gap-4">
                        <dt className="text-zinc-500">Mutaxassis</dt>
                        <dd className="font-medium text-right">{specialist.name}</dd>
                      </div>
                      <div className="py-2.5 flex justify-between gap-4">
                        <dt className="text-zinc-500">Manzil</dt>
                        <dd className="font-medium text-right">
                          {city}, {address}
                        </dd>
                      </div>
                      <div className="py-2.5 flex justify-between gap-4">
                        <dt className="text-zinc-500">Sana va vaqt</dt>
                        <dd className="font-mono tabular-nums text-right">
                          {scheduledDate} · {scheduledTime}
                        </dd>
                      </div>
                      <div className="py-2.5 flex justify-between gap-4">
                        <dt className="text-zinc-500">Taklif narx</dt>
                        <dd className="font-mono font-semibold text-lime-700 dark:text-[#A3E635] tabular-nums">
                          {formatUzs(proposedPrice)}
                        </dd>
                      </div>
                    </dl>
                    {!firebaseUser && (
                      <p className="text-xs text-amber-600 dark:text-amber-400">
                        Tasdiqlash uchun tizimga Google hisobingiz bilan kirishingiz kerak bo‘ladi.
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer controls */}
          {!createdOrderCode && (
            <div className="px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3">
              <button
                onClick={() => (step === 1 ? closeBookingModal() : setStep((s) => s - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300 border border-zinc-300 dark:border-zinc-700 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {step === 1 ? 'Bekor qilish' : 'Orqaga'}
              </button>

              {step < 6 ? (
                <button
                  disabled={!canProceed()}
                  onClick={() => setStep((s) => s + 1)}
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold bg-[#A3E635] text-zinc-950 hover:bg-[#BEF264] disabled:opacity-40 transition-colors cursor-pointer"
                >
                  Keyingi bosqich
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  disabled={submitting}
                  onClick={handleConfirm}
                  className="px-5 py-2 text-xs font-semibold bg-[#A3E635] text-zinc-950 hover:bg-[#BEF264] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {submitting ? 'Yaratilmoqda...' : 'Buyurtmani tasdiqlash'}
                </button>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
