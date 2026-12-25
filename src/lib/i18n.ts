import type { Language } from '../types';

export interface Translations {
  nav: {
    home: string;
    services: string;
    categories: string;
    specialists: string;
    howItWorks: string;
    becomePro: string;
    pricing: string;
    map: string;
    contact: string;
    aiAssistant: string;
    login: string;
    register: string;
    cabinet: string;
    admin: string;
    logout: string;
  };
  hero: {
    kicker: string;
    title: string;
    subtitle: string;
    servicePlaceholder: string;
    regionPlaceholder: string;
    searchBtn: string;
    allRegions: string;
  };
  sections: {
    popularCategories: string;
    popularServices: string;
    featuredSpecialists: string;
    howItWorks: string;
    whyUs: string;
    recentPortfolio: string;
    testimonials: string;
    stats: string;
    faq: string;
    ctaTitle: string;
    ctaBody: string;
    ctaButton: string;
  };
  common: {
    viewAll: string;
    viewProfile: string;
    bookNow: string;
    sendMessage: string;
    verified: string;
    available: string;
    experience: string;
    years: string;
    reviews: string;
    completedJobs: string;
    startingFrom: string;
    save: string;
    cancel: string;
    submit: string;
    close: string;
    loading: string;
    demoNote: string;
  };
}

export const translations: Record<Language, Translations> = {
  uz: {
    nav: {
      home: 'Bosh sahifa',
      services: 'Xizmatlar',
      categories: 'Kategoriyalar',
      specialists: 'Mutaxassislar',
      howItWorks: 'Qanday ishlaydi',
      becomePro: 'Mutaxassis bo‘lish',
      pricing: 'Tariflar',
      map: 'Xarita',
      contact: 'Aloqa',
      aiAssistant: 'AI Yordamchi',
      login: 'Kirish',
      register: 'Ro‘yxatdan o‘tish',
      cabinet: 'Kabinet',
      admin: 'Admin',
      logout: 'Chiqish',
    },
    hero: {
      kicker: 'O‘zbekiston bo‘ylab ishonchli xizmatlar tarmog‘i',
      title: 'Sizga kerakli mutaxassis — bir necha bosishda!',
      subtitle:
        'Uy, biznes va kundalik hayotingiz uchun ishonchli mutaxassislarni toping. Xizmat tanlang, buyurtma bering va natijadan mamnun bo‘ling.',
      servicePlaceholder: 'Qanday xizmat kerak?',
      regionPlaceholder: 'Qaysi hududda?',
      searchBtn: 'Qidirish',
      allRegions: 'Barcha hududlar',
    },
    sections: {
      popularCategories: 'Mashhur kategoriyalar',
      popularServices: 'Eng ko‘p talab qilinadigan xizmatlar',
      featuredSpecialists: 'Tavsiya etilgan mutaxassislar',
      howItWorks: 'UstaHub qanday ishlaydi?',
      whyUs: 'Nima uchun UstaHub?',
      recentPortfolio: 'Eng so‘nggi portfolio ishlari',
      testimonials: 'Mijozlar fikrlari',
      stats: 'Platforma ko‘rsatkichlari',
      faq: 'Ko‘p beriladigan savollar',
      ctaTitle: 'O‘z mahoratingizni daromadga aylantiring',
      ctaBody:
        'Mustaqil usta yoki xizmat ko‘rsatuvchi kompaniya sifatida ro‘yxatdan o‘ting va minglab mijozlar bilan bevosita ishlang.',
      ctaButton: 'Mutaxassis sifatida qo‘shilish',
    },
    common: {
      viewAll: 'Barchasini ko‘rish',
      viewProfile: 'Profilni ko‘rish',
      bookNow: 'Buyurtma berish',
      sendMessage: 'Xabar yuborish',
      verified: 'Tasdiqlangan',
      available: 'Bugun bo‘sh',
      experience: 'Tajriba',
      years: 'yil',
      reviews: 'sharh',
      completedJobs: 'bajarilgan ish',
      startingFrom: 'Dan boshlab',
      save: 'Saqlash',
      cancel: 'Bekor qilish',
      submit: 'Yuborish',
      close: 'Yopish',
      loading: 'Yuklanmoqda...',
      demoNote: 'Namuna katalog',
    },
  },
  ru: {
    nav: {
      home: 'Главная',
      services: 'Услуги',
      categories: 'Категории',
      specialists: 'Специалисты',
      howItWorks: 'Как работает',
      becomePro: 'Стать мастером',
      pricing: 'Тарифы',
      map: 'Карта',
      contact: 'Контакты',
      aiAssistant: 'AI Помощник',
      login: 'Войти',
      register: 'Регистрация',
      cabinet: 'Кабинет',
      admin: 'Админ',
      logout: 'Выйти',
    },
    hero: {
      kicker: 'Проверенная сеть мастеров по всему Узбекистану',
      title: 'Нужный специалист — в несколько кликов!',
      subtitle:
        'Находите проверенных мастеров для дома, бизнеса и повседневных задач. Выбирайте услугу, оформляйте заказ и получайте качественный результат.',
      servicePlaceholder: 'Какая услуга нужна?',
      regionPlaceholder: 'В каком регионе?',
      searchBtn: 'Найти',
      allRegions: 'Все регионы',
    },
    sections: {
      popularCategories: 'Популярные категории',
      popularServices: 'Самые востребованные услуги',
      featuredSpecialists: 'Рекомендуемые специалисты',
      howItWorks: 'Как работает UstaHub?',
      whyUs: 'Почему UstaHub?',
      recentPortfolio: 'Последние работы в портфолио',
      testimonials: 'Отзывы клиентов',
      stats: 'Показатели платформы',
      faq: 'Частые вопросы',
      ctaTitle: 'Превратите свой опыт в стабильный доход',
      ctaBody:
        'Присоединяйтесь как независимый мастер или компания и получайте прямые заказы от клиентов.',
      ctaButton: 'Стать специалистом',
    },
    common: {
      viewAll: 'Смотреть все',
      viewProfile: 'Открыть профиль',
      bookNow: 'Заказать',
      sendMessage: 'Написать',
      verified: 'Проверен',
      available: 'Свободен сегодня',
      experience: 'Опыт',
      years: 'лет',
      reviews: 'отзывов',
      completedJobs: 'выполнено',
      startingFrom: 'От',
      save: 'Сохранить',
      cancel: 'Отмена',
      submit: 'Отправить',
      close: 'Закрыть',
      loading: 'Загрузка...',
      demoNote: 'Демо-каталог',
    },
  },
  en: {
    nav: {
      home: 'Home',
      services: 'Services',
      categories: 'Categories',
      specialists: 'Specialists',
      howItWorks: 'How it works',
      becomePro: 'Become a Pro',
      pricing: 'Pricing',
      map: 'Map',
      contact: 'Contact',
      aiAssistant: 'AI Assistant',
      login: 'Sign in',
      register: 'Register',
      cabinet: 'Dashboard',
      admin: 'Admin',
      logout: 'Sign out',
    },
    hero: {
      kicker: 'Trusted local specialists across Uzbekistan',
      title: 'The right specialist — just a few clicks away!',
      subtitle:
        'Find vetted professionals for your home, business, and everyday needs. Pick a service, book seamlessly, and enjoy reliable results.',
      servicePlaceholder: 'What service do you need?',
      regionPlaceholder: 'Select city',
      searchBtn: 'Search',
      allRegions: 'All regions',
    },
    sections: {
      popularCategories: 'Popular categories',
      popularServices: 'Most requested services',
      featuredSpecialists: 'Featured specialists',
      howItWorks: 'How UstaHub works',
      whyUs: 'Why choose UstaHub?',
      recentPortfolio: 'Recent portfolio work',
      testimonials: 'Client testimonials',
      stats: 'Platform figures',
      faq: 'Frequently asked questions',
      ctaTitle: 'Turn your craft into reliable income',
      ctaBody:
        'Join as an independent specialist or service company and connect directly with customers nationwide.',
      ctaButton: 'Join as a specialist',
    },
    common: {
      viewAll: 'View all',
      viewProfile: 'View profile',
      bookNow: 'Book service',
      sendMessage: 'Message',
      verified: 'Verified',
      available: 'Available today',
      experience: 'Experience',
      years: 'yrs',
      reviews: 'reviews',
      completedJobs: 'jobs done',
      startingFrom: 'From',
      save: 'Save',
      cancel: 'Cancel',
      submit: 'Submit',
      close: 'Close',
      loading: 'Loading...',
      demoNote: 'Demo catalog',
    },
  },
};

