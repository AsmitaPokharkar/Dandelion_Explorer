import React, { useState, useEffect, useMemo } from 'react';

export const StarryNightBackground: React.FC = () => {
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

  // Deterministic stars to avoid any re-render jitter
  const stars = useMemo(() => {
    return Array.from({ length: 38 }).map((_, i) => ({
      id: i,
      x: (i * 24.3) % 96 + 2,
      y: (i * 18.1) % 82 + 3,
      size: (i % 7 === 0 ? 2.5 : i % 3 === 0 ? 1.8 : 1.2),
      isTwinkle: i % 6 === 0,
      opacity: 0.3 + ((i * 7) % 5) * 0.08,
      delay: (i % 5) * 0.7,
      duration: 3.8 + (i % 3) * 0.8,
    }));
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 bg-gradient-to-b from-[#0F1B29] via-[#122336] to-[#153243] transition-colors duration-700">
      {/* Faint Muted Lavender / Teal Atmospheric Haze */}
      <div className="absolute top-0 right-1/4 w-[24rem] h-[24rem] bg-[#E8E1F8]/5 rounded-full blur-[100px]" />
      <div className="absolute bottom-1/3 left-1/6 w-72 h-72 bg-[#18B981]/5 rounded-full blur-[90px]" />

      {/* 🌙 Elegant Crescent Moon with Soft Moonlight Aura */}
      <div
        className="absolute top-5 right-6 sm:top-8 sm:right-16 transition-transform duration-300 ease-out"
        style={{ transform: `translate3d(0, ${scrollY * 0.025}px, 0)` }}
      >
        <div className="relative">
          {/* Soft moonlight glow */}
          <div className="absolute -inset-2.5 rounded-full bg-[#FFF1B8]/15 blur-lg" />
          <svg
            className="w-10 h-10 sm:w-13 sm:h-13 drop-shadow-[0_0_12px_rgba(255,241,184,0.35)]"
            viewBox="0 0 100 100"
            fill="none"
          >
            <path
              d="M50 10 A40 40 0 1 0 90 50 A30 30 0 1 1 50 10 Z"
              fill="url(#nightMoonGrad)"
            />
            <defs>
              <linearGradient id="nightMoonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFFDF8" />
                <stop offset="100%" stopColor="#FFF1B8" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>

      {/* ✨ Subtle Scattered Stars */}
      <div
        className="absolute inset-0 transition-transform duration-300 ease-out"
        style={{ transform: `translate3d(0, ${scrollY * 0.04}px, 0)` }}
      >
        {stars.map((star) => (
          <div
            key={star.id}
            className={`absolute rounded-full ${
              star.isTwinkle ? 'bg-[#FFF1B8]' : 'bg-[#E8E1F8]'
            }`}
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity,
              animation: star.isTwinkle
                ? `nightTwinkle ${star.duration}s ease-in-out infinite alternate`
                : undefined,
              animationDelay: `${star.delay}s`,
            }}
          />
        ))}
      </div>

      {/* 🌿 Night Botanical Silhouette Near the Bottom */}
      <div
        className="absolute bottom-0 left-0 right-0 h-16 sm:h-20 transition-transform duration-300 ease-out opacity-30"
        style={{ transform: `translate3d(0, ${Math.min(8, scrollY * 0.02)}px, 0)` }}
      >
        <svg
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          className="w-full h-full"
          fill="none"
        >
          <defs>
            <linearGradient id="nightBotanicalGrad" x1="0" y1="0" x2="0" y2="100%">
              <stop offset="0%" stopColor="#087F5B" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#0F1B29" stopOpacity="0.1" />
            </linearGradient>
          </defs>
          <path
            d="M0 120 L0 88 Q30 55, 50 95 Q80 48, 105 92 Q135 55, 155 96 Q185 45, 210 92 Q245 52, 270 98 Q305 45, 330 94 Q365 55, 390 98 Q425 48, 450 96 Q485 56, 510 100 Q545 46, 570 94 Q605 52, 630 98 Q665 44, 690 92 Q725 50, 750 97 Q785 45, 810 94 Q845 56, 870 98 Q905 45, 930 92 Q965 50, 990 97 Q1025 46, 1050 94 Q1085 54, 1110 98 Q1145 42, 1170 92 L1200 88 L1200 120 Z"
            fill="url(#nightBotanicalGrad)"
          />
        </svg>
      </div>

      {/* 💡 Gentle Fireflies */}
      <div className="absolute bottom-8 left-0 right-0 h-16 pointer-events-none">
        <div
          className="absolute left-[22%] bottom-4 w-1.5 h-1.5 rounded-full bg-[#FFF1B8]"
          style={{
            boxShadow: '0 0 6px #FFD866, 0 0 2px #fff',
            animation: 'fireflyA 6s ease-in-out infinite alternate',
          }}
        />
        <div
          className="absolute right-[28%] bottom-6 w-1.5 h-1.5 rounded-full bg-[#FFF1B8]"
          style={{
            boxShadow: '0 0 6px #FFD866, 0 0 2px #fff',
            animation: 'fireflyA 7s ease-in-out infinite alternate',
            animationDelay: '1.5s',
          }}
        />
      </div>

      <style>{`
        @keyframes nightTwinkle {
          0% { opacity: 0.2; transform: scale(0.9); }
          50% { opacity: 0.85; transform: scale(1.1); }
          100% { opacity: 0.3; transform: scale(0.9); }
        }
        @keyframes fireflyA {
          0% {
            transform: translate3d(0, 0, 0);
            opacity: 0.25;
          }
          50% {
            transform: translate3d(10px, -12px, 0);
            opacity: 0.75;
          }
          100% {
            transform: translate3d(-6px, -5px, 0);
            opacity: 0.3;
          }
        }
      `}</style>
    </div>
  );
};
