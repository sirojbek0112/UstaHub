import React, { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { db } from '../lib/firebase';
import { useApp } from '../contexts/AppContext';

export function ContactPage() {
  const { showToast } = useApp();
  const [name, setName] = useState('');
  const [phoneOrEmail, setPhoneOrEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || phoneOrEmail.trim().length < 5 || message.trim().length < 5) {
      showToast('Iltimos, barcha maydonlarni to‘g‘ri to‘ldiring.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'contact_messages'), {
        name: name.trim(),
        phoneOrEmail: phoneOrEmail.trim(),
        subject: subject.trim() || 'Umumiy murojaat',
        message: message.trim(),
        createdAt: serverTimestamp(),
      });
      setSent(true);
      setName('');
      setPhoneOrEmail('');
      setSubject('');
      setMessage('');
      showToast('Murojaatingiz yuborildi!', 'success');
    } catch {
      showToast('Xabar yuborishda xatolik yuz berdi. Qayta urinib ko‘ring.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Biz bilan bog‘lanish
            </h1>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed">
              Savollar, hamkorlik takliflari yoki shikoyatlar bo‘yicha murojaat qoldiring.
            </p>
          </div>
          <div className="space-y-4 pt-4 border-t border-zinc-200 dark:border-zinc-800 text-sm text-zinc-700 dark:text-zinc-300">
            <p className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-lime-600 dark:text-[#A3E635]" />
              Toshkent sh., Shayxontohur tumani
            </p>
            <p className="flex items-center gap-3 tabular-nums">
              <Phone className="w-4 h-4 text-lime-600 dark:text-[#A3E635]" />
              +998 71 200 45 45
            </p>
            <p className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-lime-600 dark:text-[#A3E635]" />
              support@ustahub.uz
            </p>
          </div>
        </div>

        <div className="lg:col-span-7">
          {sent ? (
            <div className="p-10 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-lime-600 dark:text-[#A3E635] mx-auto" />
              <h2 className="font-display text-xl font-bold text-zinc-950 dark:text-white">
                Murojaatingiz qabul qilindi
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Jamoamiz tez orada siz bilan bog‘lanadi.
              </p>
              <button
                onClick={() => setSent(false)}
                className="mt-2 px-5 py-2 text-xs font-semibold border border-zinc-300 dark:border-zinc-700 cursor-pointer"
              >
                Yana xabar yuborish
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="p-6 sm:p-8 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                  Ismingiz
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:border-lime-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                  Telefon raqam yoki email
                </label>
                <input
                  type="text"
                  required
                  value={phoneOrEmail}
                  onChange={(e) => setPhoneOrEmail(e.target.value)}
                  placeholder="+998 90 123 45 67"
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:border-lime-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                  Mavzu
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:border-lime-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                  Xabar matni
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:border-lime-500"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 text-sm font-semibold bg-[#A3E635] text-zinc-950 hover:bg-[#BEF264] disabled:opacity-50 cursor-pointer"
              >
                {submitting ? 'Yuborilmoqda...' : 'Xabarni yuborish'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
