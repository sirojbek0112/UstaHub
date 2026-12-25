import { ArrowRight } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { FAQ_ITEMS } from '../data/demoData';

export function HowItWorksPage() {
  const { navigate } = useApp();

  const steps = [
    {
      num: '01.',
      title: 'Muammoingizni aniqlang',
      desc: 'Katalogdan kerakli xizmatni tanlang yoki Gemini AI yordamchisiga vazifani oddiy so‘zlar bilan yozib, tayyor tavsiya oling.',
    },
    {
      num: '02.',
      title: 'Mutaxassislarni solishtiring',
      desc: 'Reyting, tajriba, tasdiqlangan profil, portfolio ishlari va boshlang‘ich narxlarni ko‘rib eng mos ustani tanlang.',
    },
    {
      num: '03.',
      title: 'Buyurtma bering va kelishing',
      desc: '6 bosqichli qulay forma orqali sana, manzil va narx taklifingizni yuboring. Real vaqt rejimidagi chat orqali barcha tafsilotlarni muhokama qiling.',
    },
    {
      num: '04.',
      title: 'Natijani tekshiring va baholang',
      desc: 'Ish yakunlangach, faqat haqiqiy buyurtma egalari sharh qoldirib, boshqa mijozlarga to‘g‘ri tanlov qilishda yordam beradi.',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
          UstaHub qanday ishlaydi?
        </h1>
        <p className="text-base text-zinc-600 dark:text-zinc-400 mt-3 max-w-2xl leading-relaxed">
          Har bir buyurtma shaffof, tez va ishonchli o‘tishi uchun yaratilgan 4 qadamli jarayon.
        </p>
      </div>

      <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-t border-b border-zinc-200 dark:border-zinc-800">
        {steps.map((s) => (
          <div key={s.num} className="py-8 grid grid-cols-1 sm:grid-cols-12 gap-4">
            <span className="sm:col-span-2 font-mono text-lg font-bold text-lime-700 dark:text-[#A3E635] tabular-nums">
              {s.num}
            </span>
            <div className="sm:col-span-10">
              <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-white">
                {s.title}
              </h2>
              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed">
                {s.desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => navigate('/specialists')}
          className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#A3E635] text-zinc-950 hover:bg-[#BEF264] cursor-pointer"
        >
          Mutaxassis topish
          <ArrowRight className="w-4 h-4" />
        </button>
        <button
          onClick={() => navigate('/ai-assistant')}
          className="px-6 py-3 text-sm font-semibold border border-zinc-300 dark:border-zinc-700 cursor-pointer"
        >
          AI Yordamchidan so‘rash
        </button>
      </div>

      <div className="pt-6 space-y-6">
        <h2 className="font-display text-2xl font-bold text-zinc-950 dark:text-white">
          Ko‘p beriladigan savollar
        </h2>
        <div className="space-y-4">
          {FAQ_ITEMS.map((item) => (
            <div
              key={item.id}
              className="p-5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40"
            >
              <h3 className="text-sm font-semibold text-zinc-950 dark:text-white">
                {item.question}
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
                {item.answer}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
