import React from 'react';
import { AppProvider, useApp } from './context/AppContext.tsx';
import { Header } from './components/common/Header.tsx';
import { Navbar } from './components/common/Navbar.tsx';
import { DaySkyBackground } from './components/common/DaySkyBackground.tsx';
import { StarryNightBackground } from './components/common/StarryNightBackground.tsx';
import { HomeDashboard } from './components/dashboard/HomeDashboard.tsx';
import { CameraView } from './components/camera/CameraView.tsx';
import { MissionsView } from './components/missions/MissionsView.tsx';
import { VirtualTerrarium } from './components/terrarium/VirtualTerrarium.tsx';
import { GreenZonesView } from './components/greenzones/GreenZonesView.tsx';
import { NatureJournalView } from './components/journal/NatureJournalView.tsx';
import { ProfileView } from './components/profile/ProfileView.tsx';
import { ParentDashboard } from './components/dashboard/ParentDashboard.tsx';
import { OnboardingModal } from './components/common/OnboardingModal.tsx';
import { WelcomeAuthView } from './components/auth/WelcomeAuthView.tsx';
import { CheckCircle2, Sparkles, Trophy, Award, X } from 'lucide-react';

const AppContent: React.FC = () => {
  const {
    theme,
    activeTab,
    userMode,
    notification,
    clearNotification,
    isAuthenticated,
    isGuest,
    isAuthChecking,
    showAuthModal,
    setShowAuthModal,
    authModalInitialTab,
  } = useApp();

  // Initial loading splash
  if (isAuthChecking) {
    return (
      <div
        className={`min-h-screen flex flex-col items-center justify-center p-6 bg-[#FFFDF8] dark:bg-[#081321] text-[#19342F] dark:text-white ${
          theme === 'starry' ? 'dark' : ''
        }`}
      >
        <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-[#18B981] to-[#FFD866] p-1 flex items-center justify-center text-3xl shadow-xl shadow-emerald-500/15 animate-pulse">
          🌼
        </div>
        <h2 className="mt-4 font-extrabold text-xl tracking-tight text-[#087F5B] dark:text-[#34D399]">
          Dandelion
        </h2>
        <p className="text-xs font-semibold text-[#60736E] dark:text-slate-400 mt-1">
          A little closer to nature, every day...
        </p>
      </div>
    );
  }

  // If user has not signed in and is not exploring as guest, show the complete welcome/auth experience
  if (!isAuthenticated && !isGuest) {
    return <WelcomeAuthView />;
  }

  return (
    <div className={`min-h-screen relative font-sans overflow-x-hidden ${theme === 'starry' ? 'dark' : ''}`}>
      {/* Dynamic Themed Background */}
      {theme === 'day' ? <DaySkyBackground /> : <StarryNightBackground />}

      {/* Sticky Header */}
      <Header />

      {/* Global In-App Notification Toast */}
      {notification && (
        <div className="fixed top-16 left-4 right-4 z-50 max-w-sm mx-auto animate-in slide-in-from-top-4 fade-in">
          <div
            className={`p-3.5 rounded-2xl shadow-xl backdrop-blur-xl border flex items-center justify-between gap-3 text-xs bg-[#FFFDF8] dark:bg-[#0c1a2e] ${
              notification.type === 'level'
                ? 'border-[#FFD866] text-[#19342F] dark:text-white'
                : notification.type === 'badge'
                ? 'border-[#DDD6FE] text-[#19342F] dark:text-white'
                : 'border-[#BEEBD6] text-[#19342F] dark:text-white'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="text-xl">
                {notification.type === 'level' ? '🎉' : notification.type === 'badge' ? '🏆' : '✨'}
              </span>
              <div>
                <h4 className="font-bold text-sm leading-tight text-[#19342F] dark:text-white">
                  {notification.title}
                </h4>
                <p className="text-[#60736E] dark:text-slate-300 mt-0.5">{notification.message}</p>
              </div>
            </div>
            <button
              onClick={clearNotification}
              className="p-1 rounded-lg text-[#8A9A96] hover:bg-[#F2FAF5] dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main View Router */}
      <main className="relative z-10 pt-14 overflow-x-hidden">
        {userMode === 'parent' ? (
          <ParentDashboard />
        ) : (
          <>
            {activeTab === 'home' && <HomeDashboard />}
            {activeTab === 'scan' && <CameraView />}
            {activeTab === 'tasks' && <MissionsView />}
            {activeTab === 'terrarium' && <VirtualTerrarium />}
            {activeTab === 'zones' && <GreenZonesView />}
            {activeTab === 'journal' && <NatureJournalView />}
            {activeTab === 'profile' && <ProfileView />}
          </>
        )}
      </main>

      {/* Bottom Navigation */}
      <Navbar />

      {/* Onboarding Flow for New Explorers */}
      <OnboardingModal />

      {/* In-App Authentication Dialog (e.g. when guest chooses to create permanent account) */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-lg">
            <WelcomeAuthView
              isModal={true}
              initialTab={authModalInitialTab}
              onClose={() => setShowAuthModal(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
