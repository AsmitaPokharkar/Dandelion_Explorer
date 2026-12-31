import React from 'react';
import { useApp } from '../../context/AppContext.tsx';
import {
  Camera,
  Flame,
  ChevronRight,
  Sparkles,
  Check,
  Compass,
  ArrowRight,
  Leaf,
} from 'lucide-react';
import { NatureCategory } from '../../types/index.ts';
import { HabitatHealthCard } from './HabitatHealthCard.tsx';
import { DandyMascot } from '../mascot/DandyMascot.tsx';

export const HomeDashboard: React.FC = () => {
  const {
    user,
    progress,
    discoveries,
    missions,
    setActiveTab,
    habitatScore,
    streakDays,
    recordDailyActivity,
    isGuest,
    setShowAuthModal,
    setAuthModalInitialTab,
  } = useApp();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return { text: 'Good Morning', icon: '☀️' };
    if (hour < 18) return { text: 'Good Afternoon', icon: '🌤️' };
    return { text: 'Good Evening', icon: '🌙' };
  };

  const greeting = getGreeting();
  const activeMission = missions.find((m) => m.status === 'available') || missions[0];

  // Level Progression Mapping
  const levelNames: Record<number, { title: string; icon: string }> = {
    1: { title: 'Seedling', icon: '🌱' },
    2: { title: 'Sprout Explorer', icon: '🌿' },
    3: { title: 'Nature Scout', icon: '🦋' },
    4: { title: 'Field Researcher', icon: '🍃' },
    5: { title: 'Eco Guardian', icon: '🌎' },
    6: { title: 'Nature Master', icon: '🌳' },
  };

  const currentLevelInfo = levelNames[progress?.level ?? 4] || { title: 'Field Researcher', icon: '🍃' };

  // Featured "Today's Discovery"
  const todaysDiscovery = discoveries.find((d) => d.commonName.toLowerCase().includes('neem')) || discoveries[0] || {
    commonName: 'Neem Tree',
    scientificName: 'Azadirachta indica',
    category: 'plant' as NatureCategory,
    classification: 'native',
    description: 'Great discovery! This tree supports local biodiversity.',
    imageUrl: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=600&q=80',
    confidence: 0.94,
    funFact: 'Neem leaves are natural insect repellers and can purify surrounding air naturally.',
  };

  return (
    <div className="max-w-xl mx-auto w-full px-4 pt-1 pb-24 space-y-4">
      {/* Guest Mode Gentle Banner */}
      {isGuest && (
        <div className="bg-[#DDF7EC]/90 dark:bg-emerald-950/70 border border-[#BEEBD6] dark:border-emerald-800/80 rounded-[20px] p-3 sm:p-3.5 flex items-center justify-between gap-3 text-xs shadow-xs animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <span className="text-xl">🌱</span>
            <div className="text-left">
              <p className="font-bold text-[#087F5B] dark:text-emerald-300">
                Exploring in Guest Mode
              </p>
              <p className="text-[11px] text-[#60736E] dark:text-slate-300">
                Create an account to keep your discoveries and streak forever.
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setAuthModalInitialTab('register');
              setShowAuthModal(true);
            }}
            className="px-3 py-1.5 rounded-xl bg-[#18B981] hover:bg-[#087F5B] text-white font-bold text-xs shrink-0 shadow-xs cursor-pointer transition active:scale-95"
          >
            Create Account
          </button>
        </div>
      )}

      {/* 1. Header & Welcome Greeting */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-[#DDF7EC] border border-[#BEEBD6] flex items-center justify-center text-2xl shadow-xs">
            {user?.avatar || (isGuest ? '🌱' : '🦊')}
          </div>
          <div className="text-left">
            <div className="text-xs font-medium text-[#60736E] dark:text-slate-400 flex items-center gap-1">
              <span>{greeting.icon}</span>
              <span>{greeting.text}</span>
            </div>
            <h1 className="text-xl font-bold text-[#19342F] dark:text-[#F1FAFC] leading-snug">
              Hi, {user?.name || (isGuest ? 'Guest Explorer' : 'Naturalist')}!
            </h1>
          </div>
        </div>

        {/* Current Streak Pill */}
        <div className="px-3.5 py-1.5 rounded-full bg-[#FFF1B8]/60 dark:bg-amber-950/40 border border-[#FFD866]/80 flex items-center gap-1.5 shadow-xs">
          <Flame className="w-4 h-4 text-[#D97706] fill-[#FFD866]" />
          <span className="text-xs font-bold text-[#92400E] dark:text-amber-300">
            {progress?.streak ?? 7} Day Streak
          </span>
        </div>
      </div>

      {/* 2. Dandy Explorer — Light Feature Card */}
      <div className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 backdrop-blur-md rounded-[24px] p-5 border border-[#E2F0EA] dark:border-[#1e324d] shadow-[0_8px_30px_rgb(24,185,129,0.05)] flex items-center gap-4 relative overflow-hidden">
        {/* Subtle decorative leaf watermark in background */}
        <div className="absolute -right-3 -bottom-3 text-[#18B981]/5 pointer-events-none">
          <Leaf className="w-24 h-24 stroke-[1]" />
        </div>

        <DandyMascot
          size="sm"
          mood="happy"
          interactive={true}
          speech={undefined}
          className="shrink-0"
        />

        <div className="space-y-1 z-10 min-w-0">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#DDF7EC] dark:bg-emerald-950/60 text-[#087F5B] dark:text-emerald-300 text-[11px] font-semibold">
            <span>🌼</span>
            <span>Dandy Explorer</span>
          </div>
          <h2 className="text-sm sm:text-base font-bold text-[#19342F] dark:text-[#F1FAFC] leading-snug">
            Ready for an outdoor discovery?
          </h2>
          <p className="text-xs text-[#60736E] dark:text-slate-300 font-normal leading-relaxed">
            Spot a plant, flower, or wildlife to scan.
          </p>
        </div>
      </div>

      {/* 3. SCAN NATURE — MAIN HERO (Primary Visual Focus) */}
      <div className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 backdrop-blur-md rounded-[26px] p-6 border border-[#E2F0EA] dark:border-[#1e324d] shadow-[0_10px_35px_rgba(24,185,129,0.08)] flex flex-col items-center justify-center text-center relative overflow-hidden">
        {/* Soft radial background aura */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-52 h-52 bg-[#DDF7EC]/70 dark:bg-emerald-950/30 rounded-full blur-2xl pointer-events-none" />

        {/* Large Circular Camera Button */}
        <div
          onClick={() => setActiveTab('scan')}
          className="relative group cursor-pointer my-2 z-10"
        >
          {/* Subtle outer mint ring & breathing pulse animation */}
          <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-[#DDF7EC] dark:bg-emerald-950/70 p-2 flex items-center justify-center shadow-[0_8px_25px_rgba(24,185,129,0.2)] animate-breathe transition-transform group-hover:scale-105 active:scale-95">
            {/* Thin decorative inner ring */}
            <div className="w-full h-full rounded-full border-2 border-dashed border-[#18B981]/40 p-1 flex items-center justify-center">
              {/* Botanical Green Main Button */}
              <div className="w-full h-full rounded-full bg-[#18B981] hover:bg-[#087F5B] flex flex-col items-center justify-center text-white shadow-inner transition-colors">
                <Camera className="w-8 h-8 sm:w-9 sm:h-9 stroke-[2] drop-shadow-sm" />
              </div>
            </div>
          </div>
        </div>

        {/* Hero Labels */}
        <div className="mt-2 space-y-1 z-10">
          <h2 className="text-base sm:text-lg font-bold text-[#19342F] dark:text-[#F1FAFC] tracking-wide uppercase">
            SCAN NATURE
          </h2>
          <p className="text-xs text-[#60736E] dark:text-slate-300 font-medium">
            Discover plants, flowers and wildlife with AI.
          </p>
          <div className="pt-1.5 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#087F5B] dark:text-emerald-400">
            <span>Plants</span>
            <span className="text-[#8A9A96]">•</span>
            <span>Flowers</span>
            <span className="text-[#8A9A96]">•</span>
            <span>Wildlife</span>
          </div>
        </div>
      </div>

      {/* 4. LEVEL / XP PROGRESSION CARD */}
      <div className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 backdrop-blur-md rounded-[24px] p-5 border border-[#E2F0EA] dark:border-[#1e324d] shadow-[0_8px_30px_rgb(24,185,129,0.05)] space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#DDF7EC] dark:bg-emerald-950/60 flex items-center justify-center text-base">
              <span>{currentLevelInfo.icon}</span>
            </div>
            <div>
              <div className="text-[11px] font-semibold text-[#087F5B] dark:text-emerald-400">
                Level {progress?.level ?? 4}
              </div>
              <h3 className="font-bold text-base text-[#19342F] dark:text-[#F1FAFC]">
                {currentLevelInfo.title}
              </h3>
            </div>
          </div>

          <div className="px-3 py-1 rounded-full bg-[#DDF7EC] dark:bg-emerald-950/70 border border-[#BEEBD6] text-[#087F5B] dark:text-emerald-300 text-xs font-bold shadow-xs">
            {progress?.xp ?? 340} XP
          </div>
        </div>

        {/* Progress Bar with Soft Mint Background & Botanical Green Fill */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-[#60736E] dark:text-slate-400 font-medium">
            <span>Level Progression</span>
            <span>
              {progress?.nextLevelXp ? `${progress.nextLevelXp - (progress?.xp ?? 340)} XP to next level` : ''}
            </span>
          </div>
          <div className="w-full bg-[#DDF7EC] dark:bg-slate-800 h-2.5 rounded-full overflow-hidden p-0.5">
            <div
              className="h-full bg-[#18B981] rounded-full transition-all duration-700 shadow-xs"
              style={{
                width: `${Math.min(
                  100,
                  Math.max(8, ((progress?.xp ?? 340) / (progress?.nextLevelXp ?? 800)) * 100)
                )}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* 5. HABITAT HEALTH SCORE */}
      <HabitatHealthCard habitatScore={habitatScore} />

      {/* 6. STREAK TRACKER — Modern Habit Tracker Card */}
      <div className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 backdrop-blur-md rounded-[24px] p-5 border border-[#E2F0EA] dark:border-[#1e324d] shadow-[0_8px_30px_rgb(24,185,129,0.05)] space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-[#D97706] fill-[#FFD866]" />
            <h3 className="font-bold text-base text-[#19342F] dark:text-[#F1FAFC]">
              7-Day Streak
            </h3>
          </div>
          <span className="text-xs font-semibold text-[#087F5B] dark:text-emerald-300">
            {progress?.streak ?? 7} Days Active
          </span>
        </div>

        {/* Compact Rounded Day Cards */}
        <div className="grid grid-cols-7 gap-1.5 text-center">
          {streakDays.map((day, idx) => {
            const isToday = idx === 6; // last day is current day in cycle

            return (
              <div
                key={idx}
                className={`py-2 px-1 rounded-2xl border transition-all ${
                  day.isCompleted
                    ? 'bg-[#FFF1B8]/60 border-[#FFD866] text-[#19342F]'
                    : isToday
                    ? 'bg-[#F2FAF5] border-[#18B981] text-[#087F5B]'
                    : 'bg-[#F2FAF5] dark:bg-slate-800/40 border-[#E2F0EA] dark:border-slate-800 text-[#8A9A96]'
                }`}
              >
                <span className="text-[10px] font-semibold block mb-1">
                  {day.dayShort}
                </span>
                <div
                  className={`w-6 h-6 mx-auto rounded-full flex items-center justify-center text-xs font-bold ${
                    day.isCompleted
                      ? 'bg-[#18B981] text-white shadow-xs'
                      : isToday
                      ? 'bg-[#DDF7EC] text-[#087F5B]'
                      : 'bg-[#E2F0EA] dark:bg-slate-700 text-[#8A9A96]'
                  }`}
                >
                  {day.isCompleted ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : idx + 1}
                </div>
              </div>
            );
          })}
        </div>

        <button
          onClick={recordDailyActivity}
          className="w-full py-2.5 px-4 rounded-xl bg-[#F2FAF5] hover:bg-[#DDF7EC] dark:bg-slate-800 dark:hover:bg-slate-700 border border-[#E2F0EA] dark:border-slate-700 text-[#087F5B] dark:text-emerald-300 font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#18B981]" />
          <span>Mark Today's Nature Observation Complete</span>
        </button>
      </div>

      {/* 7. Quick Impact & Discovery Metrics */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 p-3.5 rounded-[20px] border border-[#E2F0EA] dark:border-[#1e324d] shadow-[0_4px_20px_rgb(24,185,129,0.04)] text-center space-y-0.5">
          <span className="text-xl block">🌱</span>
          <span className="text-base font-bold text-[#19342F] dark:text-[#F1FAFC] block">
            {progress?.discoveriesCount ?? 12}
          </span>
          <span className="text-[10px] font-medium text-[#60736E] dark:text-slate-400 leading-tight block">
            Species Found
          </span>
        </div>

        <div className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 p-3.5 rounded-[20px] border border-[#E2F0EA] dark:border-[#1e324d] shadow-[0_4px_20px_rgb(24,185,129,0.04)] text-center space-y-0.5">
          <span className="text-xl block">🌸</span>
          <span className="text-base font-bold text-[#19342F] dark:text-[#F1FAFC] block">
            {progress?.missionsCompleted ?? 5}
          </span>
          <span className="text-[10px] font-medium text-[#60736E] dark:text-slate-400 leading-tight block">
            Adventures
          </span>
        </div>

        <div className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 p-3.5 rounded-[20px] border border-[#E2F0EA] dark:border-[#1e324d] shadow-[0_4px_20px_rgb(24,185,129,0.04)] text-center space-y-0.5">
          <span className="text-xl block">🦋</span>
          <span className="text-base font-bold text-[#19342F] dark:text-[#F1FAFC] block">
            {progress?.impactPoints ?? 28}
          </span>
          <span className="text-[10px] font-medium text-[#60736E] dark:text-slate-400 leading-tight block">
            Impact Points
          </span>
        </div>
      </div>

      {/* 8. Today's Adventure Card */}
      <div className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 rounded-[24px] p-5 border border-[#E2F0EA] dark:border-[#1e324d] shadow-[0_8px_30px_rgb(24,185,129,0.05)] space-y-3.5 relative overflow-hidden">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-[#F58F7C]" />
            <h3 className="font-bold text-xs uppercase tracking-wider text-[#F58F7C]">
              Today's Adventure
            </h3>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-[#FFD6C2]/50 text-[#C2410C] font-bold text-xs">
            +40 XP
          </span>
        </div>

        <div>
          <h4 className="font-bold text-base text-[#19342F] dark:text-[#F1FAFC]">
            {activeMission?.title || 'The Color Hunt'}
          </h4>
          <p className="text-xs text-[#60736E] dark:text-slate-300 mt-0.5 font-normal leading-relaxed">
            {activeMission?.description || 'Find 3 flowers or blossoms with different vibrant colors in your local garden.'}
          </p>
        </div>

        {/* Adventure Progress */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-[#60736E] font-medium">
            <span>Adventure Progress</span>
            <span className="text-[#087F5B] font-semibold">2 / 3 Discovered</span>
          </div>
          <div className="w-full bg-[#E2F0EA] dark:bg-slate-800 h-2 rounded-full overflow-hidden">
            <div className="h-full bg-[#18B981] rounded-full w-2/3" />
          </div>
        </div>

        <button
          onClick={() => setActiveTab('tasks')}
          className="w-full py-2.5 px-4 rounded-xl bg-[#18B981] hover:bg-[#087F5B] text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer shadow-sm"
        >
          <span>Start Adventure</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 9. Today's Discovery Spotlight Card */}
      <div className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 rounded-[24px] p-5 border border-[#E2F0EA] dark:border-[#1e324d] shadow-[0_8px_30px_rgb(24,185,129,0.05)] space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-base">🌿</span>
            <h3 className="font-bold text-base text-[#19342F] dark:text-[#F1FAFC]">
              Nature Spotlight
            </h3>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#DDF7EC] text-[#087F5B] dark:bg-emerald-950/60 dark:text-emerald-300 border border-[#BEEBD6]">
            Native Species
          </span>
        </div>

        <div className="flex items-center gap-3 bg-[#F2FAF5] dark:bg-[#122336]/60 p-3 rounded-2xl border border-[#E2F0EA] dark:border-[#1e324d]/60">
          <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-slate-100 shrink-0 shadow-sm">
            <img
              src={todaysDiscovery.imageUrl}
              alt={todaysDiscovery.commonName}
              className="w-full h-full object-cover"
            />
            <span className="absolute bottom-1 right-1 text-[10px] px-1 py-0.2 bg-black/60 rounded text-white font-bold backdrop-blur-xs">
              94%
            </span>
          </div>

          <div className="space-y-0.5 min-w-0 flex-1">
            <h4 className="font-bold text-sm text-[#19342F] dark:text-[#F1FAFC] truncate">
              {todaysDiscovery.commonName}
            </h4>
            {todaysDiscovery.scientificName && (
              <p className="text-xs italic text-[#087F5B] dark:text-emerald-400 truncate">
                {todaysDiscovery.scientificName}
              </p>
            )}
            <p className="text-[11px] text-[#60736E] dark:text-slate-300 line-clamp-2 leading-relaxed">
              {todaysDiscovery.funFact || 'This tree supports local biodiversity, provides shade, and purifies surrounding air.'}
            </p>
          </div>
        </div>

        <button
          onClick={() => setActiveTab('journal')}
          className="w-full py-2.5 px-4 rounded-xl bg-[#F2FAF5] hover:bg-[#DDF7EC] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#087F5B] dark:text-emerald-300 font-semibold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer border border-[#E2F0EA] dark:border-slate-700"
        >
          <span>Explore All {discoveries.length} Cataloged Discoveries</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
