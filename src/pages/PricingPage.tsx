import { useState } from 'react';
import { Check, Info } from 'lucide-react';
import { PRICING_PLANS } from '../data/demoData';
import { formatUzs } from '../lib/i18n';
import { useApp } from '../contexts/AppContext';

export function PricingPage() {
  const { navigate, showToast } = useApp();
  const [yearly, setYearly] = useState(false);
  const [sandboxMsg, setSandboxMsg] = useState<string | null>(null);
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  const handleSelectPlan = async (planId: string, amount: number) => {
    if (amount === 0) {
      navigate('/register');
      return;
    }
    setLoadingPlan(planId);
    setSandboxMsg(null);
    try {
      const resp = await fetch('/api/payments/sandbox', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId,
          billingCycle: yearly ? 'yearly' : 'monthly',
          amountUzs: amount,
        }),
      });
      const data = await resp.json();
      setSandboxMsg(`${data.message} (Kod: ${data.referenceId})`);
      showToast('Sandbox adapter so‘rovi qayd etildi.', 'info');
    } catch {
      showToast('To‘lov adapteri bilan bog‘lanib bo‘lmadi.', 'error');
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="max-w-2xl mb-10">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
          Tariflar va komissiya
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-2">
          Mustaqil ustalar va xizmat ko‘rsatuvchi kompaniyalar uchun shaffof shartlar.
        </p>

        <div className="mt-6 inline-flex p-1 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          <button
            onClick={() => setYearly(false)}
            className={`px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              !yearly
                ? 'bg-[#A3E635] text-zinc-950'
                : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            Oylik
          </button>
          <button
            onClick={() => setYearly(true)}
            className={`px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              yearly
                ? 'bg-[#A3E635] text-zinc-950'
                : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            Yillik (-20%)
          </button>
        </div>
      </div>

      {sandboxMsg && (
        <div className="mb-8 p-4 border border-amber-400/60 bg-amber-50 dark:bg-amber-950/30 flex items-start gap-3 text-sm text-amber-800 dark:text-amber-200">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{sandboxMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PRICING_PLANS.map((plan) => {
          const price = yearly ? plan.yearlyPrice : plan.monthlyPrice;
          return (
            <div
              key={plan.id}
              className={`p-7 border flex flex-col ${
                plan.featured
                  ? 'border-lime-500 dark:border-[#A3E635] bg-white dark:bg-zinc-900'
                  : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50'
              }`}
            >
              <p className="text-xs text-zinc-500">{plan.audience}</p>
              <h2 className="font-display text-2xl font-bold text-zinc-950 dark:text-white mt-1">
                {plan.name}
              </h2>
              <div className="mt-5 pb-5 border-b border-zinc-200 dark:border-zinc-800">
                <p className="font-mono text-2xl font-bold text-zinc-950 dark:text-white tabular-nums">
                  {price === 0 ? 'Bepul' : formatUzs(price)}
                </p>
                <p className="text-xs text-zinc-500 mt-1 tabular-nums">
                  {price === 0 ? 'Oyiga' : 'Oyiga'} · Buyurtmadan komissiya: {plan.commissionRate}
                </p>
              </div>
              <ul className="py-6 space-y-3 text-sm text-zinc-700 dark:text-zinc-300 flex-1">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-lime-600 dark:text-[#A3E635] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
              <button
                disabled={loadingPlan === plan.id}
                onClick={() => handleSelectPlan(plan.id, price)}
                className={`w-full py-3 text-sm font-semibold transition-colors cursor-pointer ${
                  plan.featured
                    ? 'bg-[#A3E635] text-zinc-950 hover:bg-[#BEF264]'
                    : 'border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                }`}
              >
                {loadingPlan === plan.id ? 'Tekshirilmoqda...' : plan.ctaLabel}
              </button>
            </div>
          );
        })}
      </div>

      <p className="mt-8 text-xs text-zinc-500">
        Izoh: Haqiqiy Payme / Click / Uzum to‘lov shlyuzlari ulanmagan. Pullik tarif tanlanganda so‘rov faqat sandbox adapter orqali tekshiriladi va kartangizdan mablag‘ yechilmaydi.
      </p>
    </div>
  );
}
