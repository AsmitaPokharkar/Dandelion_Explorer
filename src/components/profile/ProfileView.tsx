import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import {
  Award,
  ShieldCheck,
  Cpu,
  Settings as SettingsIcon,
  Info,
  Bell,
  Edit2,
  Users,
  Check,
  Lock,
  LogOut,
  UserPlus,
} from 'lucide-react';

export const ProfileView: React.FC = () => {
  const {
    user,
    updateUser,
    progress,
    badges,
    unlockedBadgeIds,
    userMode,
    toggleUserMode,
    logout,
    isGuest,
    setShowAuthModal,
    setAuthModalInitialTab,
  } = useApp();


  const [providerStatus, setProviderStatus] = useState<any>(null);
  const [tfliteClasses, setTfliteClasses] = useState<any>(null);
  const [showTfliteModal, setShowTfliteModal] = useState(false);

  // Settings modals
  const [activeSettingsModal, setActiveSettingsModal] = useState<'privacy' | 'about' | 'notifications' | null>(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState(user?.name || 'Aarav');
  const [editAvatar, setEditAvatar] = useState(user?.avatar || '🦊');

  // Local settings toggles
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const avatarOptions = ['🦊', '🦉', '🐻', '🐰', '🦁', '🐼', '🌿', '🐝'];

  useEffect(() => {
    fetch('/api/providers')
      .then((r) => r.json())
      .then((data) => setProviderStatus(data))
      .catch((err) => console.warn('Could not fetch provider status:', err));

    fetch('/api/tflite/classes')
      .then((r) => r.json())
      .then((data) => setTfliteClasses(data))
      .catch((err) => console.warn('Could not fetch tflite classes:', err));
  }, []);

  const handleSaveProfile = () => {
    updateUser({ name: editName.trim() || 'Aarav', avatar: editAvatar });
    setIsEditingProfile(false);
  };

  return (
    <div className="max-w-xl mx-auto w-full px-4 pt-1 pb-24 space-y-4">
      {/* 1. Child Profile Card */}
      <div className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 rounded-[24px] p-5 sm:p-6 border border-[#E2F0EA] dark:border-[#1e324d] shadow-[0_8px_30px_rgb(24,185,129,0.05)] space-y-4 text-center relative overflow-hidden">
        <button
          onClick={() => setIsEditingProfile(!isEditingProfile)}
          className="absolute top-4 right-4 p-2 rounded-xl bg-[#F2FAF5] hover:bg-[#DDF7EC] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#60736E] dark:text-slate-300 transition cursor-pointer border border-[#E2F0EA] dark:border-slate-700"
          title="Edit Profile"
        >
          <Edit2 className="w-3.5 h-3.5" />
        </button>

        {isEditingProfile ? (
          <div className="space-y-3 pt-2">
            <h3 className="font-bold text-sm text-[#19342F] dark:text-white">Choose Avatar</h3>
            <div className="flex justify-center gap-2 flex-wrap">
              {avatarOptions.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => setEditAvatar(emoji)}
                  className={`w-11 h-11 rounded-2xl text-2xl flex items-center justify-center transition cursor-pointer ${
                    editAvatar === emoji
                      ? 'bg-[#DDF7EC] border-2 border-[#18B981] scale-105 shadow-xs'
                      : 'bg-[#F2FAF5] dark:bg-slate-800 border border-[#E2F0EA] dark:border-slate-700'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>

            <div className="space-y-1 text-left max-w-xs mx-auto">
              <label className="text-[11px] font-semibold text-[#60736E] block">Explorer Name</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-[#E2F0EA] dark:border-slate-700 text-sm font-semibold text-[#19342F] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#18B981]"
              />
            </div>

            <div className="flex justify-center gap-2 pt-2">
              <button
                onClick={handleSaveProfile}
                className="px-4 py-2 rounded-xl bg-[#18B981] hover:bg-[#087F5B] text-white font-bold text-xs flex items-center gap-1 shadow-xs cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Save</span>
              </button>
              <button
                onClick={() => setIsEditingProfile(false)}
                className="px-3 py-2 rounded-xl bg-[#F2FAF5] dark:bg-slate-700 text-[#60736E] dark:text-slate-300 font-semibold text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="relative w-18 h-18 mx-auto rounded-full bg-[#DDF7EC] border-2 border-[#BEEBD6] p-1 shadow-xs flex items-center justify-center text-3xl">
              {user?.avatar || '🦊'}
              <span className="absolute -bottom-1 -right-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#18B981] text-white shadow-xs">
                L{progress?.level ?? 4}
              </span>
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#19342F] dark:text-white">
                {user?.name || 'Aarav'}
              </h2>
              <p className="text-xs text-[#087F5B] dark:text-emerald-400 font-semibold mt-0.5">
                Junior Naturalist • Field Researcher
              </p>
            </div>

            {/* Quick stats pills */}
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#E2F0EA] dark:border-slate-800 text-xs">
              <div className="p-2 rounded-xl bg-[#F2FAF5] dark:bg-slate-800/50">
                <span className="text-[10px] font-medium text-[#8A9A96] block">Experience</span>
                <span className="font-bold text-[#19342F] dark:text-white">{progress?.xp ?? 340} XP</span>
              </div>
              <div className="p-2 rounded-xl bg-[#F2FAF5] dark:bg-slate-800/50">
                <span className="text-[10px] font-medium text-[#8A9A96] block">Discoveries</span>
                <span className="font-bold text-[#087F5B] dark:text-emerald-400">{progress?.discoveriesCount ?? 12}</span>
              </div>
              <div className="p-2 rounded-xl bg-[#F2FAF5] dark:bg-slate-800/50">
                <span className="text-[10px] font-medium text-[#8A9A96] block">Daily Streak</span>
                <span className="font-bold text-[#D97706] dark:text-amber-400">{progress?.streak ?? 7} Days</span>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Account & Session Management Card */}
      <div className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 rounded-[24px] p-4 sm:p-5 border border-[#E2F0EA] dark:border-[#1e324d] shadow-[0_8px_30px_rgb(24,185,129,0.05)]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#DDF7EC] dark:bg-emerald-950/60 text-[#087F5B] dark:text-emerald-400 flex items-center justify-center text-lg font-bold border border-[#BEEBD6] dark:border-emerald-800/60 shrink-0">
              {isGuest ? '🌱' : '🌿'}
            </div>
            <div className="text-left">
              <h3 className="font-bold text-sm text-[#19342F] dark:text-white">
                {isGuest ? 'Guest Explorer' : user?.name || 'Naturalist Account'}
              </h3>
              <p className="text-[11px] text-[#60736E] dark:text-slate-400">
                {isGuest
                  ? 'Unregistered guest session'
                  : user?.email || 'Active verified account'}
              </p>
            </div>
          </div>

          {isGuest ? (
            <button
              onClick={() => {
                setAuthModalInitialTab('register');
                setShowAuthModal(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-[#18B981] hover:bg-[#087F5B] text-white text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5 transition active:scale-95 shrink-0"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Sign Up</span>
            </button>
          ) : (
            <button
              onClick={() => logout()}
              className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-300 text-xs font-bold border border-rose-200 dark:border-rose-900/60 transition cursor-pointer flex items-center gap-1.5 active:scale-95 shrink-0"
              title="Log out of Dandelion"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          )}
        </div>
      </div>


      {/* 2. Collectible Badges Section */}
      <div className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 rounded-[24px] p-5 border border-[#E2F0EA] dark:border-[#1e324d] shadow-[0_8px_30px_rgb(24,185,129,0.05)] space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-[#18B981]" />
            <h3 className="font-bold text-base text-[#19342F] dark:text-white">
              Field Badges
            </h3>
          </div>
          <span className="text-xs font-semibold text-[#087F5B] dark:text-emerald-300">
            {unlockedBadgeIds.length} / {badges.length} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {badges.map((b) => {
            const isUnlocked = unlockedBadgeIds.includes(b.id);

            return (
              <div
                key={b.id}
                className={`p-3 rounded-2xl border text-center space-y-1.5 transition ${
                  isUnlocked
                    ? 'bg-[#F2FAF5] border-[#BEEBD6] text-[#19342F]'
                    : 'bg-[#FFFDF8] border-[#E2F0EA] opacity-60 text-[#8A9A96]'
                }`}
              >
                <div
                  className={`w-10 h-10 mx-auto rounded-full flex items-center justify-center text-xl ${
                    isUnlocked ? 'bg-[#DDF7EC]' : 'bg-[#E2F0EA]'
                  }`}
                >
                  {isUnlocked ? b.icon : <Lock className="w-4 h-4 text-[#8A9A96]" />}
                </div>

                <h4 className="font-bold text-xs truncate">{b.name}</h4>
                <p className="text-[10px] text-[#60736E] line-clamp-2 leading-tight">
                  {b.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Settings Section */}
      <div className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 rounded-[24px] p-5 border border-[#E2F0EA] dark:border-[#1e324d] shadow-[0_8px_30px_rgb(24,185,129,0.05)] space-y-3">
        <h3 className="font-bold text-base text-[#19342F] dark:text-white flex items-center gap-2">
          <SettingsIcon className="w-4 h-4 text-[#18B981]" />
          <span>Settings</span>
        </h3>

        <div className="space-y-2 text-xs">
          {/* Parent Mode */}
          <div className="p-3.5 rounded-2xl bg-[#F2FAF5] dark:bg-slate-800/60 border border-[#E2F0EA] dark:border-slate-700/60 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#E8E1F8] text-[#5B21B6] flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-[#19342F] dark:text-white block text-xs sm:text-sm">
                  Parent & Educator Mode
                </span>
                <span className="text-[11px] text-[#60736E] dark:text-slate-400 block font-normal">
                  Family analytics & progress dashboard
                </span>
              </div>
            </div>

            <button
              onClick={toggleUserMode}
              className={`px-3 py-1.5 rounded-full font-bold text-xs transition cursor-pointer ${
                userMode === 'parent'
                  ? 'bg-[#5B21B6] text-white shadow-xs'
                  : 'bg-[#E2F0EA] text-[#19342F]'
              }`}
            >
              {userMode === 'parent' ? 'Active' : 'Disabled'}
            </button>
          </div>

          {/* Notifications */}
          <button
            onClick={() => setActiveSettingsModal('notifications')}
            className="w-full p-3.5 rounded-2xl bg-[#F2FAF5] hover:bg-[#DDF7EC]/60 dark:bg-slate-800/60 border border-[#E2F0EA] dark:border-slate-700/60 flex items-center justify-between text-left transition cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#FFF1B8] text-[#92400E] flex items-center justify-center">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-[#19342F] dark:text-white block text-xs sm:text-sm">
                  Notifications
                </span>
                <span className="text-[11px] text-[#60736E] dark:text-slate-400 block font-normal">
                  Daily streak reminders & quest alerts
                </span>
              </div>
            </div>
            <span className="text-xs font-semibold text-[#087F5B] dark:text-emerald-400">
              {notificationsEnabled ? 'On' : 'Off'}
            </span>
          </button>

          {/* Privacy */}
          <button
            onClick={() => setActiveSettingsModal('privacy')}
            className="w-full p-3.5 rounded-2xl bg-[#F2FAF5] hover:bg-[#DDF7EC]/60 dark:bg-slate-800/60 border border-[#E2F0EA] dark:border-slate-700/60 flex items-center justify-between text-left transition cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#DDF7EC] text-[#087F5B] flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-[#19342F] dark:text-white block text-xs sm:text-sm">
                  Privacy & Child Safety
                </span>
                <span className="text-[11px] text-[#60736E] dark:text-slate-400 block font-normal">
                  COPPA/GDPR compliance & safe data handling
                </span>
              </div>
            </div>
            <span className="text-[#8A9A96]">›</span>
          </button>

          {/* About Dandelion */}
          <button
            onClick={() => setActiveSettingsModal('about')}
            className="w-full p-3.5 rounded-2xl bg-[#F2FAF5] hover:bg-[#DDF7EC]/60 dark:bg-slate-800/60 border border-[#E2F0EA] dark:border-slate-700/60 flex items-center justify-between text-left transition cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#BFEAF7] text-[#0369A1] flex items-center justify-center">
                <Info className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-[#19342F] dark:text-white block text-xs sm:text-sm">
                  About Dandelion
                </span>
                <span className="text-[11px] text-[#60736E] dark:text-slate-400 block font-normal">
                  Mission, principles & version details
                </span>
              </div>
            </div>
            <span className="text-[#8A9A96]">›</span>
          </button>
        </div>
      </div>

      {/* Recognition Engines Architecture Status */}
      <div className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 rounded-[24px] p-5 border border-[#E2F0EA] dark:border-[#1e324d] shadow-[0_8px_30px_rgb(24,185,129,0.05)] space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm sm:text-base text-[#19342F] dark:text-white flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#18B981]" />
            <span>AI Recognition Architecture</span>
          </h3>
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#DDF7EC] text-[#087F5B] border border-[#BEEBD6]">
            100% Real Camera
          </span>
        </div>

        <div className="space-y-2 text-xs">
          {providerStatus?.providers?.map((p: any) => (
            <div
              key={p.id}
              className="p-3 rounded-2xl bg-[#F2FAF5] dark:bg-slate-800/60 border border-[#E2F0EA] dark:border-slate-700/60 flex items-center justify-between"
            >
              <div>
                <div className="flex items-center gap-1.5 font-bold text-[#19342F] dark:text-white">
                  <span>{p.name}</span>
                  {p.isDefault && (
                    <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-[#DDF7EC] text-[#087F5B] font-bold">
                      Primary
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#60736E] dark:text-slate-400 font-normal">
                  {p.description}
                </p>
              </div>

              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#DDF7EC] text-[#087F5B]">
                Active
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Settings Modal (Notifications / Privacy / About) */}
      {activeSettingsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in">
          <div className="max-w-md w-full bg-[#FFFDF8] dark:bg-slate-900 rounded-[24px] p-6 shadow-2xl border border-[#E2F0EA] dark:border-slate-800 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#19342F] dark:text-white capitalize">
                {activeSettingsModal === 'about' ? 'About Dandelion' : activeSettingsModal}
              </h3>
              <button
                onClick={() => setActiveSettingsModal(null)}
                className="text-[#8A9A96] hover:text-[#19342F] cursor-pointer"
              >
                ✕
              </button>
            </div>

            {activeSettingsModal === 'notifications' && (
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between p-3 rounded-xl bg-[#F2FAF5] dark:bg-slate-800">
                  <div>
                    <span className="font-bold text-[#19342F] dark:text-white block">Streak Reminders</span>
                    <span className="text-[11px] text-[#60736E]">Alert once per day if streak is in danger</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={notificationsEnabled}
                    onChange={(e) => setNotificationsEnabled(e.target.checked)}
                    className="w-4 h-4 accent-[#18B981] rounded"
                  />
                </div>
              </div>
            )}

            {activeSettingsModal === 'privacy' && (
              <div className="space-y-2 text-xs text-[#60736E] dark:text-slate-300 leading-relaxed">
                <p>
                  Dandelion is built with child safety by design. We do not sell student data, show advertisements, or track location outside of local nature exploration geofences.
                </p>
                <div className="p-3 rounded-xl bg-[#F2FAF5] dark:bg-slate-800 text-[11px] space-y-1">
                  <div className="font-semibold text-[#087F5B]">Data Principles:</div>
                  <div>• Real camera scans are analyzed securely via neural vision.</div>
                  <div>• Field notes remain private to this device.</div>
                  <div>• No third-party behavioral advertising or tracking.</div>
                </div>
              </div>
            )}

            {activeSettingsModal === 'about' && (
              <div className="space-y-3 text-xs text-[#60736E] dark:text-slate-300 leading-relaxed">
                <div className="p-3.5 rounded-2xl bg-[#DDF7EC]/70 text-[#087F5B] space-y-1 border border-[#BEEBD6]">
                  <h4 className="font-bold text-sm">Dandelion Vision</h4>
                  <p className="italic">
                    "Explore nature. Protect what you discover. Grow your impact."
                  </p>
                </div>
                <p>
                  Dandelion is a nature-adventure learning app designed for explorers aged 5–10, supported by families and educators.
                </p>
                <div className="p-3 rounded-xl bg-[#F2FAF5] dark:bg-slate-800 border border-[#E2F0EA] space-y-1">
                  <div className="flex justify-between font-semibold">
                    <span>Version</span>
                    <span className="text-[#19342F] dark:text-white">1.2.0 (Botanical Edition)</span>
                  </div>
                  <div className="flex justify-between font-semibold">
                    <span>Vision AI Architecture</span>
                    <span className="text-[#087F5B]">Gemini Vision AI / PlantNet</span>
                  </div>
                </div>
              </div>
            )}

            <button
              onClick={() => setActiveSettingsModal(null)}
              className="w-full py-2.5 rounded-xl bg-[#18B981] text-white font-bold text-xs shadow-xs cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
