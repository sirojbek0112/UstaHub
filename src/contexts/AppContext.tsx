import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  collection,
  query,
  where,
  getDocs,
  deleteDoc,
  addDoc,
  limit,
  orderBy,
  onSnapshot,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  testConnection,
  handleFirestoreError,
  OperationType,
  ADMIN_EMAIL,
} from '../lib/firebase';
import { translations, type Translations } from '../lib/i18n';
import type {
  BookingRecord,
  FavoriteRecord,
  Language,
  NotificationRecord,
  RoutePath,
  ServiceListing,
  Specialist,
  ThemeMode,
  UserProfile,
  UserRole,
} from '../types';
import { DEMO_SERVICES, DEMO_SPECIALISTS } from '../data/demoData';

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface RouteState {
  path: RoutePath;
  param?: string;
}

interface AppContextValue {
  // Navigation
  route: RouteState;
  navigate: (path: RoutePath, param?: string) => void;

  // Theme & Language
  theme: ThemeMode;
  toggleTheme: () => void;
  lang: Language;
  setLang: (lang: Language) => void;
  t: Translations;

  // Auth & Profile
  firebaseUser: FirebaseUser | null;
  profile: UserProfile | null;
  authReady: boolean;
  isAdmin: boolean;
  signInWithGoogle: (intendedRole?: Exclude<UserRole, 'admin'>) => Promise<void>;
  logout: () => Promise<void>;
  updateProfileData: (data: Partial<Pick<UserProfile, 'displayName' | 'phone' | 'city' | 'address' | 'bio' | 'profession'>>) => Promise<void>;

  // Search carry-over
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  searchCity: string;
  setSearchCity: (c: string) => void;

  // Live & merged catalog data
  specialists: Specialist[];
  services: ServiceListing[];
  refreshLiveServices: () => Promise<void>;

  // Favorites
  favorites: FavoriteRecord[];
  toggleFavorite: (specialist: Specialist) => Promise<void>;
  isFavorite: (specialistId: string) => boolean;

  // Notifications
  notifications: NotificationRecord[];
  unreadNotifCount: number;
  markNotificationRead: (id: string) => Promise<void>;

  // Booking draft modal
  bookingModalSpecialist: Specialist | null;
  bookingModalService: ServiceListing | null;
  bookingDraftNote: string;
  openBookingModal: (specialist: Specialist, service?: ServiceListing | null, draftNote?: string) => void;
  closeBookingModal: () => void;

  // Active Chat launch
  chatTargetSpecialist: Specialist | null;
  startChatWithSpecialist: (specialist: Specialist) => void;
  clearChatTarget: () => void;

  // Toast
  toasts: ToastItem[];
  showToast: (message: string, type?: ToastItem['type']) => void;
  dismissToast: (id: string) => void;

