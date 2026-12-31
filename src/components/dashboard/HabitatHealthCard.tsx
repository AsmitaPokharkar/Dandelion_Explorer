import React, { useState } from 'react';
import { HabitatHealthScore } from '../../types/index.ts';
import { Activity, Droplets, Thermometer, Sparkles, Wind, ChevronDown, ChevronUp } from 'lucide-react';

interface HabitatHealthCardProps {
  habitatScore: HabitatHealthScore;
}

export const HabitatHealthCard: React.FC<HabitatHealthCardProps> = ({ habitatScore }) => {
  const [expanded, setExpanded] = useState(false);

  // SVG circular gauge math
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (habitatScore.score / 100) * circumference;

  return (
    <div className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 backdrop-blur-md rounded-[24px] p-5 border border-[#E2F0EA] dark:border-[#1e324d] shadow-[0_8px_30px_rgb(24,185,129,0.05)] space-y-4 transition-all">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#DDF7EC] text-[#087F5B] dark:bg-emerald-950/60 dark:text-emerald-300 flex items-center justify-center">
            <Activity className="w-4 h-4 stroke-[2]" />
          </div>
          <div>
            <h3 className="font-bold text-base text-[#19342F] dark:text-[#F1FAFC]">
              Habitat Health Score
            </h3>
            <span className="text-xs font-semibold text-[#18B981] dark:text-emerald-400">
              {habitatScore.label}
            </span>
          </div>
        </div>

        <button
          onClick={() => setExpanded(!expanded)}
          className="text-xs font-semibold text-[#60736E] hover:text-[#087F5B] dark:text-slate-400 dark:hover:text-emerald-300 flex items-center gap-1 cursor-pointer transition-colors"
        >
          <span>{expanded ? 'Hide Details' : 'View Factors'}</span>
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Main Score Display with Circular Gauge */}
      <div className="flex items-center gap-4 bg-[#F2FAF5] dark:bg-[#122336]/60 p-4 rounded-2xl border border-[#E2F0EA] dark:border-[#1e324d]/60">
        <div className="relative w-22 h-22 shrink-0 flex items-center justify-center">
          <svg className="w-22 h-22 transform -rotate-90" viewBox="0 0 100 100">
            {/* Background Ring */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              className="text-[#DDF7EC] dark:text-slate-700/60"
              strokeWidth="8"
              stroke="currentColor"
              fill="transparent"
            />
            {/* Progress Arc */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              className="text-[#18B981] transition-all duration-1000 ease-out"
              strokeWidth="8"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              stroke="currentColor"
              fill="transparent"
            />
          </svg>
          {/* Centered Score */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-extrabold text-[#087F5B] dark:text-emerald-300 leading-none">
              {habitatScore.score}
            </span>
            <span className="text-[10px] font-semibold text-[#8A9A96] dark:text-slate-400 mt-0.5">/ 100</span>
          </div>
        </div>

        <div className="space-y-1.5 flex-1 min-w-0">
          <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#DDF7EC] text-[#087F5B] dark:bg-emerald-950/70 dark:text-emerald-300 text-[11px] font-semibold">
            <Sparkles className="w-3 h-3 text-[#18B981]" />
            <span>Thriving Sanctuary</span>
          </div>
          <p className="text-xs text-[#60736E] dark:text-slate-300 leading-relaxed font-normal">
            {habitatScore.recommendation}
          </p>
        </div>
      </div>

      {/* Breakdown Factors (Animated Progress Bars) */}
      {expanded && (
        <div className="space-y-3 pt-2 border-t border-[#E2F0EA] dark:border-slate-800 text-xs animate-in slide-in-from-top-2">
          {/* 1. Species Diversity (30%) */}
          <div className="space-y-1">
            <div className="flex justify-between font-semibold text-[#19342F] dark:text-slate-200">
              <span className="flex items-center gap-1.5">
                <span>🌿</span>
                <span>Species Diversity & Native Ratio (30%)</span>
              </span>
              <span className="text-[#087F5B] dark:text-emerald-400 font-bold">
                {habitatScore.breakdown.speciesDiversity} / 100
              </span>
            </div>
            <div className="w-full bg-[#E2F0EA] dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#18B981] rounded-full transition-all duration-700"
                style={{ width: `${habitatScore.breakdown.speciesDiversity}%` }}
              />
            </div>
          </div>

          {/* 2. Soil Moisture (25%) */}
          <div className="space-y-1">
            <div className="flex justify-between font-semibold text-[#19342F] dark:text-slate-200">
              <span className="flex items-center gap-1.5">
                <Droplets className="w-3.5 h-3.5 text-[#0284C7]" />
                <span>Soil Moisture & Hydration (25%)</span>
              </span>
              <span className="text-[#0284C7] dark:text-sky-400 font-bold">
                {habitatScore.breakdown.soilMoisture} / 100
              </span>
            </div>
            <div className="w-full bg-[#E2F0EA] dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#38BDF8] rounded-full transition-all duration-700"
                style={{ width: `${habitatScore.breakdown.soilMoisture}%` }}
              />
            </div>
          </div>

          {/* 3. Temperature Comfort (20%) */}
          <div className="space-y-1">
            <div className="flex justify-between font-semibold text-[#19342F] dark:text-slate-200">
              <span className="flex items-center gap-1.5">
                <Thermometer className="w-3.5 h-3.5 text-[#F59E0B]" />
                <span>Microclimate Temperature Comfort (20%)</span>
              </span>
              <span className="text-[#D97706] dark:text-amber-400 font-bold">
                {habitatScore.breakdown.temperatureScore} / 100
              </span>
            </div>
            <div className="w-full bg-[#E2F0EA] dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#FFD866] rounded-full transition-all duration-700"
                style={{ width: `${habitatScore.breakdown.temperatureScore}%` }}
              />
            </div>
          </div>

          {/* 4. Local Biodiversity (15%) */}
          <div className="space-y-1">
            <div className="flex justify-between font-semibold text-[#19342F] dark:text-slate-200">
              <span className="flex items-center gap-1.5">
                <span>🐝</span>
                <span>Pollinators & Wildlife Presence (15%)</span>
              </span>
              <span className="text-[#7C3AED] dark:text-purple-400 font-bold">
                {habitatScore.breakdown.biodiversityScore} / 100
              </span>
            </div>
            <div className="w-full bg-[#E2F0EA] dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#A78BFA] rounded-full transition-all duration-700"
                style={{ width: `${habitatScore.breakdown.biodiversityScore}%` }}
              />
            </div>
          </div>

          {/* 5. Air Quality Index (10%) */}
          <div className="space-y-1">
            <div className="flex justify-between font-semibold text-[#19342F] dark:text-slate-200">
              <span className="flex items-center gap-1.5">
                <Wind className="w-3.5 h-3.5 text-[#0D9488]" />
                <span>Canopy Air Quality Index (10%)</span>
              </span>
              <span className="text-[#0D9488] dark:text-teal-400 font-bold">
                {habitatScore.breakdown.airQualityScore} / 100
              </span>
            </div>
            <div className="w-full bg-[#E2F0EA] dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#2DD4BF] rounded-full transition-all duration-700"
                style={{ width: `${habitatScore.breakdown.airQualityScore}%` }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
