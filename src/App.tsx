/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { AppProvider, useApp } from './contexts/AppContext';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { ToastContainer } from './components/ui/ToastContainer';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { BookingModal } from './components/booking/BookingModal';
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { SpecialistsPage } from './pages/SpecialistsPage';
import { SpecialistProfilePage } from './pages/SpecialistProfilePage';
import { AiAssistantPage } from './pages/AiAssistantPage';
import { MapPage } from './pages/MapPage';
import { PricingPage } from './pages/PricingPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { ContactPage } from './pages/ContactPage';
import { AuthPage } from './pages/AuthPage';
import { CustomerDashboard } from './pages/CustomerDashboard';
import { SpecialistDashboard } from './pages/SpecialistDashboard';
import { AdminDashboard } from './pages/AdminDashboard';

function RouterView() {
  const { route } = useApp();

  const renderPage = () => {
    switch (route.path) {
      case '/':
        return <HomePage />;
      case '/services':
        return <ServicesPage />;
      case '/categories':
        return <CategoriesPage />;
      case '/specialists':
        return <SpecialistsPage />;
      case '/specialist':
        return <SpecialistProfilePage />;
      case '/ai-assistant':
        return <AiAssistantPage />;
      case '/map':
        return <MapPage />;
      case '/pricing':
        return <PricingPage />;
      case '/how-it-works':
        return <HowItWorksPage />;
      case '/contact':
        return <ContactPage />;
      case '/login':
        return <AuthPage mode="login" />;
      case '/register':
        return <AuthPage mode="register" />;
      case '/customer':
        return <CustomerDashboard />;
      case '/specialist-panel':
        return <SpecialistDashboard />;
      case '/admin':
        return <AdminDashboard />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 dark:bg-[#09090B] text-zinc-900 dark:text-zinc-100 transition-colors duration-200">
      <Navbar />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${route.path}-${route.param || ''}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <BookingModal />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <AppProvider>
          <RouterView />
        </AppProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
