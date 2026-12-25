import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Moon, Sun, X, User, ShieldCheck, LogOut, Globe } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import type { Language, RoutePath } from '../../types';

export function Navbar() {
  const {
    route,
    navigate,
    theme,
    toggleTheme,
    lang,
    setLang,
    t,
    firebaseUser,
    profile,
    isAdmin,
    logout,
  } = useApp();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks: { path: RoutePath; label: string }[] = [
    { path: '/services', label: t.nav.services },
    { path: '/categories', label: t.nav.categories },
    { path: '/specialists', label: t.nav.specialists },
    { path: '/map', label: t.nav.map },
    { path: '/ai-assistant', label: t.nav.aiAssistant },
  ];

  const handleNav = (path: RoutePath) => {
    navigate(path);
    setMobileOpen(false);
    setLangOpen(false);
  };

  const dashboardPath: RoutePath = isAdmin
    ? '/admin'
    : profile?.role === 'specialist' || profile?.role === 'company'
      ? '/specialist-panel'
      : '/customer';

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 ${
        scrolled
          ? 'bg-white/90 dark:bg-[#09090B]/90 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800/80'
          : 'bg-zinc-50/80 dark:bg-[#09090B]/70 backdrop-blur-sm border-b border-zinc-200/50 dark:border-zinc-800/40'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Clean single-element wordmark */}
        <button
          onClick={() => handleNav('/')}
          className="font-display text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3E635]"
        >
          Usta<span className="text-lime-600 dark:text-[#A3E635]">Hub</span>
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-zinc-600 dark:text-zinc-300">
          {navLinks.map((item) => {
            const active = route.path === item.path;
            return (
              <button
                key={item.path}
                onClick={() => handleNav(item.path)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-zinc-950 dark:text-white'
                    : 'hover:text-zinc-950 dark:hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-lime-600 dark:bg-[#A3E635]"
                    transition={{ duration: 0.2 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Compact action zone */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Language dropdown */}
          <div className="relative hidden sm:block">
            <button
              onClick={() => setLangOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 h-9 px-2.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Tilni tanlash"
            >
              <Globe className="w-3.5 h-3.5" />
              {lang.toUpperCase()}
            </button>
            <AnimatePresence>
              {langOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-1 w-28 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-lg py-1 z-50"
                >
                  {(['uz', 'ru', 'en'] as Language[]).map((code) => (
                    <button
                      key={code}
                      onClick={() => {
                        setLang(code);
                        setLangOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        lang === code
                          ? 'text-lime-700 dark:text-[#A3E635] bg-zinc-100 dark:bg-zinc-800/70'
                          : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/40'
                      }`}
                    >
                      {code === 'uz' ? 'O‘zbekcha' : code === 'ru' ? 'Русский' : 'English'}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="h-9 w-9 inline-flex items-center justify-center text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-[#A3E635] transition-colors cursor-pointer"
            aria-label={theme === 'dark' ? 'Yorug‘ rejimga o‘tish' : 'Qorong‘i rejimga o‘tish'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Primary Action */}
          {firebaseUser ? (
            <button
              onClick={() => handleNav(dashboardPath)}
              className="hidden sm:inline-flex items-center gap-2 h-9 px-4 text-xs font-semibold bg-[#A3E635] text-zinc-950 hover:bg-[#BEF264] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isAdmin ? <ShieldCheck className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
              {isAdmin ? t.nav.admin : t.nav.cabinet}
            </button>
          ) : (
            <button
              onClick={() => handleNav('/login')}
              className="hidden sm:inline-flex items-center h-9 px-4 text-xs font-semibold bg-[#A3E635] text-zinc-950 hover:bg-[#BEF264] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.login}
            </button>
          )}

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="lg:hidden h-10 w-10 inline-flex items-center justify-center text-zinc-800 dark:text-zinc-200 cursor-pointer"
            aria-label="Menyuni ochish"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0B0B0F] px-4 py-5 space-y-4"
          >
            <div className="flex flex-col space-y-1">
              {[
                { path: '/' as RoutePath, label: t.nav.home },
                ...navLinks,
                { path: '/how-it-works' as RoutePath, label: t.nav.howItWorks },
                { path: '/pricing' as RoutePath, label: t.nav.pricing },
                { path: '/contact' as RoutePath, label: t.nav.contact },
              ].map((item) => (
                <button
                  key={item.path}
                  onClick={() => handleNav(item.path)}
                  className={`text-left px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                    route.path === item.path
                      ? 'text-lime-700 dark:text-[#A3E635] bg-zinc-100 dark:bg-zinc-900'
                      : 'text-zinc-700 dark:text-zinc-300'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-1">
                {(['uz', 'ru', 'en'] as Language[]).map((code) => (
                  <button
                    key={code}
                    onClick={() => setLang(code)}
                    className={`px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                      lang === code
                        ? 'bg-zinc-900 text-white dark:bg-[#A3E635] dark:text-zinc-950'
                        : 'text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {code.toUpperCase()}
                  </button>
                ))}
              </div>
              {firebaseUser ? (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleNav(dashboardPath)}
                    className="px-4 py-2 text-xs font-semibold bg-[#A3E635] text-zinc-950 cursor-pointer"
                  >
                    {t.nav.cabinet}
                  </button>
                  <button
                    onClick={() => {
                      logout();
                      setMobileOpen(false);
                    }}
                    className="p-2 text-zinc-500 cursor-pointer"
                    aria-label="Chiqish"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => handleNav('/login')}
                  className="px-4 py-2 text-xs font-semibold bg-[#A3E635] text-zinc-950 cursor-pointer"
                >
                  {t.nav.login}
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
