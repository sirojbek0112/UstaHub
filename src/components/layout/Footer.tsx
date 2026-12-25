import { useApp } from '../../contexts/AppContext';
import type { Language, RoutePath } from '../../types';

export function Footer() {
  const { navigate, lang, setLang, t } = useApp();

  const platformLinks: { label: string; path: RoutePath }[] = [
    { label: t.nav.services, path: '/services' },
    { label: t.nav.categories, path: '/categories' },
    { label: t.nav.specialists, path: '/specialists' },
    { label: t.nav.map, path: '/map' },
    { label: t.nav.aiAssistant, path: '/ai-assistant' },
  ];

  const companyLinks: { label: string; path: RoutePath }[] = [
    { label: t.nav.howItWorks, path: '/how-it-works' },
    { label: t.nav.pricing, path: '/pricing' },
    { label: t.nav.becomePro, path: '/register' },
    { label: t.nav.contact, path: '/contact' },
  ];

  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-[#09090B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <button
              onClick={() => navigate('/')}
              className="font-display text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white cursor-pointer"
            >
              Usta<span className="text-lime-600 dark:text-[#A3E635]">Hub</span>
            </button>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-sm leading-relaxed">
              O‘zbekiston bo‘ylab uy, biznes va kundalik ehtiyojlar uchun ishonchli mutaxassislar hamda xizmat ko‘rsatuvchi kompaniyalar platformasi.
            </p>
            <div className="flex items-center gap-3 pt-2">
              {(['uz', 'ru', 'en'] as Language[]).map((code) => (
                <button
                  key={code}
                  onClick={() => setLang(code)}
                  className={`text-xs font-semibold pb-0.5 transition-colors cursor-pointer ${
                    lang === code
                      ? 'text-zinc-950 dark:text-[#A3E635] border-b border-lime-600 dark:border-[#A3E635]'
                      : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  {code === 'uz' ? 'O‘zbekcha' : code === 'ru' ? 'Русский' : 'English'}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Platforma
            </h3>
            <ul className="space-y-2.5 text-sm text-zinc-600 dark:text-zinc-400">
              {platformLinks.map((link) => (
                <li key={link.path}>
                  <button
                    onClick={() => navigate(link.path)}
                    className="hover:text-zinc-950 dark:hover:text-[#A3E635] transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Kompaniya
            </h3>
            <ul className="space-y-2.5 text-sm text-zinc-600 dark:text-zinc-400">
              {companyLinks.map((link) => (
                <li key={link.path}>
                  <button
                    onClick={() => navigate(link.path)}
                    className="hover:text-zinc-950 dark:hover:text-[#A3E635] transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Bog‘lanish
            </h3>
            <div className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              <p>Toshkent, O‘zbekiston</p>
              <p className="tabular-nums">+998 71 200 45 45</p>
              <p>support@ustahub.uz</p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-zinc-200 dark:border-zinc-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-zinc-500">
          <p>© {new Date().getFullYear()} UstaHub. Barcha huquqlar himoyalangan.</p>
          <p>O‘zbekiston bozori uchun ishlab chiqilgan.</p>
        </div>
      </div>
    </footer>
  );
}
