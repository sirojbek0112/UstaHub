import { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Users,
  ClipboardList,
  MessageSquareWarning,
  Mail,
  LayoutDashboard,
} from 'lucide-react';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { db } from '../lib/firebase';
import { useApp } from '../contexts/AppContext';
import { BOOKING_STATUS_LABELS, formatUzs } from '../lib/i18n';
import type { BookingRecord, ComplaintRecord, UserProfile } from '../types';

type AdminTab = 'overview' | 'users' | 'bookings' | 'complaints' | 'messages';

const GROWTH_DATA = [
  { month: 'Iyl', orders: 120 },
  { month: 'Avg', orders: 185 },
  { month: 'Sen', orders: 240 },
  { month: 'Okt', orders: 310 },
  { month: 'Noy', orders: 390 },
  { month: 'Dek', orders: 465 },
];

interface ContactMsg {
  id: string;
  name: string;
  phoneOrEmail: string;
  subject: string;
  message: string;
}

export function AdminDashboard() {
  const { isAdmin, navigate, showToast } = useApp();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);
  const [contactMsgs, setContactMsgs] = useState<ContactMsg[]>([]);

  useEffect(() => {
    if (!isAdmin) return;
    const loadAll = async () => {
      try {
        const [uSnap, bSnap, cSnap, mSnap] = await Promise.all([
          getDocs(query(collection(db, 'users'), limit(50))),
          getDocs(query(collection(db, 'bookings'), limit(50))),
          getDocs(query(collection(db, 'complaints'), limit(30))),
          getDocs(query(collection(db, 'contact_messages'), limit(30))),
        ]);
        setUsers(uSnap.docs.map((d) => d.data() as UserProfile));
        setBookings(
          bSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BookingRecord, 'id'>) }))
        );
        setComplaints(
          cSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ComplaintRecord, 'id'>) }))
        );
        setContactMsgs(
          mSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ContactMsg, 'id'>) }))
        );
      } catch (err) {
        console.warn('Admin fetch error:', err);
      }
    };
    loadAll();
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <ShieldCheck className="w-10 h-10 text-rose-500 mx-auto" />
        <h1 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
          Ruxsat berilmagan
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Admin panelga faqat tasdiqlangan administrator hisobi bilan kirish mumkin.
        </p>
        <button
          onClick={() => navigate('/')}
          className="px-6 py-2.5 text-sm font-semibold bg-[#A3E635] text-zinc-950 cursor-pointer"
        >
          Bosh sahifaga qaytish
        </button>
      </div>
    );
  }

  const toggleBlock = async (u: UserProfile) => {
    try {
      const next = !u.isBlocked;
      await updateDoc(doc(db, 'users', u.uid), {
        isBlocked: next,
        updatedAt: serverTimestamp(),
      });
      setUsers((prev) => prev.map((x) => (x.uid === u.uid ? { ...x, isBlocked: next } : x)));
      showToast(next ? 'Foydalanuvchi bloklandi.' : 'Blokdan chiqarildi.', 'info');
    } catch {
      showToast('Amalni bajarib bo‘lmadi.', 'error');
    }
  };

  const resolveComplaint = async (id: string) => {
    try {
      await updateDoc(doc(db, 'complaints', id), {
        status: 'resolved',
        updatedAt: serverTimestamp(),
      });
      setComplaints((prev) => prev.map((c) => (c.id === id ? { ...c, status: 'resolved' } : c)));
      showToast('Shikoyat yopildi.', 'success');
    } catch {
      showToast('Yangilab bo‘lmadi.', 'error');
    }
  };

  const totalVolume = bookings.reduce((acc, b) => acc + (Number(b.proposedPrice) || 0), 0);
  const commissionEst = Math.round(totalVolume * 0.05);

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'users', label: 'Foydalanuvchilar', icon: Users },
    { id: 'bookings', label: 'Buyurtmalar', icon: ClipboardList },
    { id: 'complaints', label: 'Shikoyatlar', icon: MessageSquareWarning },
    { id: 'messages', label: 'Murojaatlar', icon: Mail },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-3 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-4 space-y-1">
          <div className="px-3 py-3 border-b border-zinc-200 dark:border-zinc-800 mb-2">
            <p className="text-sm font-bold text-zinc-950 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-lime-600 dark:text-[#A3E635]" />
              Admin Panel
            </p>
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium cursor-pointer ${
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
                  <p className="text-xs text-zinc-500">Foydalanuvchilar</p>
                  <p className="font-display text-2xl font-bold mt-1 tabular-nums">{users.length}</p>
                </div>
                <div className="p-5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50">
                  <p className="text-xs text-zinc-500">Jami buyurtmalar</p>
                  <p className="font-display text-2xl font-bold mt-1 tabular-nums">{bookings.length}</p>
                </div>
                <div className="p-5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50">
                  <p className="text-xs text-zinc-500">Taxminiy komissiya (5%)</p>
                  <p className="font-mono text-base font-bold text-lime-700 dark:text-[#A3E635] mt-1 tabular-nums">
                    {formatUzs(commissionEst)}
                  </p>
                </div>
                <div className="p-5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50">
                  <p className="text-xs text-zinc-500">Ochiq shikoyatlar</p>
                  <p className="font-display text-2xl font-bold mt-1 tabular-nums">
                    {complaints.filter((c) => c.status !== 'resolved').length}
                  </p>
                </div>
              </div>

              <div className="p-6 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50">
                <h2 className="font-display text-lg font-bold mb-4">Oylik buyurtmalar o‘sishi</h2>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={GROWTH_DATA}>
                      <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.12} />
                      <XAxis dataKey="month" stroke="#71717A" fontSize={12} />
                      <YAxis stroke="#71717A" fontSize={11} />
                      <Tooltip contentStyle={{ backgroundColor: '#18181B', borderColor: '#27272A' }} />
                      <Area
                        type="monotone"
                        dataKey="orders"
                        stroke="#A3E635"
                        fill="#A3E635"
                        fillOpacity={0.18}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}

          {tab === 'users' && (
            <div className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="border-b border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500">
                  <tr>
                    <th className="px-4 py-3">Ism</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Rol</th>
                    <th className="px-4 py-3">Holat</th>
                    <th className="px-4 py-3 text-right">Amal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {users.map((u) => (
                    <tr key={u.uid}>
                      <td className="px-4 py-3 font-medium">{u.displayName}</td>
                      <td className="px-4 py-3 text-zinc-500">{u.email}</td>
                      <td className="px-4 py-3 capitalize">{u.role}</td>
                      <td className="px-4 py-3">
                        {u.isBlocked ? 'Bloklangan' : 'Faol'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => toggleBlock(u)}
                          className="text-xs font-semibold text-lime-700 dark:text-[#A3E635] hover:underline cursor-pointer"
                        >
                          {u.isBlocked ? 'Blokdan chiqarish' : 'Bloklash'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'bookings' && (
            <div className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="border-b border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500">
                  <tr>
                    <th className="px-4 py-3">Kod</th>
                    <th className="px-4 py-3">Xizmat</th>
                    <th className="px-4 py-3">Mijoz</th>
                    <th className="px-4 py-3">Narx</th>
                    <th className="px-4 py-3">Holat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {bookings.map((b) => (
                    <tr key={b.id}>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums">{b.orderCode}</td>
                      <td className="px-4 py-3">{b.serviceTitle}</td>
                      <td className="px-4 py-3 text-zinc-500">{b.customerName}</td>
                      <td className="px-4 py-3 font-mono tabular-nums">
                        {formatUzs(b.proposedPrice)}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold">
                        {BOOKING_STATUS_LABELS[b.status]?.uz || b.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'complaints' && (
            <div className="space-y-3">
              {complaints.length === 0 ? (
                <p className="p-8 border border-zinc-200 dark:border-zinc-800 text-center text-sm text-zinc-500">
                  Hozircha shikoyatlar yo‘q.
                </p>
              ) : (
                complaints.map((c) => (
                  <div
                    key={c.id}
                    className="p-5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 flex justify-between gap-4"
                  >
                    <div>
                      <p className="font-semibold text-sm">{c.subject}</p>
                      <p className="text-xs text-zinc-500 mt-0.5">{c.reporterName}</p>
                      <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2">{c.details}</p>
                    </div>
                    {c.status !== 'resolved' ? (
                      <button
                        onClick={() => resolveComplaint(c.id)}
                        className="h-fit px-3 py-1.5 text-xs font-semibold bg-[#A3E635] text-zinc-950 cursor-pointer"
                      >
                        Yopish
                      </button>
                    ) : (
                      <span className="text-xs text-emerald-500 font-semibold">Hal etilgan</span>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'messages' && (
            <div className="space-y-3">
              {contactMsgs.length === 0 ? (
                <p className="p-8 border border-zinc-200 dark:border-zinc-800 text-center text-sm text-zinc-500">
                  Aloqa shaklidan kelgan xabarlar yo‘q.
                </p>
              ) : (
                contactMsgs.map((m) => (
                  <div
                    key={m.id}
                    className="p-5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50"
                  >
                    <p className="font-semibold text-sm">{m.subject}</p>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      {m.name} · {m.phoneOrEmail}
                    </p>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2">{m.message}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
