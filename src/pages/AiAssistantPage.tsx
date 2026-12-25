import React, { useState } from 'react';
import { Send, ArrowRight, Sparkles, AlertCircle, Copy, Check } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { SpecialistCard } from '../components/specialists/SpecialistCard';

interface AiRecommendation {
  reply: string;
  recommendedCategorySlug: string;
  recommendedCategoryName: string;
  suggestedTitle: string;
  suggestedDescription: string;
  urgencyLevel: 'low' | 'medium' | 'high';
}

interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
  recommendation?: AiRecommendation;
}

const SAMPLE_PROMPTS = [
  'Oshxonadagi krandan suv oqyapti, tezroq tuzatish kerak.',
  'Kvartiramizda rozetkalar ishlamay qoldi va avtomat o‘chib ketyapti.',
  '3 xonali uyimiz ta’mirdan chiqdi, chuqur tozalash kerak.',
  'Restoran uchun Telegram buyurtma boti va sayt yaratmoqchiman.',
];

export function AiAssistantPage() {
  const { lang, specialists, navigate, openBookingModal } = useApp();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [turns, setTurns] = useState<ChatTurn[]>([]);

  const lastRecommendation = [...turns].reverse().find((t) => t.recommendation)?.recommendation;

  const matchedSpecialists = lastRecommendation?.recommendedCategorySlug
    ? specialists.filter((s) => s.categorySlug === lastRecommendation.recommendedCategorySlug)
    : [];

  const sendMessage = async (textOverride?: string) => {
    const message = (textOverride ?? input).trim();
    if (!message || loading) return;

    setError(null);
    setInput('');
    const nextHistory = turns.map((t) => ({ role: t.role, text: t.text }));
    setTurns((prev) => [...prev, { role: 'user', text: message }]);
    setLoading(true);

    try {
      const resp = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          language: lang,
          history: nextHistory.slice(-6),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setError(data?.error || 'AI xizmati bilan bog‘lanishda xatolik yuz berdi.');
        return;
      }
      setTurns((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: data.reply,
          recommendation: data as AiRecommendation,
        },
      ]);
    } catch {
      setError('Server bilan aloqa uzildi. Qayta urinib ko‘ring.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (val: string, key: string) => {
    navigator.clipboard?.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8 max-w-2xl">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white flex items-center gap-2.5">
          <Sparkles className="w-7 h-7 text-lime-600 dark:text-[#A3E635]" />
          AI Usta Yordamchisi
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-2">
          Muammoingizni oddiy so‘zlar bilan tasvirlang. Yordamchi mos kategoriya, shoshilinchlik darajasi va tayyor buyurtma tavsifini shakllantirib beradi.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Conversation Area */}
        <div className="lg:col-span-7 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 flex flex-col min-h-[500px]">
          <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[520px]">
            {turns.length === 0 ? (
              <div className="space-y-4 py-6">
                <p className="text-xs font-medium text-zinc-500">Namunaviy savollar:</p>
                <div className="grid grid-cols-1 gap-2">
                  {SAMPLE_PROMPTS.map((sample) => (
                    <button
                      key={sample}
                      onClick={() => sendMessage(sample)}
                      className="p-3.5 text-left text-sm border border-zinc-200 dark:border-zinc-800 hover:border-lime-500/70 transition-colors text-zinc-800 dark:text-zinc-200 cursor-pointer"
                    >
                      {sample}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              turns.map((turn, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${turn.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] p-4 text-sm leading-relaxed ${
                      turn.role === 'user'
                        ? 'bg-[#A3E635] text-zinc-950 font-medium'
                        : 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-900 dark:text-zinc-100'
                    }`}
                  >
                    {turn.text}
                  </div>
                </div>
              ))
            )}

            {loading && (
              <div className="p-4 text-sm text-zinc-500 bg-zinc-100 dark:bg-zinc-800/50 max-w-xs">
                Tahlil qilinmoqda...
              </div>
            )}

            {error && (
              <div className="flex items-start gap-2.5 p-4 border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 text-sm text-rose-700 dark:text-rose-300">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Muammoingizni yozing..."
              className="flex-1 px-3.5 py-2.5 text-sm border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:border-lime-500"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold bg-[#A3E635] text-zinc-950 hover:bg-[#BEF264] disabled:opacity-40 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Yuborish
            </button>
          </form>
        </div>

        {/* Structured Draft Output */}
        <aside className="lg:col-span-5 space-y-5">
          <div className="p-6 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 space-y-4">
            <h2 className="font-display text-lg font-bold text-zinc-950 dark:text-white">
              Buyurtma tavsiyasi
            </h2>
            {lastRecommendation ? (
              <div className="space-y-4 text-sm">
                <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
                  <span className="text-zinc-500">Kategoriya</span>
                  <span className="font-semibold text-lime-700 dark:text-[#A3E635]">
                    {lastRecommendation.recommendedCategoryName || 'Umumiy'}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
                  <span className="text-zinc-500">Shoshilinchlik</span>
                  <span className="font-semibold capitalize">
                    {lastRecommendation.urgencyLevel === 'high'
                      ? 'Yuqori'
                      : lastRecommendation.urgencyLevel === 'medium'
                        ? 'O‘rta'
                        : 'Past'}
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs text-zinc-500">
                    <span>Taklif sarlavha</span>
                    <button
                      onClick={() => handleCopy(lastRecommendation.suggestedTitle, 'title')}
                      className="inline-flex items-center gap-1 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                    >
                      {copiedKey === 'title' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      Nusxalash
                    </button>
                  </div>
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">
                    {lastRecommendation.suggestedTitle}
                  </p>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs text-zinc-500">
                    <span>Buyurtma tavsifi</span>
                    <button
                      onClick={() => handleCopy(lastRecommendation.suggestedDescription, 'desc')}
                      className="inline-flex items-center gap-1 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                    >
                      {copiedKey === 'desc' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      Nusxalash
                    </button>
                  </div>
                  <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {lastRecommendation.suggestedDescription}
                  </p>
                </div>
                {lastRecommendation.recommendedCategorySlug && (
                  <div className="flex flex-col gap-2 pt-2">
                    <button
                      onClick={() =>
                        navigate('/categories', lastRecommendation.recommendedCategorySlug)
                      }
                      className="w-full py-2.5 inline-flex items-center justify-center gap-1.5 text-xs font-semibold bg-[#A3E635] text-zinc-950 hover:bg-[#BEF264] cursor-pointer"
                    >
                      Mos mutaxassislarni ko‘rish
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    {matchedSpecialists[0] && (
                      <button
                        onClick={() =>
                          openBookingModal(
                            matchedSpecialists[0],
                            null,
                            lastRecommendation.suggestedDescription
                          )
                        }
                        className="w-full py-2.5 text-xs font-semibold border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                      >
                        {matchedSpecialists[0].name} bilan buyurtma boshlash
                      </button>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-zinc-500 leading-relaxed">
                Savolingizni yuborganingizdan so‘ng bu yerda mos kategoriya, tayyor sarlavha va buyurtma tavsifi chiqadi. AI sizning nomingizdan buyurtma bermaydi va narxni kafolatlamaydi.
              </p>
            )}
          </div>
        </aside>
      </div>

      {matchedSpecialists.length > 0 && (
        <section className="mt-12 pt-10 border-t border-zinc-200 dark:border-zinc-800">
          <h2 className="font-display text-2xl font-bold text-zinc-950 dark:text-white mb-6">
            Tavsiya etilgan mutaxassislar
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {matchedSpecialists.map((sp) => (
              <SpecialistCard key={sp.id} specialist={sp} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