export function formatUzs(amount: number): string {
  return new Intl.NumberFormat('uz-UZ').format(Math.round(amount)) + ' so‘m';
}

export const UZBEK_CITIES = [
  'Toshkent',
  'Samarqand',
  'Buxoro',
  'Farg‘ona',
  'Namangan',
  'Andijon',
  'Xiva',
  'Qarshi',
  'Nukus',
  'Navoiy',
] as const;

export const BOOKING_STATUS_LABELS: Record<string, { uz: string; ru: string; en: string; tone: string }> = {
  new: {
    uz: 'Yangi',
    ru: 'Новый',
    en: 'New',
    tone: 'text-sky-600 dark:text-sky-400',
  },
  reviewing: {
    uz: 'Ko‘rib chiqilmoqda',
    ru: 'На рассмотрении',
    en: 'Reviewing',
    tone: 'text-amber-600 dark:text-amber-400',
  },
  accepted: {
    uz: 'Qabul qilindi',
    ru: 'Принят',
    en: 'Accepted',
    tone: 'text-lime-700 dark:text-[#A3E635]',
  },
  in_progress: {
    uz: 'Ish jarayonida',
    ru: 'В работе',
    en: 'In progress',
    tone: 'text-indigo-600 dark:text-indigo-400',
  },
  completed: {
    uz: 'Yakunlandi',
    ru: 'Завершён',
    en: 'Completed',
    tone: 'text-emerald-600 dark:text-emerald-400',
  },
  cancelled: {
    uz: 'Bekor qilindi',
    ru: 'Отменён',
    en: 'Cancelled',
    tone: 'text-rose-600 dark:text-rose-400',
  },
};
