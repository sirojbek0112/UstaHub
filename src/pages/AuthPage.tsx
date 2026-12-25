import { useState } from 'react';
import { Briefcase, Building2, UserCheck, ShieldCheck } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import type { UserRole } from '../types';

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { signInWithGoogle, navigate } = useApp();
  const [role, setRole] = useState<Exclude<UserRole, 'admin'>>('customer');
  const [loading, setLoading] = useState(false);

  const handleAuth = async () => {
    setLoading(true);
    try {
      await signInWithGoogle(role);
    } finally {
      setLoading(false);
    }
  };

  const roles: { id: Exclude<UserRole, 'admin'>; title: string; desc: string; icon: typeof UserCheck }[] = [
    {
      id: 'customer',
      title: 'Mijoz',
      desc: 'Xizmat qidirish, buyurtma berish va sharh qoldirish.',
      icon: UserCheck,
    },
    {
      id: 'specialist',
      title: 'Mustaqil mutaxassis',
      desc: 'Xizmat e’lonlari joylashtirish va buyurtma qabul qilish.',
      icon: Briefcase,
    },
    {
      id: 'company',
      title: 'Kompaniya',
      desc: 'Jamoa sifatida buyurtmalar va mijozlarni boshqarish.',
      icon: Building2,
    },
  ];

  return (
    <div className="max-w-lg mx-auto px-4 py-16">
      <div className="p-8 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white">
            {mode === 'register' ? 'UstaHub’da ro‘yxatdan o‘tish' : 'Tizimga kirish'}
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1.5">
            Xavfsiz Google hisobi orqali bir necha soniyada kiring.
          </p>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-zinc-500">Hisob turini tanlang:</p>
          {roles.map((item) => {
            const Icon = item.icon;
            const active = role === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setRole(item.id)}
                className={`w-full p-4 border text-left flex items-start gap-3 transition-colors cursor-pointer ${
                  active
                    ? 'border-lime-500 dark:border-[#A3E635] bg-lime-50/40 dark:bg-[#A3E635]/5'
                    : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-400'
                }`}
              >
                <Icon
                  className={`w-5 h-5 mt-0.5 shrink-0 ${
                    active ? 'text-lime-600 dark:text-[#A3E635]' : 'text-zinc-400'
                  }`}
                />
                <div>
                  <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {item.title}
                  </p>
                  <p className="text-xs text-zinc-500 mt-0.5">{item.desc}</p>
                </div>
              </button>
            );
          })}
        </div>

        <button
          disabled={loading}
          onClick={handleAuth}
          className="w-full py-3.5 text-sm font-semibold bg-[#A3E635] text-zinc-950 hover:bg-[#BEF264] transition-colors disabled:opacity-50 cursor-pointer"
        >
          {loading ? 'Kirish amalga oshirilmoqda...' : 'Google bilan davom etish'}
        </button>

        <div className="pt-2 flex items-start gap-2 text-xs text-zinc-500">
          <ShieldCheck className="w-4 h-4 shrink-0 text-lime-600 dark:text-[#A3E635] mt-0.5" />
          <p>
            Admin huquqlari faqat tizim tomonidan tasdiqlangan administrator hisobiga avtomatik beriladi.
          </p>
        </div>

        <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 text-center text-xs text-zinc-500">
          {mode === 'register' ? (
            <>
              Hisobingiz bormi?{' '}
              <button
                onClick={() => navigate('/login')}
                className="font-semibold text-zinc-900 dark:text-[#A3E635] hover:underline cursor-pointer"
              >
                Kirish
              </button>
            </>
          ) : (
            <>
              Yangi foydalanuvchimisiz?{' '}
              <button
                onClick={() => navigate('/register')}
                className="font-semibold text-zinc-900 dark:text-[#A3E635] hover:underline cursor-pointer"
              >
                Ro‘yxatdan o‘tish
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
