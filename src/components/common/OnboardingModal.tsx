import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import { DandyMascot } from '../mascot/DandyMascot.tsx';

const AVATARS = ['🦊', '🦁', '🐼', '🦋', '🦉', '🌿', '🐬', '🦔'];

export const OnboardingModal: React.FC = () => {
  const { onboardingCompleted, setOnboardingCompleted, user, updateUser, triggerConfetti } = useApp();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(user?.name || 'Aarav');
  const [selectedAvatar, setSelectedAvatar] = useState(user?.avatar || '🦊');

  if (onboardingCompleted) return null;

  const screens = [
    {
      title: 'Meet Dandelion',
      subtitle: 'Explore the nature around you',
      description: 'Step outside to discover living plants, flowers, trees, and friendly wildlife in your neighborhood.',
      icon: '🌼',
      bgIcon: 'bg-[#DDF7EC] text-[#087F5B]',
    },
    {
      title: 'Scan & Discover',
      subtitle: 'Use AI to identify species',
      description: 'Point your camera or upload a nature photo to identify species, learn their scientific names, and uncover fun facts.',
      icon: '📸',
      bgIcon: 'bg-[#BFEAF7] text-[#0369A1]',
    },
    {
      title: 'Protect & Learn',
      subtitle: 'Complete outdoor quests and grow your impact',
      description: 'Take on kid-safe conservation challenges like watering native flora, protecting pollinator meadows, and earning Explorer XP.',
      icon: '🐝',
      bgIcon: 'bg-[#FFF1B8] text-[#92400E]',
    },
    {
      title: 'Grow Your World',
      subtitle: 'Your actions nurture your virtual ecosystem',
      description: 'Every real discovery roots new flora and pollinators into your living Virtual Terrarium!',
      icon: '🦋',
      bgIcon: 'bg-[#FFD6C2] text-[#C2410C]',
    },
  ];

  const handleNext = () => {
    if (step < screens.length - 1) {
      setStep((prev) => prev + 1);
    } else {
      updateUser({
        name: name.trim() || 'Aarav',
        avatar: selectedAvatar,
        onboardingCompleted: true,
      });
      setOnboardingCompleted(true);
      triggerConfetti();
    }
  };

  const currentScreen = screens[step];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in">
      <div className="max-w-md w-full bg-[#FFFDF8] dark:bg-[#0c1a2e] rounded-[28px] p-6 sm:p-7 border border-[#E2F0EA] dark:border-[#1e324d] shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[480px]">
        {/* Top Progress indicator dots */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-1.5">
            {screens.map((_, i) => (
              <div
                key={i}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === step ? 'w-6 bg-[#18B981]' : 'w-2 bg-[#DDF7EC] dark:bg-slate-700'
                }`}
              />
            ))}
          </div>
          <span className="text-xs font-semibold text-[#8A9A96]">Step {step + 1} of 4</span>
        </div>

        {/* Screen Illustration & Icon */}
        <div className="text-center my-auto space-y-3 py-2">
          {step === 0 ? (
            <DandyMascot
              size="lg"
              mood="happy"
              speech="Hi! I'm Dandy! Let's explore nature together!"
              allowVoice={true}
              className="mx-auto"
            />
          ) : (
            <div
              className={`w-20 h-20 mx-auto rounded-full ${currentScreen.bgIcon} flex items-center justify-center text-4xl shadow-sm`}
            >
              {currentScreen.icon}
            </div>
          )}

          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#19342F] dark:text-white leading-tight">
              {currentScreen.title}
            </h2>
            <p className="text-xs sm:text-sm font-semibold text-[#087F5B] dark:text-emerald-400 mt-1">
              {currentScreen.subtitle}
            </p>
            <p className="text-xs text-[#60736E] dark:text-slate-300 max-w-xs mx-auto leading-relaxed mt-2 font-normal">
              {currentScreen.description}
            </p>
          </div>

          {/* On Final Step: Ask for child's name and avatar */}
          {step === 3 && (
            <div className="pt-2 space-y-3 bg-[#F2FAF5] dark:bg-slate-800/50 p-4 rounded-2xl border border-[#E2F0EA] dark:border-slate-700/60 text-left">
              <div>
                <label className="text-xs font-semibold text-[#19342F] dark:text-slate-300 block mb-1">
                  What is your name, Scout?
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Aarav, Maya, Leo"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#E2F0EA] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#19342F] dark:text-white focus:outline-none focus:ring-1 focus:ring-[#18B981] font-semibold"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#19342F] dark:text-slate-300 block mb-1">
                  Choose your avatar:
                </label>
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
                  {AVATARS.map((av) => (
                    <button
                      key={av}
                      type="button"
                      onClick={() => setSelectedAvatar(av)}
                      className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center shrink-0 transition cursor-pointer ${
                        selectedAvatar === av
                          ? 'bg-[#DDF7EC] border-2 border-[#18B981] shadow-xs'
                          : 'bg-white dark:bg-slate-700 border border-[#E2F0EA]'
                      }`}
                    >
                      {av}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="pt-4 border-t border-[#E2F0EA] dark:border-slate-800">
          <button
            onClick={handleNext}
            className="w-full py-3 px-5 rounded-2xl bg-[#18B981] hover:bg-[#087F5B] text-white font-bold text-xs sm:text-sm shadow-md flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer"
          >
            <span>{step === screens.length - 1 ? 'Start Exploration' : 'Continue'}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
