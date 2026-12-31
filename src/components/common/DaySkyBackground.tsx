import React, { useState, useEffect } from 'react';

export const DaySkyBackground: React.FC = () => {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrollY(window.scrollY);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 bg-gradient-to-b from-[#BFEAF7] via-[#F1FAFC] to-[#FFFDF8] transition-colors duration-700">
      {/* ☀️ Soft Morning Sunlight with Warm Diffused Halo */}
      <div
        className="absolute top-4 right-6 sm:top-8 sm:right-16 transition-transform duration-300 ease-out"
        style={{ transform: `translate3d(0, ${scrollY * 0.025}px, 0)` }}
      >
        <div className="relative flex items-center justify-center">
          {/* Ambient sunlight glow */}
          <div className="absolute w-48 h-48 sm:w-60 sm:h-60 rounded-full bg-[#FFF1B8]/40 blur-3xl animate-pulse" style={{ animationDuration: '7s' }} />
          <div className="absolute w-32 h-32 sm:w-40 sm:h-40 rounded-full bg-[#FFD866]/20 blur-xl" />
          {/* Soft Sun Disc */}
          <div className="w-20 h-20 sm:w-26 sm:h-26 rounded-full bg-gradient-to-tr from-[#FFF1B8] to-[#FFFFFF] shadow-[0_0_35px_rgba(255,241,184,0.7)] opacity-90" />
        </div>
      </div>

      {/* ☁️ Modern Soft Cloud 1 (High distant drift) */}
      <div
        className="absolute top-10 left-12 opacity-50 scale-90 transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(0, ${scrollY * 0.04}px, 0)`,
          animation: 'cloudDriftA 40s ease-in-out infinite alternate',
        }}
      >
        <svg width="170" height="60" viewBox="0 0 170 60" fill="none">
          <path
            d="M20 45 C15 45 8 40 8 32 C8 24 16 20 22 20 C24 10 36 6 48 8 C58 2 76 3 84 12 C90 6 104 5 114 12 C124 8 138 12 142 22 C152 22 160 28 160 36 C160 45 150 45 142 45 Z"
            fill="white"
            fillOpacity="0.75"
          />
        </svg>
      </div>

      {/* ☁️ Modern Soft Cloud 2 (Mid-sky right) */}
      <div
        className="absolute top-36 right-8 opacity-60 transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(0, ${scrollY * 0.06}px, 0)`,
          animation: 'cloudDriftB 32s ease-in-out infinite alternate-reverse',
        }}
      >
        <svg width="190" height="65" viewBox="0 0 190 65" fill="none">
          <path
            d="M25 50 C18 50 10 44 10 35 C10 27 18 22 25 22 C28 12 42 7 54 10 C65 3 85 4 94 14 C102 7 118 6 128 14 C140 9 156 14 160 25 C172 25 180 32 180 40 C180 50 170 50 160 50 Z"
            fill="white"
            fillOpacity="0.8"
          />
        </svg>
      </div>

      {/* ☁️ Modern Soft Cloud 3 (Lower-left subtle layer) */}
      <div
        className="absolute top-72 -left-4 opacity-40 scale-85 transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(0, ${scrollY * 0.08}px, 0)`,
          animation: 'cloudDriftA 48s ease-in-out infinite alternate',
        }}
      >
        <svg width="160" height="55" viewBox="0 0 160 55" fill="none">
          <path
            d="M20 42 C14 42 8 38 8 30 C8 23 15 19 21 19 C23 10 34 6 45 8 C55 2 71 3 79 11 C85 6 98 5 107 11 C117 8 130 11 134 20 C143 20 151 26 151 34 C151 42 142 42 134 42 Z"
            fill="white"
            fillOpacity="0.65"
          />
        </svg>
      </div>

      {/* 🕊️ Gentle Flying Birds (Subtle aesthetic accent) */}
      <div
        className="absolute top-24 -left-20 pointer-events-none opacity-35"
        style={{ animation: 'birdsFlight 42s cubic-bezier(0.4, 0, 0.2, 1) infinite' }}
      >
        <div className="relative w-16 h-8">
          <svg className="w-4 h-2.5 absolute top-0 left-5 text-[#60736E] fill-current" viewBox="0 0 24 12">
            <path d="M 0 8 Q 6 1, 12 7 Q 18 1, 24 8 Q 12 5, 0 8 Z" />
          </svg>
          <svg className="w-3.5 h-2 absolute top-2.5 left-0 text-[#8A9A96] fill-current" viewBox="0 0 24 12">
            <path d="M 0 8 Q 6 1, 12 7 Q 18 1, 24 8 Q 12 5, 0 8 Z" />
          </svg>
        </div>
      </div>

      {/* 🌿 Faint Botanical Leaf & Grass Silhouettes Near Bottom */}
      <div
        className="absolute bottom-0 left-0 right-0 h-20 transition-transform duration-300 ease-out opacity-40 pointer-events-none"
        style={{ transform: `translate3d(0, ${Math.min(8, scrollY * 0.02)}px, 0)` }}
      >
        <svg
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          className="w-full h-full"
          fill="none"
        >
          <defs>
            <linearGradient id="dayBotanicalGradient" x1="0" y1="0" x2="0" y2="100%">
              <stop offset="0%" stopColor="#18B981" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#087F5B" stopOpacity="0.05" />
            </linearGradient>
            <linearGradient id="dayBotanicalFront" x1="0" y1="0" x2="0" y2="100%">
              <stop offset="0%" stopColor="#DDF7EC" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#18B981" stopOpacity="0.1" />
            </linearGradient>
          </defs>

          {/* Gentle background flora contour */}
          <path
            d="M0 120 L0 88 Q35 60, 60 95 Q90 50, 125 92 Q160 58, 190 96 Q235 48, 265 92 Q310 55, 340 98 Q385 50, 415 95 Q460 60, 490 98 Q535 52, 565 94 Q610 58, 640 98 Q685 48, 715 92 Q760 56, 790 96 Q835 50, 865 94 Q910 58, 940 98 Q985 52, 1015 94 Q1060 60, 1090 98 Q1135 48, 1165 92 L1200 88 L1200 120 Z"
            fill="url(#dayBotanicalGradient)"
          />

          {/* Foreground dandelion and fern leaf silhouettes */}
          <path
            d="M0 120 L0 102 Q30 78, 55 106 Q95 72, 120 108 Q165 76, 195 106 Q240 68, 270 108 Q320 74, 350 106 Q400 78, 430 108 Q480 70, 510 108 Q560 76, 590 106 Q640 72, 670 108 Q720 78, 750 106 Q800 68, 830 108 Q880 74, 910 106 Q960 78, 990 108 Q1040 70, 1070 108 Q1120 76, 1150 106 L1200 102 L1200 120 Z"
            fill="url(#dayBotanicalFront)"
          />
        </svg>
      </div>

      <style>{`
        @keyframes cloudDriftA {
          0% { transform: translateX(0px); }
          100% { transform: translateX(20px); }
        }
        @keyframes cloudDriftB {
          0% { transform: translateX(0px); }
          100% { transform: translateX(-18px); }
        }
        @keyframes birdsFlight {
          0% {
            transform: translate3d(-100px, 0, 0) scale(0.8);
            opacity: 0;
          }
          4% {
            opacity: 0.4;
          }
          26% {
            transform: translate3d(calc(100vw + 100px), 25px, 0) scale(0.9);
            opacity: 0.4;
          }
          30% {
            opacity: 0;
          }
          100% {
            transform: translate3d(calc(100vw + 100px), 25px, 0) scale(0.9);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
};
