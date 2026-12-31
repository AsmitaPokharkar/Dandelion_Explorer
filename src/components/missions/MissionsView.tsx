import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import {
  CheckCircle2,
  Clock,
  Sparkles,
  ShieldCheck,
  Compass,
  ArrowRight,
  Loader2,
  Check,
} from 'lucide-react';

export const MissionsView: React.FC = () => {
  const { missions, completeMission, progress, setActiveTab } = useApp();
  const [filter, setFilter] = useState<'available' | 'completed'>('available');
  const [completingId, setCompletingId] = useState<string | null>(null);

  const availableMissions = missions.filter((m) => m.status === 'available');
  const completedMissions = missions.filter((m) => m.status === 'completed');

  const displayedMissions = filter === 'available' ? availableMissions : completedMissions;

  const handleComplete = async (missionId: string) => {
    setCompletingId(missionId);
    try {
      await completeMission(missionId);
    } catch (err) {
      console.error('Failed to complete mission:', err);
    } finally {
      setCompletingId(null);
    }
  };

  return (
    <div className="max-w-xl mx-auto w-full px-4 pt-1 pb-24 space-y-4">
      {/* Header & Stats */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <div className="text-xs font-semibold text-[#18B981] dark:text-emerald-400 flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5" />
            <span>Outdoor Nature Quests</span>
          </div>
          <h1 className="text-xl font-bold text-[#19342F] dark:text-[#F1FAFC]">
            Scout Adventures
          </h1>
        </div>

        <div className="px-3 py-1.5 rounded-full bg-[#DDF7EC] dark:bg-emerald-950/60 border border-[#BEEBD6] flex items-center gap-1.5">
          <Check className="w-3.5 h-3.5 text-[#087F5B] stroke-[2.5]" />
          <span className="text-xs font-bold text-[#087F5B] dark:text-emerald-300">
            {progress?.missionsCompleted ?? 0} Completed
          </span>
        </div>
      </div>

      {/* Featured Today's Adventure Card */}
      <div className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 rounded-[24px] p-5 sm:p-6 border border-[#E2F0EA] dark:border-[#1e324d] shadow-[0_8px_30px_rgb(24,185,129,0.05)] relative overflow-hidden space-y-4">
        {/* Decorative Compass watermark */}
        <div className="absolute -top-3 -right-3 w-24 h-24 opacity-5 pointer-events-none text-[#F58F7C]">
          <Compass className="w-full h-full stroke-[1]" />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">🌸</span>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#F58F7C]">
                Today's Adventure
              </div>
              <h2 className="text-lg font-bold text-[#19342F] dark:text-[#F1FAFC]">
                The Color Hunt
              </h2>
            </div>
          </div>

          <div className="px-3 py-1 rounded-full bg-[#FFD6C2]/60 text-[#C2410C] text-xs font-bold flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#F58F7C]" />
            <span>+40 XP</span>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-[#60736E] dark:text-slate-300 leading-relaxed font-normal">
          Find and scan 3 flowers with different bright colors in your neighborhood or garden trail.
        </p>

        {/* Progress Bar & Counter */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-semibold text-[#60736E] dark:text-slate-300">
            <span>Adventure Progress</span>
            <span className="text-[#087F5B] dark:text-emerald-400">2 / 3 Found (66%)</span>
          </div>
          <div className="w-full bg-[#E2F0EA] dark:bg-slate-800 h-2.5 rounded-full overflow-hidden p-0.5">
            <div className="h-full bg-[#18B981] rounded-full w-2/3 transition-all duration-700" />
          </div>
        </div>

        {/* CTA Button */}
        <button
          onClick={() => setActiveTab('scan')}
          className="w-full py-3 px-5 rounded-2xl bg-[#18B981] hover:bg-[#087F5B] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition active:scale-95 cursor-pointer"
        >
          <span>Start Adventure</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Safe Explorer Notice */}
      <div className="p-3.5 rounded-2xl bg-[#FFFDF8] dark:bg-[#0c1a2e]/60 border border-[#E2F0EA] dark:border-[#1e324d] flex items-start gap-2.5 text-xs text-[#60736E] dark:text-slate-300 shadow-xs">
        <ShieldCheck className="w-4 h-4 text-[#18B981] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-[#19342F] dark:text-white">Safe Explorer Pledge:</strong> Observe creatures from a respectful distance. Never touch unknown plants or wild berries. Always explore outdoors with an adult partner!
        </p>
      </div>

      {/* Tabs: Active Quests vs Completed */}
      <div className="grid grid-cols-2 gap-2 p-1 bg-[#F2FAF5] dark:bg-slate-800/60 rounded-2xl border border-[#E2F0EA] dark:border-slate-700/60">
        <button
          onClick={() => setFilter('available')}
          className={`py-2 px-3 rounded-xl font-semibold text-xs transition cursor-pointer flex items-center justify-center gap-1.5 ${
            filter === 'available'
              ? 'bg-[#18B981] text-white shadow-xs'
              : 'text-[#60736E] dark:text-slate-300 hover:text-[#19342F]'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Active Quests ({availableMissions.length})</span>
        </button>
        <button
          onClick={() => setFilter('completed')}
          className={`py-2 px-3 rounded-xl font-semibold text-xs transition cursor-pointer flex items-center justify-center gap-1.5 ${
            filter === 'completed'
              ? 'bg-[#18B981] text-white shadow-xs'
              : 'text-[#60736E] dark:text-slate-300 hover:text-[#19342F]'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Completed ({completedMissions.length})</span>
        </button>
      </div>

      {/* Mission Cards List */}
      {displayedMissions.length === 0 ? (
        <div className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/80 rounded-[24px] p-8 text-center border border-[#E2F0EA] dark:border-slate-800 text-[#60736E] dark:text-slate-400 space-y-2">
          <span className="text-3xl block">🌱</span>
          <h3 className="font-bold text-base text-[#19342F] dark:text-slate-200">
            {filter === 'available'
              ? 'All quests currently completed!'
              : 'No completed adventures yet.'}
          </h3>
          <p className="text-xs max-w-xs mx-auto">
            {filter === 'available'
              ? 'Scan new plants or animals with the camera to unlock fresh smart missions!'
              : 'Complete your first exploration task above to earn bonus XP and scout ranks!'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {displayedMissions.map((mission) => {
            const isCompleted = mission.status === 'completed';
            const isWorking = completingId === mission.id;

            return (
              <div
                key={mission.id}
                className={`bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 rounded-[22px] p-4 sm:p-5 border shadow-xs space-y-3 transition ${
                  isCompleted
                    ? 'border-[#BEEBD6] bg-[#F2FAF5] dark:bg-emerald-950/20'
                    : 'border-[#E2F0EA] dark:border-[#1e324d]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-[#DDF7EC] text-[#087F5B] dark:bg-emerald-950/60 dark:text-emerald-300 flex items-center justify-center text-xl shrink-0">
                      {mission.icon || (mission.category === 'flower' ? '🌸' : mission.category === 'animal' ? '🐾' : '🌱')}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm sm:text-base text-[#19342F] dark:text-[#F1FAFC]">
                        {mission.title}
                      </h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#F2FAF5] dark:bg-slate-800 text-[#60736E] dark:text-slate-300 capitalize">
                          {mission.difficulty}
                        </span>
                        <span className="text-[10px] text-[#8A9A96] capitalize">
                          {mission.category} exploration
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <span className="px-2.5 py-1 rounded-full bg-[#FFF1B8]/60 text-[#92400E] font-bold text-xs block">
                      +{mission.xpReward} XP
                    </span>
                  </div>
                </div>

                <p className="text-xs text-[#60736E] dark:text-slate-300 leading-relaxed font-normal">
                  {mission.description}
                </p>

                <div className="pt-1 flex items-center justify-between border-t border-[#E2F0EA] dark:border-slate-800">
                  <span className="text-[11px] text-[#8A9A96]">
                    Impact: +{Math.round(mission.xpReward / 10) || 4} conservation points
                  </span>

                  {!isCompleted ? (
                    <button
                      onClick={() => handleComplete(mission.id)}
                      disabled={isWorking}
                      className="py-1.5 px-3 rounded-xl bg-[#DDF7EC] hover:bg-[#c9f2e0] text-[#087F5B] font-semibold text-xs flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                    >
                      {isWorking ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Completing...</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Mark Done</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#087F5B]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Completed</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
