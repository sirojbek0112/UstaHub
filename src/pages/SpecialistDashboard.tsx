import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  Wrench,
  PlusCircle,
  MessageSquare,
  BarChart3,
  Trash2,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useApp } from '../contexts/AppContext';
import { CATEGORIES } from '../data/demoData';
import { BOOKING_STATUS_LABELS, formatUzs, UZBEK_CITIES } from '../lib/i18n';
import type { BookingRecord, BookingStatus, ServiceListing } from '../types';
import { ChatPanel } from '../components/chat/ChatPanel';

type SpTab = 'overview' | 'bookings' | 'services' | 'new-service' | 'messages' | 'earnings';

const EARNINGS_DATA = [
  { month: 'Iyl', sum: 4200000 },
  { month: 'Avg', sum: 5800000 },
  { month: 'Sen', sum: 5100000 },
  { month: 'Okt', sum: 7400000 },
  { month: 'Noy', sum: 8900000 },
  { month: 'Dek', sum: 9600000 },
];

export function SpecialistDashboard() {
  const { firebaseUser, profile, navigate, refreshLiveServices, showToast } = useApp();
  const [tab, setTab] = useState<SpTab>('overview');
  const [myServices, setMyServices] = useState<ServiceListing[]>([]);
  const [incomingBookings, setIncomingBookings] = useState<BookingRecord[]>([]);

  // New Service Form
  const [srvTitle, setSrvTitle] = useState('');
  const [srvCat, setSrvCat] = useState(CATEGORIES[0].slug);
  const [srvDesc, setSrvDesc] = useState('');
  const [srvPrice, setSrvPrice] = useState(250000);
  const [srvPriceType, setSrvPriceType] = useState<'fixed' | 'hourly' | 'negotiable'>('fixed');
  const [srvCity, setSrvCity] = useState('Toshkent');
  const [srvTerms, setSrvTerms] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!firebaseUser) return;
    const sQ = query(
      collection(db, 'services'),
      where('ownerUid', '==', firebaseUser.uid),
      limit(30)
    );
    const unsubS = onSnapshot(
      sQ,
      (snap) => {
        setMyServices(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceListing, 'id'>) }))
        );
      },
      (err) => console.warn('Specialist services listener:', err)
    );

    const bQ = query(
      collection(db, 'bookings'),
      where('specialistUid', '==', firebaseUser.uid),
      limit(30)
    );
    const unsubB = onSnapshot(
      bQ,
      (snap) => {
        setIncomingBookings(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BookingRecord, 'id'>) }))
        );
      },
      (err) => console.warn('Specialist bookings listener:', err)
    );

    return () => {
      unsubS();
      unsubB();
    };
  }, [firebaseUser]);

  if (!firebaseUser) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
          Mutaxassis kabinetiga kirish
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Xizmatlaringiz va buyurtmalarni boshqarish uchun tizimga kiring.
        </p>
        <button
          onClick={() => navigate('/login')}
          className="px-6 py-3 text-sm font-semibold bg-[#A3E635] text-zinc-950 cursor-pointer"
        >
          Kirish
        </button>
      </div>
    );
  }

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (srvTitle.trim().length < 3 || srvDesc.trim().length < 10) {
      showToast('Sarlavha va tavsifni to‘liqroq kiriting.', 'error');
      return;
    }
    setCreating(true);
    try {
      await addDoc(collection(db, 'services'), {
        ownerUid: firebaseUser.uid,
        specialistName: profile?.displayName || firebaseUser.displayName || 'Mutaxassis',
        title: srvTitle.trim(),
        categorySlug: srvCat,
        description: srvDesc.trim(),
        price: Number(srvPrice),
        priceType: srvPriceType,
        city: srvCity,
        terms: srvTerms.trim(),
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await refreshLiveServices();
      setSrvTitle('');
      setSrvDesc('');
      setSrvTerms('');
      setTab('services');
      showToast('Yangi xizmat katalogga qo‘shildi!', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'services');
    } finally {
      setCreating(false);
    }
  };

  const toggleServiceVisibility = async (srv: ServiceListing) => {
    try {
      await updateDoc(doc(db, 'services', srv.id), {
        status: srv.status === 'active' ? 'hidden' : 'active',
        updatedAt: serverTimestamp(),
      });
      await refreshLiveServices();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `services/${srv.id}`);
    }
  };

  const handleDeleteService = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'services', id));
      await refreshLiveServices();
      showToast('Xizmat o‘chirildi.', 'info');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `services/${id}`);
    }
  };

  const handleBookingStatus = async (bookingId: string, nextStatus: BookingStatus) => {
    try {
      await updateDoc(doc(db, 'bookings', bookingId), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      showToast('Buyurtma holati yangilandi.', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${bookingId}`);
    }
  };

  const sidebar: { id: SpTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'bookings', label: 'Buyurtmalar', icon: ClipboardList },
    { id: 'services', label: 'Xizmatlarim', icon: Wrench },
    { id: 'new-service', label: 'Yangi xizmat qo‘shish', icon: PlusCircle },
    { id: 'messages', label: 'Xabarlar', icon: MessageSquare },
    { id: 'earnings', label: 'Daromad', icon: BarChart3 },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-3 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-4 space-y-1">
          <div className="px-3 py-3 border-b border-zinc-200 dark:border-zinc-800 mb-2">
            <p className="text-sm font-semibold text-zinc-950 dark:text-white">
              Mutaxassis kabineti
            </p>
            <p className="text-xs text-zinc-500 truncate">
              {profile?.displayName || firebaseUser.displayName}
            </p>
          </div>
          {sidebar.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  tab === item.id
                    ? 'bg-[#A3E635] text-zinc-950'
                    : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/60'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </aside>

        <div className="lg:col-span-9 space-y-8">
          {tab === 'overview' && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50">
                  <p className="text-xs text-zinc-500">Faol xizmatlar</p>
                  <p className="font-display text-2xl font-bold mt-1 tabular-nums">
                    {myServices.filter((s) => s.status === 'active').length}
                  </p>
                </div>
                <div className="p-5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50">
                  <p className="text-xs text-zinc-500">Kiruvchi buyurtmalar</p>
                  <p className="font-display text-2xl font-bold mt-1 tabular-nums">
                    {incomingBookings.length}
                  </p>
                </div>
                <div className="p-5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50">
                  <p className="text-xs text-zinc-500">Yakunlanganlar</p>
                  <p className="font-display text-2xl font-bold text-lime-700 dark:text-[#A3E635] mt-1 tabular-nums">
                    {incomingBookings.filter((b) => b.status === 'completed').length}
                  </p>
                </div>
                <div className="p-5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50">
                  <p className="text-xs text-zinc-500">Oylik reja (namuna)</p>
                  <p className="font-mono text-lg font-bold mt-1 tabular-nums">9.6 mln</p>
                </div>
              </div>

              <div className="p-6 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50">
                <h2 className="font-display text-lg font-bold mb-4">
                  Oylik daromad dinamikasi (namuna)
                </h2>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={EARNINGS_DATA}>
                      <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.12} />
                      <XAxis dataKey="month" stroke="#71717A" fontSize={12} />
                      <YAxis
                        stroke="#71717A"
                        fontSize={11}
                        tickFormatter={(v) => `${Math.round(v / 1000000)}M`}
                      />
                      <Tooltip
                        formatter={(val: unknown) => formatUzs(Number(val))}
                        contentStyle={{
                          backgroundColor: '#18181B',
                          borderColor: '#27272A',
                          color: '#F4F4F5',
                        }}
                      />
                      <Bar dataKey="sum" fill="#A3E635" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}

          {tab === 'bookings' && (
            <div className="space-y-4">
              <h1 className="font-display text-2xl font-bold">Kiruvchi buyurtmalar</h1>
              {incomingBookings.length === 0 ? (
                <p className="p-10 border border-zinc-200 dark:border-zinc-800 text-center text-sm text-zinc-500">
                  Hozircha sizga biriktirilgan buyurtmalar yo‘q.
                </p>
              ) : (
                <div className="space-y-3">
                  {incomingBookings.map((bk) => {
                    const st = BOOKING_STATUS_LABELS[bk.status] || BOOKING_STATUS_LABELS.new;
                    return (
                      <div
                        key={bk.id}
                        className="p-5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 space-y-3"
                      >
                        <div className="flex flex-wrap justify-between gap-2">
                          <div>
                            <p className="font-mono text-xs text-zinc-500">{bk.orderCode}</p>
                            <h3 className="font-semibold text-base">{bk.serviceTitle}</h3>
                            <p className="text-xs text-zinc-500">
                              {bk.customerName} · {bk.city}, {bk.address}
                            </p>
                          </div>
                          <span className={`text-xs font-semibold ${st.tone}`}>{st.uz}</span>
                        </div>
                        {!['completed', 'cancelled'].includes(bk.status) && (
                          <div className="flex flex-wrap gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                            {(['accepted', 'in_progress', 'completed', 'cancelled'] as BookingStatus[]).map(
                              (next) => (
                                <button
                                  key={next}
                                  onClick={() => handleBookingStatus(bk.id, next)}
                                  className="px-3 py-1.5 text-xs font-medium border border-zinc-300 dark:border-zinc-700 hover:bg-[#A3E635] hover:text-zinc-950 hover:border-[#A3E635] cursor-pointer"
                                >
                                  {BOOKING_STATUS_LABELS[next].uz}
                                </button>
                              )
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === 'services' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="font-display text-2xl font-bold">Xizmatlarim</h1>
                <button
                  onClick={() => setTab('new-service')}
                  className="px-4 py-2 text-xs font-semibold bg-[#A3E635] text-zinc-950 cursor-pointer"
                >
                  Yangi xizmat qo‘shish
                </button>
              </div>
              {myServices.length === 0 ? (
                <p className="p-10 border border-zinc-200 dark:border-zinc-800 text-center text-sm text-zinc-500">
                  Hozircha e’lonlaringiz yo‘q. Birinchi xizmatingizni qo‘shing.
                </p>
              ) : (
                <div className="space-y-3">
                  {myServices.map((srv) => (
                    <div
                      key={srv.id}
                      className="p-5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <p className="text-xs text-zinc-500">
                          {srv.categorySlug} · {srv.city} · {srv.status === 'active' ? 'Faol' : 'Yashirilgan'}
                        </p>
                        <h3 className="text-base font-semibold mt-0.5">{srv.title}</h3>
                        <p className="font-mono text-sm font-semibold text-lime-700 dark:text-[#A3E635] mt-1 tabular-nums">
                          {formatUzs(srv.price)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => toggleServiceVisibility(srv)}
                          className="p-2 border border-zinc-300 dark:border-zinc-700 cursor-pointer"
                          title="Ko‘rinishini o‘zgartirish"
                        >
                          {srv.status === 'active' ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          onClick={() => handleDeleteService(srv.id)}
                          className="p-2 border border-rose-300 dark:border-rose-800 text-rose-500 cursor-pointer"
                          title="O‘chirish"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'new-service' && (
            <form
              onSubmit={handleCreateService}
              className="p-6 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 space-y-4 max-w-2xl"
            >
              <h1 className="font-display text-2xl font-bold">Yangi xizmat qo‘shish</h1>
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1">Xizmat nomi</label>
                <input
                  required
                  value={srvTitle}
                  onChange={(e) => setSrvTitle(e.target.value)}
                  placeholder="Masalan: Konditsioner o‘rnatish va tozalash"
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 mb-1">Kategoriya</label>
                  <select
                    value={srvCat}
                    onChange={(e) => setSrvCat(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 cursor-pointer"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.titleUz}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 mb-1">Hudud</label>
                  <select
                    value={srvCity}
                    onChange={(e) => setSrvCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 cursor-pointer"
                  >
                    {UZBEK_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 mb-1">Narx (so‘m)</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={srvPrice}
                    onChange={(e) => setSrvPrice(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 font-mono text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 mb-1">Narx turi</label>
                  <select
                    value={srvPriceType}
                    onChange={(e) =>
                      setSrvPriceType(e.target.value as 'fixed' | 'hourly' | 'negotiable')
                    }
                    className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 cursor-pointer"
                  >
                    <option value="fixed">Qat’iy narx</option>
                    <option value="hourly">Soatbay</option>
                    <option value="negotiable">Kelishuv asosida</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1">Tavsif</label>
                <textarea
                  rows={4}
                  required
                  value={srvDesc}
                  onChange={(e) => setSrvDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-500 mb-1">
                  Qo‘shimcha shartlar (ixtiyoriy)
                </label>
                <input
                  value={srvTerms}
                  onChange={(e) => setSrvTerms(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950"
                />
              </div>
              <button
                type="submit"
                disabled={creating}
                className="px-6 py-3 text-sm font-semibold bg-[#A3E635] text-zinc-950 cursor-pointer disabled:opacity-50"
              >
                {creating ? 'Saqlanmoqda...' : 'Xizmatni joylashtirish'}
              </button>
            </form>
          )}

          {tab === 'messages' && <ChatPanel mode="specialist" />}

          {tab === 'earnings' && (
            <div className="p-6 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 space-y-5">
              <h1 className="font-display text-2xl font-bold">Daromad va statistika</h1>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={EARNINGS_DATA}>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.12} />
                    <XAxis dataKey="month" stroke="#71717A" fontSize={12} />
                    <YAxis
                      stroke="#71717A"
                      fontSize={11}
                      tickFormatter={(v) => `${Math.round(v / 1000000)}M`}
                    />
                    <Tooltip
                      formatter={(val: unknown) => formatUzs(Number(val))}
                      contentStyle={{ backgroundColor: '#18181B', borderColor: '#27272A' }}
                    />
                    <Bar dataKey="sum" fill="#A3E635" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="text-xs text-zinc-500">
                Yuqoridagi oylik grafik namuna ko‘rinishida ko‘rsatilgan. Real buyurtmalar yakunlangach komissiya hisoboti avtomatik shakllanadi.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
