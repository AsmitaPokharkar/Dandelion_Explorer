import React, { useState } from 'react';
import { Volume2, VolumeX, Sparkles } from 'lucide-react';

export type DandyMood = 'idle' | 'happy' | 'inspecting' | 'celebrating' | 'thinking' | 'safety' | 'speaking';

interface DandyMascotProps {
  mood?: DandyMood;
  size?: 'sm' | 'md' | 'lg' | 'hero';
  speech?: string;
  allowVoice?: boolean;
  className?: string;
  interactive?: boolean;
  onTap?: () => void;
}

export const DandyMascot: React.FC<DandyMascotProps> = ({
  mood = 'idle',
  size = 'md',
  speech,
  allowVoice = true,
  className = '',
  interactive = true,
  onTap,
}) => {
  const [isSpeakingVoice, setIsSpeakingVoice] = useState(false);
  const [wiggle, setWiggle] = useState(false);

  // Size mapping
  const sizeClasses = {
    sm: 'w-14 h-14',
    md: 'w-24 h-24',
    lg: 'w-36 h-36',
    hero: 'w-48 h-48 sm:w-56 sm:h-56',
  };

  const handleSpeak = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!speech || typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      setIsSpeakingVoice(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(speech.replace(/[🌼🌿✨]/g, ''));
    utterance.pitch = 1.35; // friendly, cheerful higher pitch for mascot
    utterance.rate = 1.0;
    utterance.onstart = () => setIsSpeakingVoice(true);
    utterance.onend = () => setIsSpeakingVoice(false);
    utterance.onerror = () => setIsSpeakingVoice(false);

    window.speechSynthesis.speak(utterance);
  };

  const handleClick = () => {
    setWiggle(true);
    setTimeout(() => setWiggle(false), 600);
    if (onTap) onTap();
    else if (speech && allowVoice) handleSpeak();
  };

  return (
    <div className={`relative flex flex-col items-center ${className}`}>
      {/* Speech Bubble */}
      {speech && (
        <div className="relative mb-2 max-w-xs sm:max-w-sm px-3.5 py-2.5 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-amber-300/80 dark:border-amber-500/40 shadow-xl shadow-amber-500/10 text-xs text-slate-800 dark:text-slate-100 animate-in fade-in slide-in-from-bottom-2">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-0.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 block flex items-center gap-1">
                <span>🌼</span> Dandy says:
              </span>
              <p className="font-semibold leading-relaxed text-slate-700 dark:text-slate-200 text-xs">
                "{speech}"
              </p>
            </div>

            {allowVoice && 'speechSynthesis' in window && (
              <button
                type="button"
                onClick={handleSpeak}
                className={`p-1.5 rounded-xl transition cursor-pointer shrink-0 ${
                  isSpeakingVoice
                    ? 'bg-amber-500 text-white animate-pulse'
                    : 'bg-amber-100 hover:bg-amber-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-amber-700 dark:text-amber-300'
                }`}
                title={isSpeakingVoice ? 'Stop voice' : 'Listen to Dandy'}
              >
                {isSpeakingVoice ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
            )}
          </div>

          {/* Speech bubble beak */}
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white dark:bg-slate-900 border-r border-b border-amber-300/80 dark:border-amber-500/40 transform rotate-45" />
        </div>
      )}

      {/* Dandy Character SVG */}
      <div
        onClick={interactive ? handleClick : undefined}
        className={`relative ${sizeClasses[size]} select-none transition-transform duration-300 ${
          interactive ? 'cursor-pointer hover:scale-105 active:scale-95' : ''
        } ${wiggle ? 'animate-bounce' : ''}`}
        title="Dandy the Dandelion Explorer Mascot"
      >
        <svg
          viewBox="0 0 160 160"
          className="w-full h-full drop-shadow-lg overflow-visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Ambient Glow */}
          <circle cx="80" cy="65" r="50" fill="url(#dandyHalo)" opacity="0.45" />

          {/* Tiny Brown Explorer Backpack (peeking behind) */}
          <g id="backpack">
            <rect x="52" y="70" width="56" height="34" rx="10" fill="#92400e" stroke="#78350f" strokeWidth="2.5" />
            {/* Straps */}
            <path d="M58 66 C58 76 64 88 64 92" stroke="#b45309" strokeWidth="3" strokeLinecap="round" />
            <path d="M102 66 C102 76 96 88 96 92" stroke="#b45309" strokeWidth="3" strokeLinecap="round" />
            {/* Pocket flap & brass buckle */}
            <path d="M64 78 L96 78" stroke="#78350f" strokeWidth="2" strokeLinecap="round" />
            <circle cx="80" cy="80" r="3" fill="#facc15" stroke="#78350f" strokeWidth="1" />
          </g>

          {/* Stem Body */}
          <path
            d="M80 85 C80 98 80 115 80 125"
            stroke="#15803d"
            strokeWidth="10"
            strokeLinecap="round"
          />

          {/* Little Leafy Boots / Feet */}
          <g id="feet">
            <ellipse cx="68" cy="128" rx="12" ry="6" fill="#16a34a" />
            <ellipse cx="92" cy="128" rx="12" ry="6" fill="#16a34a" />
          </g>

          {/* Leaf Arms */}
          <g id="arms">
            {mood === 'celebrating' ? (
              // Arms raised celebrating
              <>
                <path d="M68 90 Q45 70 38 52" stroke="#22c55e" strokeWidth="7" strokeLinecap="round" />
                <path d="M92 90 Q115 70 122 52" stroke="#22c55e" strokeWidth="7" strokeLinecap="round" />
              </>
            ) : mood === 'inspecting' ? (
              // Left arm on hip, Right arm holding magnifying glass up to eye
              <>
                <path d="M68 92 Q50 96 46 106" stroke="#22c55e" strokeWidth="6.5" strokeLinecap="round" />
                <path d="M92 92 Q110 82 108 64" stroke="#22c55e" strokeWidth="6.5" strokeLinecap="round" />
              </>
            ) : mood === 'safety' ? (
              // Holding tiny protective shield leaf
              <>
                <path d="M68 92 Q52 95 48 90" stroke="#22c55e" strokeWidth="6.5" strokeLinecap="round" />
                <path d="M92 92 Q108 95 112 90" stroke="#22c55e" strokeWidth="6.5" strokeLinecap="round" />
                {/* Shield leaf */}
                <path
                  d="M106 72 Q125 72 125 90 Q125 106 106 114 Q88 106 88 90 Q88 72 106 72 Z"
                  fill="#10b981"
                  stroke="#059669"
                  strokeWidth="2"
                />
                <path d="M106 78 V108" stroke="#34d399" strokeWidth="1.5" />
              </>
            ) : (
              // Standard cheerful pose: left arm waving, right arm holding magnifying glass
              <>
                <path d="M68 92 Q46 88 38 78" stroke="#22c55e" strokeWidth="6.5" strokeLinecap="round" />
                <path d="M92 92 Q112 96 118 84" stroke="#22c55e" strokeWidth="6.5" strokeLinecap="round" />
              </>
            )}
          </g>

          {/* Mini Magnifying Glass */}
          {mood !== 'safety' && (
            <g
              id="magnifier"
              transform={
                mood === 'inspecting'
                  ? 'translate(104, 52) rotate(-15)'
                  : mood === 'celebrating'
                  ? 'translate(120, 42) rotate(20)'
                  : 'translate(114, 76) rotate(18)'
              }
            >
              {/* Handle */}
              <line x1="0" y1="12" x2="8" y2="24" stroke="#92400e" strokeWidth="3" strokeLinecap="round" />
              {/* Rim */}
              <circle cx="0" cy="0" r="11" stroke="#d97706" strokeWidth="3" fill="#e0f2fe" fillOpacity="0.75" />
              {/* Lens highlight glint */}
              <path d="M-6 -4 A 7 7 0 0 1 2 -8" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
            </g>
          )}

          {/* DANDELION PUFF / PETAL CROWN (Golden fluffy petals) */}
          <g id="fluffyHead">
            {/* Outer Petals Ring */}
            {[0, 24, 48, 72, 96, 120, 144, 168, 192, 216, 240, 264, 288, 312, 336].map((deg) => (
              <ellipse
                key={deg}
                cx="80"
                cy="62"
                rx="34"
                ry="13"
                fill="url(#petalGrad)"
                transform={`rotate(${deg} 80 62)`}
                opacity="0.9"
              />
            ))}

            {/* Middle Petals Ring */}
            {[12, 36, 60, 84, 108, 132, 156, 180, 204, 228, 252, 276, 300, 324, 348].map((deg) => (
              <ellipse
                key={`m-${deg}`}
                cx="80"
                cy="62"
                rx="28"
                ry="11"
                fill="#fbbf24"
                transform={`rotate(${deg} 80 62)`}
              />
            ))}

            {/* Inner Core Disc */}
            <circle cx="80" cy="62" r="28" fill="url(#coreGrad)" stroke="#f59e0b" strokeWidth="1.5" />
          </g>

          {/* Dandy's Expressive Face */}
          <g id="face">
            {/* Big Expressive Anime Eyes */}
            {mood === 'happy' || mood === 'celebrating' ? (
              // Joyful curved squinting eyes (happy ^_^)
              <>
                <path d="M70 56 Q74 50 78 56" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
                <path d="M82 56 Q86 50 90 56" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
              </>
            ) : mood === 'thinking' ? (
              // Thinking one eye up, one eye squinted
              <>
                <circle cx="73" cy="56" r="4.5" fill="#1e293b" />
                <circle cx="74.5" cy="54.5" r="1.5" fill="#ffffff" />
                <path d="M83 57 Q86 54 89 57" stroke="#1e293b" strokeWidth="2.5" strokeLinecap="round" />
              </>
            ) : (
              // Wide curious sparkling eyes
              <>
                {/* Left eye */}
                <ellipse cx="72" cy="56" rx="4.5" ry="6" fill="#1e293b" />
                <circle cx="70.5" cy="54" r="2" fill="#ffffff" />
                <circle cx="73.5" cy="58" r="1" fill="#ffffff" />

                {/* Right eye */}
                <ellipse cx="88" cy="56" rx="4.5" ry="6" fill="#1e293b" />
                <circle cx="86.5" cy="54" r="2" fill="#ffffff" />
                <circle cx="89.5" cy="58" r="1" fill="#ffffff" />
              </>
            )}

            {/* Rosy Cheeks */}
            <ellipse cx="64" cy="64" rx="4.5" ry="3" fill="#f43f5e" opacity="0.45" />
            <ellipse cx="96" cy="64" rx="4.5" ry="3" fill="#f43f5e" opacity="0.45" />

            {/* Smile / Mouth */}
            {mood === 'celebrating' || mood === 'happy' ? (
              <path d="M74 64 Q80 72 86 64 Z" fill="#b91c1c" stroke="#1e293b" strokeWidth="1.5" />
            ) : mood === 'thinking' ? (
              <path d="M76 65 Q80 63 84 65" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
            ) : (
              <path d="M74 63 Q80 69 86 63" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            )}
          </g>

          {/* Gradients */}
          <defs>
            <radialGradient id="dandyHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#facc15" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="petalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="60%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
            <radialGradient id="coreGrad" cx="40%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="50%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#f59e0b" />
            </radialGradient>
          </defs>
        </svg>
      </div>
    </div>
  );
};
