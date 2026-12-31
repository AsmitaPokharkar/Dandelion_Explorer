import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import { Droplets, Sun, Moon, Sparkles, Info } from 'lucide-react';

export const VirtualTerrarium: React.FC = () => {
  const { discoveries, triggerConfetti } = useApp();
  const [moisture, setMoisture] = useState(76);
  const [isMisting, setIsMisting] = useState(false);
  const [jarTheme, setJarTheme] = useState<'day' | 'night'>('day');
  const [showEcoInfo, setShowEcoInfo] = useState(false);

  // Group user's actual discoveries into ecosystem categories
  const flowerDiscoveries = discoveries.filter((d) => d.category === 'flower');
  const animalDiscoveries = discoveries.filter((d) => d.category === 'animal');
  const plantDiscoveries = discoveries.filter((d) => d.category === 'plant');

  const biodiversityRating = Math.min(100, discoveries.length * 8 + 30);

  const handleMist = () => {
    setIsMisting(true);
    setMoisture((prev) => Math.min(100, prev + 10));
    triggerConfetti();
    setTimeout(() => setIsMisting(false), 1400);
  };

  return (
    <div className="max-w-xl mx-auto w-full px-4 pt-1 pb-24 space-y-4">
      {/* Title & Stats */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <div className="text-xs font-semibold text-[#18B981] dark:text-emerald-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Living Discovery Ecosystem</span>
          </div>
          <h1 className="text-xl font-bold text-[#19342F] dark:text-[#F1FAFC]">
            Virtual Terrarium
          </h1>
        </div>

        <button
          onClick={() => setShowEcoInfo(!showEcoInfo)}
          className="p-2.5 rounded-full bg-[#FFFDF8] dark:bg-slate-800 border border-[#E2F0EA] dark:border-slate-700 text-[#60736E] dark:text-slate-300 hover:text-[#087F5B] cursor-pointer shadow-xs transition-colors"
          title="Learn about Terrarium Science"
        >
          <Info className="w-4 h-4" />
        </button>
      </div>

      {showEcoInfo && (
        <div className="p-4 bg-[#DDF7EC]/70 dark:bg-emerald-950/40 border border-[#BEEBD6] dark:border-emerald-800/40 rounded-[20px] text-xs space-y-1.5 text-[#19342F] dark:text-slate-200 animate-in fade-in">
          <h4 className="font-bold flex items-center gap-1.5 text-[#087F5B] dark:text-emerald-300">
            🌱 How the Terrarium Works
          </h4>
          <p className="leading-relaxed font-normal">
            Every specimen you photograph and identify in nature roots a matching digital plant, flower, or pollinator into this living jar!
          </p>
        </div>
      )}

      {/* Glass Jar Simulation Container */}
      <div
        className={`relative w-full h-[380px] sm:h-[420px] rounded-[36px] border-4 overflow-hidden shadow-lg transition-colors duration-700 flex flex-col justify-between ${
          jarTheme === 'day'
            ? 'bg-gradient-to-b from-[#BFEAF7] via-[#F1FAFC] to-[#F2FAF5] border-[#FFFDF8] shadow-emerald-500/10'
            : 'bg-gradient-to-b from-[#0F1B29] via-[#122336] to-[#153243] border-slate-700/60 shadow-slate-900/30'
        }`}
      >
        {/* Glass Jar Lid Accent */}
        <div className="absolute top-0 left-0 right-0 h-5 bg-gradient-to-b from-[#A16207] to-[#78350F] rounded-t-3xl border-b border-[#451A03] shadow-xs flex items-center justify-center z-20">
          <div className="w-20 h-1 bg-[#FDE047]/40 rounded-full" />
        </div>

        {/* Ambient Sunlight / Moonlight Glow */}
        {jarTheme === 'day' ? (
          <div className="absolute top-8 right-8 w-24 h-24 bg-[#FFF1B8]/50 rounded-full blur-2xl pointer-events-none" />
        ) : (
          <div className="absolute top-8 right-8 w-20 h-20 bg-[#E8E1F8]/15 rounded-full blur-2xl pointer-events-none" />
        )}

        {/* Top Controls inside Terrarium */}
        <div className="relative z-20 pt-7 px-4 flex items-center justify-between">
          <div className="flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 text-white text-xs">
            <Droplets className="w-3.5 h-3.5 text-[#38BDF8]" />
            <span className="font-semibold">{moisture}% Moisture</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setJarTheme(jarTheme === 'day' ? 'night' : 'day')}
              className="p-2 rounded-full bg-black/40 backdrop-blur-md border border-white/20 text-white hover:bg-black/60 transition cursor-pointer"
              title="Toggle Day / Night"
            >
              {jarTheme === 'day' ? <Sun className="w-4 h-4 text-[#FFD866]" /> : <Moon className="w-4 h-4 text-[#E8E1F8]" />}
            </button>
            <button
              onClick={handleMist}
              className="px-3 py-1.5 rounded-full bg-[#18B981] hover:bg-[#087F5B] text-white text-xs font-bold backdrop-blur-md shadow-md flex items-center gap-1 cursor-pointer active:scale-95 transition"
            >
              <Droplets className="w-3.5 h-3.5" />
              <span>Mist Jar</span>
            </button>
          </div>
        </div>

        {/* Misting Particle Drops Animation */}
        {isMisting && (
          <div className="absolute inset-0 z-30 pointer-events-none flex flex-wrap justify-around items-start pt-14 animate-pulse">
            {Array.from({ length: 18 }).map((_, i) => (
              <div
                key={i}
                className="w-1.5 h-3 bg-[#38BDF8] rounded-full opacity-80 animate-bounce"
                style={{ animationDelay: `${(i % 6) * 0.12}s`, animationDuration: '0.7s' }}
              />
            ))}
          </div>
        )}

        {/* Terrarium Organisms & Flora Canvas */}
        <div className="relative flex-1 z-10 px-6 pt-2">
          {/* Fluttering butterflies/insects */}
          <div className="relative w-full h-full">
            <div
              className="absolute text-2xl transition-transform hover:scale-125 cursor-pointer"
              style={{
                top: '20%',
                left: '25%',
                animation: 'flutterA 4s ease-in-out infinite alternate',
              }}
              title="Monarch Butterfly"
            >
              🦋
            </div>

            <div
              className="absolute text-xl transition-transform hover:scale-125 cursor-pointer"
              style={{
                top: '32%',
                right: '25%',
                animation: 'flutterB 3.5s ease-in-out infinite alternate',
              }}
              title="Honeybee Pollinator"
            >
              🐝
            </div>

            {/* Middle Canopy Plants & Flowers */}
            <div className="absolute bottom-8 left-4 text-3xl transition-transform hover:scale-110 cursor-pointer">
              🌸
            </div>
            <div className="absolute bottom-10 left-16 text-4xl transition-transform hover:scale-110 cursor-pointer">
              🌿
            </div>
            <div className="absolute bottom-12 left-1/2 -translate-x-1/2 text-5xl transition-transform hover:scale-110 cursor-pointer">
              🌳
            </div>
            <div className="absolute bottom-10 right-16 text-4xl transition-transform hover:scale-110 cursor-pointer">
              🌱
            </div>
            <div className="absolute bottom-8 right-4 text-3xl transition-transform hover:scale-110 cursor-pointer">
              🌺
            </div>

            {/* Little cute caterpillar or ladybug on floor */}
            <div className="absolute bottom-1 left-28 text-lg">
              🐞
            </div>
          </div>
        </div>

        {/* Soil, Pebbles, and Moss Floor Layers */}
        <div className="relative z-10">
          {/* Moss Layer */}
          <div className="h-4 bg-gradient-to-r from-[#18B981] via-[#10B981] to-[#087F5B] opacity-90 rounded-t-lg" />
          {/* Rich Soil Layer */}
          <div className="h-7 bg-gradient-to-b from-[#78350F] to-[#451A03] flex items-center justify-center px-4">
            <div className="w-full flex justify-between text-[10px] text-amber-200/50 font-mono">
              <span>● ● ●</span>
              <span>● ● ● ●</span>
              <span>● ● ●</span>
            </div>
          </div>
        </div>

        {/* Glass Base Info Bar */}
        <div className="relative z-20 py-2.5 px-4 bg-black/40 backdrop-blur-md flex items-center justify-between text-xs text-white">
          <div className="flex items-center gap-1.5">
            <span>🌿</span>
            <span className="font-semibold">
              {discoveries.length} Organisms Active
            </span>
          </div>

          <div className="px-2.5 py-0.5 rounded-full bg-[#18B981]/25 text-[#A7F3D0] font-bold border border-[#18B981]/40">
            {biodiversityRating}% Bio-Diversity
          </div>
        </div>

        <style>{`
          @keyframes flutterA {
            0% { transform: translate3d(0, 0, 0) rotate(-6deg); }
            50% { transform: translate3d(15px, -16px, 0) rotate(8deg); }
            100% { transform: translate3d(-10px, -8px, 0) rotate(-4deg); }
          }
          @keyframes flutterB {
            0% { transform: translate3d(0, 0, 0) rotate(8deg); }
            50% { transform: translate3d(-16px, -12px, 0) rotate(-6deg); }
            100% { transform: translate3d(10px, -18px, 0) rotate(10deg); }
          }
        `}</style>
      </div>

      {/* Discovery-to-Terrarium Link Breakdown */}
      <div className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 p-5 rounded-[24px] border border-[#E2F0EA] dark:border-[#1e324d] shadow-[0_8px_30px_rgb(24,185,129,0.05)] space-y-3">
        <h3 className="font-bold text-sm sm:text-base text-[#19342F] dark:text-[#F1FAFC] flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#18B981]" />
          <span>How Real Discoveries Feed Your Terrarium</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
          <div className="p-3 rounded-2xl bg-[#F2FAF5] dark:bg-slate-800/60 border border-[#E2F0EA] dark:border-slate-700/60 space-y-0.5">
            <div className="flex items-center gap-1.5 font-bold text-[#087F5B]">
              <span>🌳</span> Flora ({plantDiscoveries.length})
            </div>
            <p className="text-[11px] text-[#60736E] dark:text-slate-400">
              Root leafy canopies, trees, and oxygen-rich moss.
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-[#F2FAF5] dark:bg-slate-800/60 border border-[#E2F0EA] dark:border-slate-700/60 space-y-0.5">
            <div className="flex items-center gap-1.5 font-bold text-[#C2410C]">
              <span>🌸</span> Flowers ({flowerDiscoveries.length})
            </div>
            <p className="text-[11px] text-[#60736E] dark:text-slate-400">
              Bloom vibrant petals, botanical buds, and floral nectar.
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-[#F2FAF5] dark:bg-slate-800/60 border border-[#E2F0EA] dark:border-slate-700/60 space-y-0.5">
            <div className="flex items-center gap-1.5 font-bold text-[#0369A1]">
              <span>🐾</span> Wildlife ({animalDiscoveries.length})
            </div>
            <p className="text-[11px] text-[#60736E] dark:text-slate-400">
              Invite butterflies, birds, bees, and pollinators.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
