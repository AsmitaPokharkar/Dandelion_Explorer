import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import {
  Users,
  ArrowRight,
  TrendingUp,
  BarChart2,
  Calendar,
  CheckCircle2,
} from 'lucide-react';

export const ParentDashboard: React.FC = () => {
  const { user, progress, toggleUserMode } = useApp();
  const [activeTimeframe, setActiveTimeframe] = useState<'week' | 'month'>('week');

  const missionsCompletedCount = progress?.missionsCompleted ?? 8;
  const speciesCount = progress?.discoveriesCount ?? 12;
  const impactPoints = progress?.impactPoints ?? 28;
  const streak = progress?.streak ?? 7;
  const level = progress?.level ?? 4;
  const xp = progress?.xp ?? 340;

  // Weekly Activity Chart Data
  const weeklyData = [
    { day: 'Mon', xp: 40, scans: 2, height: 45 },
    { day: 'Tue', xp: 60, scans: 3, height: 68 },
    { day: 'Wed', xp: 30, scans: 1, height: 35 },
    { day: 'Thu', xp: 50, scans: 2, height: 58 },
    { day: 'Fri', xp: 70, scans: 4, height: 80 },
    { day: 'Sat', xp: 85, scans: 5, height: 95 },
    { day: 'Sun', xp: 40, scans: 2, height: 45 },
  ];

  // Species Discovered Breakdown
  const speciesTypes = [
    { category: 'Flora (Trees & Plants)', count: 7, pct: 58, color: 'bg-[#18B981]' },
    { category: 'Flowers & Pollinators', count: 3, pct: 25, color: 'bg-[#F58F7C]' },
    { category: 'Wildlife & Birds', count: 2, pct: 17, color: 'bg-[#0284C7]' },
  ];

  // Recent Activities
  const recentActivities = [
    {
      id: 'ra-1',
      title: 'Identified Neem Tree',
      reward: '+20 XP',
      subtitle: 'Native keystone species recorded in catalog',
      time: 'Today, 2:15 PM',
      icon: '🌿',
    },
    {
      id: 'ra-2',
      title: 'Completed Water Warrior',
      reward: '+40 XP',
      subtitle: 'Helped native sapling stay hydrated',
      time: 'Today, 11:30 AM',
      icon: '💧',
    },
    {
      id: 'ra-3',
      title: '7-Day Streak Milestone',
      reward: 'Badge Unlocked',
      subtitle: 'Consistent daily nature observation habit',
      time: 'Yesterday',
      icon: '🔥',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto w-full px-4 pt-1 pb-24 space-y-4">
      {/* Top Banner: Parent Oversight */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#087F5B] rounded-[26px] p-5 sm:p-6 text-white shadow-lg border border-[#18B981]/40">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/15 text-[11px] font-semibold tracking-wide">
            <Users className="w-3.5 h-3.5" />
            <span>Family & Educator Oversight</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
            Parent & Educator Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-[#DDF7EC] max-w-lg leading-relaxed font-normal">
            Progress report of {user?.name || 'Aarav'}'s outdoor learning, biodiversity discoveries, and eco-habits.
          </p>
        </div>

        <button
          onClick={toggleUserMode}
          className="self-start sm:self-center px-4 py-2 rounded-xl bg-white text-[#087F5B] hover:bg-[#F2FAF5] font-bold text-xs shadow-xs transition active:scale-95 cursor-pointer flex items-center gap-1.5 shrink-0"
        >
          <span>Switch to Child Mode</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 5 Core Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 p-4 rounded-[22px] border border-[#E2F0EA] dark:border-[#1e324d] shadow-xs space-y-0.5">
          <span className="text-[10px] font-semibold text-[#8A9A96] uppercase tracking-wider block">
            Progress
          </span>
          <span className="text-xl font-bold text-[#087F5B] dark:text-emerald-400 block">
            Level {level}
          </span>
          <span className="text-xs text-[#60736E] dark:text-slate-400 font-medium block">
            {xp} Total XP
          </span>
        </div>

        <div className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 p-4 rounded-[22px] border border-[#E2F0EA] dark:border-[#1e324d] shadow-xs space-y-0.5">
          <span className="text-[10px] font-semibold text-[#8A9A96] uppercase tracking-wider block">
            Active Streak
          </span>
          <span className="text-xl font-bold text-[#D97706] dark:text-amber-400 block">
            {streak} Days
          </span>
          <span className="text-xs text-[#60736E] dark:text-slate-400 font-medium block">
            Consistent Habit
          </span>
        </div>

        <div className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 p-4 rounded-[22px] border border-[#E2F0EA] dark:border-[#1e324d] shadow-xs space-y-0.5">
          <span className="text-[10px] font-semibold text-[#8A9A96] uppercase tracking-wider block">
            Species Logged
          </span>
          <span className="text-xl font-bold text-[#19342F] dark:text-white block">
            {speciesCount}
          </span>
          <span className="text-xs text-[#60736E] dark:text-slate-400 font-medium block">
            Specimens Found
          </span>
        </div>

        <div className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 p-4 rounded-[22px] border border-[#E2F0EA] dark:border-[#1e324d] shadow-xs space-y-0.5">
          <span className="text-[10px] font-semibold text-[#8A9A96] uppercase tracking-wider block">
            Quests
          </span>
          <span className="text-xl font-bold text-[#19342F] dark:text-white block">
            {missionsCompletedCount}
          </span>
          <span className="text-xs text-[#60736E] dark:text-slate-400 font-medium block">
            Completed
          </span>
        </div>

        <div className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 p-4 rounded-[22px] border border-[#E2F0EA] dark:border-[#1e324d] shadow-xs space-y-0.5 col-span-2 sm:col-span-1">
          <span className="text-[10px] font-semibold text-[#8A9A96] uppercase tracking-wider block">
            Impact
          </span>
          <span className="text-xl font-bold text-[#18B981] dark:text-emerald-400 block">
            +{impactPoints}
          </span>
          <span className="text-xs text-[#60736E] dark:text-slate-400 font-medium block">
            Eco-Credits
          </span>
        </div>
      </div>

      {/* 2 Activity & Analytics Visualizations */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Weekly Activity Chart */}
        <div className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 p-5 rounded-[24px] border border-[#E2F0EA] dark:border-[#1e324d] shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm sm:text-base text-[#19342F] dark:text-white flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-[#18B981]" />
                <span>Weekly Activity</span>
              </h3>
              <span className="text-[11px] text-[#60736E] dark:text-slate-400 font-normal">
                Time outdoors & specimens scanned
              </span>
            </div>
            <div className="flex gap-1 text-[11px] font-semibold">
              <button
                onClick={() => setActiveTimeframe('week')}
                className={`px-2 py-0.5 rounded-lg cursor-pointer ${
                  activeTimeframe === 'week' ? 'bg-[#DDF7EC] text-[#087F5B]' : 'text-[#8A9A96]'
                }`}
              >
                7 Days
              </button>
            </div>
          </div>

          {/* Bar Chart */}
          <div className="h-36 flex items-end justify-between gap-2 pt-4 px-2">
            {weeklyData.map((d, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                <div
                  className="w-full max-w-[28px] rounded-t-lg bg-[#18B981] hover:bg-[#087F5B] transition-all"
                  style={{ height: `${d.height}%` }}
                  title={`${d.xp} XP • ${d.scans} scans`}
                />
                <span className="text-[10px] font-medium text-[#60736E] dark:text-slate-400">
                  {d.day}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Species Distribution Breakdown */}
        <div className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 p-5 rounded-[24px] border border-[#E2F0EA] dark:border-[#1e324d] shadow-xs space-y-4">
          <div>
            <h3 className="font-bold text-sm sm:text-base text-[#19342F] dark:text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#087F5B]" />
              <span>Taxonomic Exploration</span>
            </h3>
            <span className="text-[11px] text-[#60736E] dark:text-slate-400 font-normal">
              Distribution across nature categories
            </span>
          </div>

          <div className="space-y-3">
            {speciesTypes.map((st, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-[#19342F] dark:text-slate-200">
                  <span>{st.category}</span>
                  <span className="text-[#60736E] dark:text-slate-400 font-normal">
                    {st.count} species ({st.pct}%)
                  </span>
                </div>
                <div className="w-full bg-[#E2F0EA] dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${st.color} rounded-full`}
                    style={{ width: `${st.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity Log */}
      <div className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 p-5 rounded-[24px] border border-[#E2F0EA] dark:border-[#1e324d] shadow-xs space-y-3">
        <h3 className="font-bold text-sm sm:text-base text-[#19342F] dark:text-white flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#18B981]" />
          <span>Recent Learning Observations</span>
        </h3>

        <div className="space-y-2">
          {recentActivities.map((act) => (
            <div
              key={act.id}
              className="p-3 rounded-2xl bg-[#F2FAF5] dark:bg-slate-800/60 border border-[#E2F0EA] dark:border-slate-700/60 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white dark:bg-slate-700 flex items-center justify-center text-lg shadow-xs">
                  {act.icon}
                </div>
                <div>
                  <h4 className="font-bold text-xs sm:text-sm text-[#19342F] dark:text-white">
                    {act.title}
                  </h4>
                  <p className="text-[11px] text-[#60736E] dark:text-slate-400 font-normal">
                    {act.subtitle}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[11px] font-bold text-[#087F5B] dark:text-emerald-300 block">
                  {act.reward}
                </span>
                <span className="text-[10px] text-[#8A9A96] block">{act.time}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
