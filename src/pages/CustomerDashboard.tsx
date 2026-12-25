import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  MessageSquare,
  Heart,
  Bell,
  User,
  LogOut,
  Briefcase,
  ShieldCheck,
} from 'lucide-react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useApp } from '../contexts/AppContext';
import { BOOKING_STATUS_LABELS, formatUzs, UZBEK_CITIES } from '../lib/i18n';
import type { BookingRecord } from '../types';
import { ChatPanel } from '../components/chat/ChatPanel';
import { SpecialistCard } from '../components/specialists/SpecialistCard';

type CustomerTab = 'overview' | 'bookings' | 'messages' | 'favorites' | 'notifications' | 'profile';

export function CustomerDashboard() {
  const {
    route,
    navigate,
    firebaseUser,
    profile,
    isAdmin,
    logout,
    specialists,
    favorites,
    notifications,
    unreadNotifCount,
    markNotificationRead,
    updateProfileData,
    chatTargetSpecialist,
    clearChatTarget,
    showToast,
    lang,
  } = useApp();

  const [tab, setTab] = useState<CustomerTab>(
    route.param === 'messages' || route.param === 'bookings' ? (route.param as CustomerTab) : 'overview'
  );
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [formName, setFormName] = useState(profile?.displayName || '');
  const [formPhone, setFormPhone] = useState(profile?.phone || '');
  const [formCity, setFormCity] = useState(profile?.city || 'Toshkent');
  const [formAddress, setFormAddress] = useState(profile?.address || '');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (route.param === 'messages' || route.param === 'bookings') {
      setTab(route.param as CustomerTab);
    }
  }, [route.param]);

  useEffect(() => {
    if (profile) {
      setFormName(profile.displayName || '');
      setFormPhone(profile.phone || '');
      setFormCity(profile.city || 'Toshkent');
      setFormAddress(profile.address || '');
    }
  }, [profile]);

  useEffect(() => {
    if (!firebaseUser) return;
    const q = query(
      collection(db, 'bookings'),
      where('customerUid', '==', firebaseUser.uid),
      limit(40)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setBookings(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BookingRecord, 'id'>) }))
        );
      },
      (error) => {
        console.warn('Customer bookings error:', error);
      }
    );
    return unsub;
  }, [firebaseUser]);

  if (!firebaseUser) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
          Mijoz kabinetiga kirish talab etiladi
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Buyurtmalar, sevimlilar va chatni boshqarish uchun Google hisobingiz bilan kiring.
        </p>
        <button
          onClick={() => navigate('/login')}
          className="px-6 py-3 text-sm font-semibold bg-[#A3E635] text-zinc-950 cursor-pointer"
        >
          Tizimga kirish
        </button>
      </div>
    );
  }

  const activeCount = bookings.filter((b) =>
    ['new', 'reviewing', 'accepted', 'in_progress'].includes(b.status)
  ).length;
  const completedCount = bookings.filter((b) => b.status === 'completed').length;

  const handleCancelBooking = async (bookingId: string) => {
    try {
      await updateDoc(doc(db, 'bookings', bookingId), {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      showToast('Buyurtma bekor qilindi.', 'info');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${bookingId}`);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfileData({
        displayName: formName.trim(),
        phone: formPhone.trim(),
        city: formCity,
        address: formAddress.trim(),
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const favoriteSpecialists = specialists.filter((s) =>
    favorites.some((f) => f.specialistId === s.id)
  );

  const sidebarItems: { id: CustomerTab; label: string; icon: typeof LayoutDashboard; count?: number }[] = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'bookings', label: 'Buyurtmalarim', icon: ClipboardList, count: bookings.length },
    { id: 'messages', label: 'Xabarlar', icon: MessageSquare },
    { id: 'favorites', label: 'Sevimlilar', icon: Heart, count: favorites.length },
    { id: 'notifications', label: 'Bildirishnomalar', icon: Bell, count: unreadNotifCount },
    { id: 'profile', label: 'Profilim', icon: User },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar */}
        <aside className="lg:col-span-3 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-4 space-y-1">
          <div className="px-3 py-3 border-b border-zinc-200 dark:border-zinc-800 mb-2">
            <p className="text-sm font-semibold text-zinc-950 dark:text-white truncate">
              {profile?.displayName || firebaseUser.displayName}
            </p>
            <p className="text-xs text-zinc-500 truncate">{firebaseUser.email}</p>
          </div>
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#A3E635] text-zinc-950'
                    : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/60'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon className="w-4 h-4" />
                  {item.label}
                </span>
                {item.count !== undefined && item.count > 0 && (
                  <span className="font-mono text-xs tabular-nums opacity-80">{item.count}</span>
                )}
              </button>
            );
          })}

          <div className="pt-3 mt-3 border-t border-zinc-200 dark:border-zinc-800 space-y-1">
            <button
              onClick={() => navigate('/specialist-panel')}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white cursor-pointer"
            >
              <Briefcase className="w-3.5 h-3.5" />
              Mutaxassis kabineti
            </button>
            {isAdmin && (
              <button
                onClick={() => navigate('/admin')}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-lime-700 dark:text-[#A3E635] cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Admin panel
              </button>
            )}
            <button
              onClick={logout}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Chiqish
            </button>
          </div>
        </aside>

        {/* Main Panel */}
        <div className="lg:col-span-9 space-y-8">
          {tab === 'overview' && (
            <>
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white">
                  Mijoz kabineti
                </h1>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                  Buyurtmalaringiz holati, xabarlar va saqlangan mutaxassislar.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="p-5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50">
                  <p className="text-xs text-zinc-500">Jami buyurtmalar</p>
                  <p className="font-display text-3xl font-bold text-zinc-950 dark:text-white mt-1 tabular-nums">
                    {bookings.length}
                  </p>
                </div>
                <div className="p-5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50">
                  <p className="text-xs text-zinc-500">Faol buyurtmalar</p>
                  <p className="font-display text-3xl font-bold text-lime-700 dark:text-[#A3E635] mt-1 tabular-nums">
                    {activeCount}
                  </p>
                </div>
                <div className="p-5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50">
                  <p className="text-xs text-zinc-500">Yakunlanganlar</p>
                  <p className="font-display text-3xl font-bold text-zinc-950 dark:text-white mt-1 tabular-nums">
                    {completedCount}
                  </p>
                </div>
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-white mb-4">
                  Tavsiya etilgan mutaxassislar
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {specialists.slice(0, 2).map((sp) => (
                    <SpecialistCard key={sp.id} specialist={sp} />
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === 'bookings' && (
            <div className="space-y-4">
              <h1 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
                Buyurtmalarim
              </h1>
              {bookings.length === 0 ? (
                <div className="p-10 border border-zinc-200 dark:border-zinc-800 text-center space-y-3">
                  <p className="text-sm text-zinc-500">Hozircha buyurtmalaringiz yo‘q.</p>
                  <button
                    onClick={() => navigate('/specialists')}
                    className="px-5 py-2.5 text-xs font-semibold bg-[#A3E635] text-zinc-950 cursor-pointer"
                  >
                    Mutaxassis tanlash
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {bookings.map((bk) => {
                    const st = BOOKING_STATUS_LABELS[bk.status] || BOOKING_STATUS_LABELS.new;
                    const label = lang === 'ru' ? st.ru : lang === 'en' ? st.en : st.uz;
                    const canCancel = !['completed', 'cancelled'].includes(bk.status);
                    return (
                      <div
                        key={bk.id}
                        className="p-5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <p className="font-mono text-xs text-zinc-500 tabular-nums">
                            {bk.orderCode} · {bk.scheduledDate} {bk.scheduledTime}
                          </p>
                          <h3 className="text-base font-semibold text-zinc-950 dark:text-white">
                            {bk.serviceTitle}
                          </h3>
                          <p className="text-xs text-zinc-600 dark:text-zinc-400">
                            {bk.specialistName} · {bk.city}, {bk.address}
                          </p>
                        </div>
                        <div className="flex items-center gap-4 shrink-0">
                          <div className="text-right">
                            <p className={`text-xs font-semibold ${st.tone}`}>{label}</p>
                            <p className="font-mono text-sm font-semibold tabular-nums">
                              {formatUzs(bk.proposedPrice)}
                            </p>
                          </div>
                          {canCancel && (
                            <button
                              onClick={() => handleCancelBooking(bk.id)}
                              className="px-3 py-1.5 text-xs font-medium border border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                            >
                              Bekor qilish
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === 'messages' && (
            <div className="space-y-4">
              <h1 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
                Xabarlar
              </h1>
              <ChatPanel
                mode="customer"
                targetSpecialist={chatTargetSpecialist}
                onTargetConsumed={clearChatTarget}
              />
            </div>
          )}

          {tab === 'favorites' && (
            <div className="space-y-4">
              <h1 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
                Sevimli mutaxassislar
              </h1>
              {favoriteSpecialists.length === 0 ? (
                <div className="p-10 border border-zinc-200 dark:border-zinc-800 text-center text-sm text-zinc-500">
                  Hozircha sevimli mutaxassislar saqlanmagan.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {favoriteSpecialists.map((sp) => (
                    <SpecialistCard key={sp.id} specialist={sp} />
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'notifications' && (
            <div className="space-y-4">
              <h1 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
                Bildirishnomalar
              </h1>
              {notifications.length === 0 ? (
                <p className="text-sm text-zinc-500 p-8 border border-zinc-200 dark:border-zinc-800 text-center">
                  Yangi bildirishnomalar yo‘q.
                </p>
              ) : (
                <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border border-zinc-200 dark:border-zinc-800">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-4 flex items-center justify-between gap-4 ${
                        n.read ? 'bg-white dark:bg-zinc-900/30' : 'bg-lime-50/40 dark:bg-[#A3E635]/5'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                          {n.title}
                        </p>
                        <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">{n.body}</p>
                      </div>
                      {!n.read && (
                        <button
                          onClick={() => markNotificationRead(n.id)}
                          className="text-xs font-semibold text-lime-700 dark:text-[#A3E635] shrink-0 cursor-pointer"
                        >
                          O‘qildi
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'profile' && (
            <form
              onSubmit={handleSaveProfile}
              className="p-6 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 space-y-4 max-w-xl"
            >
              <h1 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
                Profil ma’lumotlari
              </h1>
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1">Ism</label>
                <input
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1">Telefon</label>
                <input
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  placeholder="+998 90 123 45 67"
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1">Shahar</label>
                <select
                  value={formCity}
                  onChange={(e) => setFormCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 cursor-pointer"
                >
                  {UZBEK_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1">Manzil</label>
                <input
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950"
                />
              </div>
              <button
                type="submit"
                disabled={savingProfile}
                className="px-6 py-2.5 text-sm font-semibold bg-[#A3E635] text-zinc-950 cursor-pointer disabled:opacity-50"
              >
                {savingProfile ? 'Saqlanmoqda...' : 'O‘zgarishlarni saqlash'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
