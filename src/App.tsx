import React, { useState, useEffect } from 'react';
import { BackgroundEffects } from './components/BackgroundEffects';
import { LetterScene } from './components/LetterScene';
import { DniModal } from './components/DniModal';
import { CorporateInvitation } from './components/CorporateInvitation';
import { ExpiredGreetingModal } from './components/ExpiredGreetingModal';
import { AudioPlayer } from './components/AudioPlayer';
import { LanguageSelector } from './components/LanguageSelector';
import { AdminDashboard } from './components/AdminDashboard';
import { HistoryPage } from './components/HistoryPage';
import { Shield } from 'lucide-react';
import { Guest } from './services/api';
import { AppRoute, getCurrentRoute, navigate } from './utils/navigation';
import { isRsvpExpired } from './utils/dateValidation';
import { useLanguage } from './locales/LanguageContext';

export const App: React.FC = () => {
  const { t } = useLanguage();
  // Current Route strictly from URL pathname ('home' | 'admin' | 'history')
  const [currentRoute, setCurrentRoute] = useState<AppRoute>(() => getCurrentRoute());

  // Dynamic document title based on route & active locale
  useEffect(() => {
    let title = t.common.pageTitle;
    if (currentRoute === 'history') {
      title = t.common.historyPageTitle;
    } else if (currentRoute === 'admin') {
      title = t.common.adminPageTitle;
    }
    document.title = title;
  }, [currentRoute, t]);

  // 3D Letter & Invitation State (Home View)
  const [isOpen, setIsOpen] = useState(false);
  const [openStage, setOpenStage] = useState(0); // 0: closed, 1: seal dissolving, 2: cards shown
  const [isDniModalOpen, setIsDniModalOpen] = useState(false);
  const [isExpiredModalOpen, setIsExpiredModalOpen] = useState(false);
  const [currentGuest, setCurrentGuest] = useState<Guest | null>(null);

  // Sync state on browser URL navigation (popstate: back/forward buttons, pushState events)
  useEffect(() => {
    const handlePopState = () => {
      setCurrentRoute(getCurrentRoute());
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // ---------------------------------------------------------------------------
  // ROUTE 1: /admin -> Central Administration Panel (Password Protected)
  // ---------------------------------------------------------------------------
  if (currentRoute === 'admin') {
    return <AdminDashboard onClose={() => navigate('home')} />;
  }

  // ---------------------------------------------------------------------------
  // ROUTE 2: /history -> History Page (Free Access)
  // ---------------------------------------------------------------------------
  if (currentRoute === 'history') {
    return <HistoryPage onBackToHome={() => navigate('home')} />;
  }

  // ---------------------------------------------------------------------------
  // ROUTE 3: / (Home) -> 3D Interactive Letter & Invitation (Free Access)
  // ---------------------------------------------------------------------------
  const handleOpenTrigger = () => {
    // Deadline validation: RSVPs accepted until Nov 18, 2026 24:00 hours
    // Starting Nov 19, 2026, DNI verification is disabled and letter does not open
    if (isRsvpExpired()) {
      setIsExpiredModalOpen(true);
      return;
    }

    if (isOpen && currentGuest) {
      setOpenStage(2);
    } else {
      setIsDniModalOpen(true);
    }
  };

  const handleGuestVerified = (guest: Guest) => {
    setCurrentGuest(guest);
    setIsDniModalOpen(false);
    startCinematicOpeningSequence();
  };

  const startCinematicOpeningSequence = () => {
    setOpenStage(1);
    setTimeout(() => {
      setOpenStage(2);
      setIsOpen(true);
    }, 750);
  };

  const handleCloseToEnvelope = () => {
    setOpenStage(0);
    setIsOpen(false);
  };

  const handleUpdateGuest = (updated: Guest) => {
    setCurrentGuest(updated);
  };

  return (
    <main className="relative w-screen h-screen bg-[#FEF8ED] text-[#18181B] overflow-hidden font-sans">
      {/* Floating Language Switcher (ES | EN) */}
      <LanguageSelector className="fixed top-3 left-3 sm:top-5 sm:left-5 z-40 pointer-events-auto" />

      {/* Background Music Player with Autoplay & Floating Controller */}
      <AudioPlayer />

      {/* Ambient Visual Background Effects */}
      <BackgroundEffects />

      {/* Main 3D Interactive Letter Scene */}
      <LetterScene
        isOpen={isOpen}
        openStage={openStage}
        onOpenTrigger={handleOpenTrigger}
        guest={currentGuest}
      />

      {/* DNI Identification Modal */}
      <DniModal
        isOpen={isDniModalOpen}
        onClose={() => setIsDniModalOpen(false)}
        onGuestVerified={handleGuestVerified}
      />

      {/* Holiday Greeting Modal when RSVP period has expired (From Nov 19, 2026) */}
      <ExpiredGreetingModal
        isOpen={isExpiredModalOpen}
        onClose={() => setIsExpiredModalOpen(false)}
      />

      {/* 2-Card View: Card 1 (Guest & RSVP) + Card 2 (Song Requests & Info) */}
      {openStage === 2 && currentGuest && (
        <CorporateInvitation
          guest={currentGuest}
          onUpdateGuest={handleUpdateGuest}
          onCloseToEnvelope={handleCloseToEnvelope}
        />
      )}

      {/* Admin Access Button on Home Letter Page */}
      <div className="fixed bottom-3 left-3 sm:bottom-4 sm:left-4 z-30 pointer-events-auto">
        <button
          type="button"
          onClick={() => navigate('admin')}
          className="group flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/70 hover:bg-white text-zinc-400 hover:text-[#AE3738] border border-zinc-200/80 hover:border-[#AE3738]/40 backdrop-blur-md shadow-xs hover:shadow-sm transition-all cursor-pointer text-[10px] font-bold"
          title="Acceso al Panel de Administración"
          aria-label="Acceso al Panel de Administración"
        >
          <Shield className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
          <span className="hidden sm:inline">Admin</span>
        </button>
      </div>
    </main>
  );
};

export default App;