  // Create booking
  createBooking: (payload: Omit<BookingRecord, 'id' | 'orderCode' | 'customerUid' | 'customerName' | 'status' | 'createdAt' | 'updatedAt'>) => Promise<string>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<RouteState>({ path: '/' });
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return localStorage.getItem('ustahub-theme') === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('ustahub-lang');
      if (saved === 'ru' || saved === 'en') return saved;
      return 'uz';
    } catch {
      return 'uz';
    }
  });

  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchCity, setSearchCity] = useState('');

  const [liveServices, setLiveServices] = useState<ServiceListing[]>([]);
  const [favorites, setFavorites] = useState<FavoriteRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);

  const [bookingModalSpecialist, setBookingModalSpecialist] = useState<Specialist | null>(null);
  const [bookingModalService, setBookingModalService] = useState<ServiceListing | null>(null);
  const [bookingDraftNote, setBookingDraftNote] = useState('');
  const [chatTargetSpecialist, setChatTargetSpecialist] = useState<Specialist | null>(null);

  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((message: string, type: ToastItem['type'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const navigate = useCallback((path: RoutePath, param?: string) => {
    setRoute({ path, param });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Theme sync with <html> .dark class
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('ustahub-theme', theme);
    } catch {
      // ignore storage failure
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    try {
      localStorage.setItem('ustahub-lang', next);
    } catch {
      // ignore storage failure
    }
  }, []);

  // Boot Firestore connection check
  useEffect(() => {
    testConnection();
  }, []);

  // Auth listener & profile hydration
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          const userRef = doc(db, 'users', user.uid);
          const snap = await getDoc(userRef);
          if (snap.exists()) {
            setProfile(snap.data() as UserProfile);
          } else {
            const isBootAdmin = user.email === ADMIN_EMAIL && user.emailVerified;
            const role: UserRole = isBootAdmin ? 'admin' : 'customer';
            const newProfile: UserProfile = {
              uid: user.uid,
              displayName: user.displayName || user.email?.split('@')[0] || 'Foydalanuvchi',
              email: user.email || '',
              role: role === 'admin' ? 'customer' : role, // client create rule enforces customer/specialist/company
              city: 'Toshkent',
              isBlocked: false,
            };
            if (user.emailVerified) {
              await setDoc(userRef, {
                ...newProfile,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
            }
            setProfile({ ...newProfile, role });
          }
        } catch (err) {
          console.error('Profile fetch note:', err);
          const isBootAdmin = user.email === ADMIN_EMAIL && user.emailVerified;
          setProfile({
            uid: user.uid,
            displayName: user.displayName || 'Foydalanuvchi',
            email: user.email || '',
            role: isBootAdmin ? 'admin' : 'customer',
            city: 'Toshkent',
          });
        }
      } else {
        setProfile(null);
        setFavorites([]);
        setNotifications([]);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Load live active services from Firestore (bounded)
  const refreshLiveServices = useCallback(async () => {
    try {
      const q = query(
        collection(db, 'services'),
        where('status', '==', 'active'),
        limit(30)
      );
      const snap = await getDocs(q);
      const items: ServiceListing[] = snap.docs.map((d) => {
        const data = d.data() as Omit<ServiceListing, 'id'>;
        return {
          ...data,
          id: d.id,
          specialistId: data.specialistId || data.ownerUid,
          isDemo: false,
        };
      });
      setLiveServices(items);
    } catch (err) {
      // Quietly fall back to demo catalog if offline or unconfigured
      console.warn('Live services fetch skipped:', err);
    }
  }, []);

  useEffect(() => {
    refreshLiveServices();
  }, [refreshLiveServices]);

  // Live favorites & notifications for authenticated user
  useEffect(() => {
    if (!authReady || !firebaseUser) return;
    const uid = firebaseUser.uid;
    const favQ = query(collection(db, 'favorites'), where('userUid', '==', uid), limit(50));
    const unsubFav = onSnapshot(
      favQ,
      (snap) => {
        setFavorites(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FavoriteRecord, 'id'>) }))
        );
      },
      (err) => {
        console.warn('Favorites listener error:', err);
      }
    );

    const notifQ = query(
      collection(db, 'notifications'),
      where('recipientUid', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const unsubNotif = onSnapshot(
      notifQ,
      (snap) => {
        setNotifications(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<NotificationRecord, 'id'>) }))
        );
      },
      (err) => {
        console.warn('Notifications listener error:', err);
      }
    );

    return () => {
      unsubFav();
      unsubNotif();
    };
  }, [authReady, firebaseUser]);

  const isAdmin = useMemo(() => {
    if (!firebaseUser) return false;
    return (
      (firebaseUser.email === ADMIN_EMAIL && firebaseUser.emailVerified) ||
      profile?.role === 'admin'
    );
  }, [firebaseUser, profile]);

  const signInWithGoogle = useCallback(
    async (intendedRole: Exclude<UserRole, 'admin'> = 'customer') => {
      try {
        const res = await signInWithPopup(auth, googleProvider);
        const user = res.user;
        const userRef = doc(db, 'users', user.uid);
        const snap = await getDoc(userRef);
        if (!snap.exists()) {
          const newDoc = {
            uid: user.uid,
            displayName: user.displayName || user.email?.split('@')[0] || 'Foydalanuvchi',
            email: user.email || '',
            role: intendedRole,
            city: 'Toshkent',
            isBlocked: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(userRef, newDoc);
          setProfile({
            uid: user.uid,
            displayName: newDoc.displayName,
            email: newDoc.email,
            role: user.email === ADMIN_EMAIL && user.emailVerified ? 'admin' : intendedRole,
            city: 'Toshkent',
            isBlocked: false,
          });
        } else {
          setProfile(snap.data() as UserProfile);
        }
        showToast('Tizimga muvaffaqiyatli kirdingiz!', 'success');
        if (user.email === ADMIN_EMAIL && user.emailVerified) {
          navigate('/admin');
        } else if (intendedRole === 'specialist' || intendedRole === 'company') {
          navigate('/specialist-panel');
        } else {
          navigate('/customer');
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Kirishda xatolik yuz berdi.';
        showToast(msg, 'error');
        throw err;
      }
    },
    [navigate, showToast]
  );

  const logout = useCallback(async () => {
    await signOut(auth);
    setProfile(null);
    navigate('/');
    showToast('Hisobdan chiqdingiz.', 'info');
  }, [navigate, showToast]);

  const updateProfileData = useCallback(
    async (
      data: Partial<
        Pick<UserProfile, 'displayName' | 'phone' | 'city' | 'address' | 'bio' | 'profession'>
      >
    ) => {
      if (!firebaseUser || !profile) {
        throw new Error('Iltimos, avval tizimga kiring.');
      }
      const userRef = doc(db, 'users', firebaseUser.uid);
      try {
        await updateDoc(userRef, {
          ...data,
          updatedAt: serverTimestamp(),
        });
        setProfile((prev) => (prev ? { ...prev, ...data } : prev));
        showToast('Profil ma’lumotlari saqlandi.', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${firebaseUser.uid}`);
      }
    },
    [firebaseUser, profile, showToast]
  );

  const isFavorite = useCallback(
    (specialistId: string) => favorites.some((f) => f.specialistId === specialistId),
    [favorites]
  );

  const toggleFavorite = useCallback(
    async (specialist: Specialist) => {
      if (!firebaseUser) {
        showToast('Sevimlilarga qo‘shish uchun avval tizimga kiring.', 'info');
        navigate('/login');
        return;
      }
      const favId = `${firebaseUser.uid}_${specialist.id}`.replace(/[^a-zA-Z0-9_-]/g, '_');
      const favRef = doc(db, 'favorites', favId);
      try {
        if (isFavorite(specialist.id)) {
          await deleteDoc(favRef);
          showToast('Sevimlilardan olib tashlandi.', 'info');
        } else {
          await setDoc(favRef, {
            userUid: firebaseUser.uid,
            specialistId: specialist.id,
            specialistName: specialist.name,
            profession: specialist.profession,
            createdAt: serverTimestamp(),
          });
          showToast(`${specialist.name} sevimlilarga qo‘shildi.`, 'success');
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `favorites/${favId}`);
      }
    },
    [firebaseUser, isFavorite, navigate, showToast]
  );

  const markNotificationRead = useCallback(async (id: string) => {
    try {
      await updateDoc(doc(db, 'notifications', id), { read: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `notifications/${id}`);
    }
  }, []);

  const openBookingModal = useCallback(
    (specialist: Specialist, service: ServiceListing | null = null, draftNote = '') => {
      setBookingModalSpecialist(specialist);
      setBookingModalService(service);
      setBookingDraftNote(draftNote);
    },
    []
  );

  const closeBookingModal = useCallback(() => {
    setBookingModalSpecialist(null);
    setBookingModalService(null);
    setBookingDraftNote('');
  }, []);

  const startChatWithSpecialist = useCallback(
    (specialist: Specialist) => {
      if (!firebaseUser) {
        showToast('Xabar yuborish uchun tizimga kiring.', 'info');
        navigate('/login');
        return;
      }
      setChatTargetSpecialist(specialist);
      navigate('/customer', 'messages');
    },
    [firebaseUser, navigate, showToast]
  );

  const clearChatTarget = useCallback(() => {
    setChatTargetSpecialist(null);
  }, []);

  const createBooking = useCallback(
    async (
      payload: Omit<
        BookingRecord,
        'id' | 'orderCode' | 'customerUid' | 'customerName' | 'status' | 'createdAt' | 'updatedAt'
      >
    ): Promise<string> => {
      if (!firebaseUser) {
        throw new Error('Buyurtma berish uchun avval tizimga kiring.');
      }
      const orderCode = `UH-${Math.floor(100000 + Math.random() * 899999)}`;
      try {
        await addDoc(collection(db, 'bookings'), {
          ...payload,
          orderCode,
          customerUid: firebaseUser.uid,
          customerName: profile?.displayName || firebaseUser.displayName || 'Mijoz',
          status: 'new',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        await addDoc(collection(db, 'notifications'), {
          recipientUid: firebaseUser.uid,
          title: `Buyurtma ${orderCode} yaratildi`,
          body: `${payload.serviceTitle} bo‘yicha so‘rovingiz ${payload.specialistName}ga yuborildi.`,
          read: false,
          type: 'booking',
          createdAt: serverTimestamp(),
        });

        showToast(`Buyurtma yaratildi: ${orderCode}`, 'success');
        return orderCode;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, 'bookings');
      }
    },
    [firebaseUser, profile, showToast]
  );

  const unreadNotifCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const mergedServices = useMemo(() => {
    return [...liveServices, ...DEMO_SERVICES];
  }, [liveServices]);

  const value: AppContextValue = {
    route,
    navigate,
    theme,
    toggleTheme,
    lang,
    setLang,
    t: translations[lang],
    firebaseUser,
    profile,
    authReady,
    isAdmin,
    signInWithGoogle,
    logout,
    updateProfileData,
    searchQuery,
    setSearchQuery,
    searchCity,
    setSearchCity,
    specialists: DEMO_SPECIALISTS,
    services: mergedServices,
    refreshLiveServices,
    favorites,
    toggleFavorite,
    isFavorite,
    notifications,
    unreadNotifCount,
    markNotificationRead,
    bookingModalSpecialist,
    bookingModalService,
    bookingDraftNote,
    openBookingModal,
    closeBookingModal,
    chatTargetSpecialist,
    startChatWithSpecialist,
    clearChatTarget,
    toasts,
    showToast,
    dismissToast,
    createBooking,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
