import React from 'react';
import { useApp } from '../../context/AppContext.tsx';
import { Sun, Moon, BookOpen, Users, User } from 'lucide-react';

export const Header: React.FC = () => {
  const { theme, toggleTheme, userMode, toggleUserMode, progress, activeTab, setActiveTab } = useApp();

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-[#FFFDF8]/85 dark:bg-[#0c1a2e]/85 border-b border-[#E2F0EA]/80 dark:border-[#1e324d] shadow-[0_2px_12px_rgba(24,185,129,0.04)] transition-colors">
      <div className="max-w-xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#18B981] to-[#FFD866] flex items-center justify-center text-base shadow-[0_2px_8px_rgba(24,185,129,0.2)]">
            🌼
          </div>
          <span className="font-bold text-lg tracking-tight text-[#087F5B] dark:text-[#34D399]">
            Dandelion
          </span>
        </div>

        {/* Right side controls: Mode Toggle, Journal, Theme Toggle & Level badge */}
        <div className="flex items-center gap-2">
          {/* User Mode Toggle: Mint Profile Pill */}
          <button
            onClick={toggleUserMode}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
              userMode === 'parent'
                ? 'bg-[#E8E1F8] text-[#5B21B6] border border-[#DDD6FE] shadow-xs'
                : 'bg-[#DDF7EC] hover:bg-[#c9f2e0] text-[#087F5B] dark:bg-emerald-950/60 dark:text-emerald-300 border border-[#BEEBD6] dark:border-emerald-800/60 shadow-xs'
            }`}
            title={`Switch to ${userMode === 'child' ? 'Parent' : 'Child'} Mode`}
          >
            {userMode === 'parent' ? (
              <>
                <Users className="w-3.5 h-3.5 text-[#5B21B6]" />
                <span>Parent</span>
              </>
            ) : (
              <>
                <User className="w-3.5 h-3.5 text-[#087F5B] dark:text-emerald-400" />
                <span>Child</span>
              </>
            )}
          </button>

          {/* Quick Journal access */}
          <button
            onClick={() => setActiveTab('journal')}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition cursor-pointer border ${
              activeTab === 'journal'
                ? 'bg-[#18B981] text-white border-[#18B981] shadow-xs'
                : 'bg-[#FFFDF8] hover:bg-[#F2FAF5] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#60736E] dark:text-slate-300 border-[#E2F0EA] dark:border-slate-700 shadow-xs'
            }`}
            title="Open Nature Journal"
          >
            <BookOpen className="w-3.5 h-3.5" />
          </button>

          {/* Clean Circular Day/Night Toggle */}
          <button
            onClick={toggleTheme}
            className="w-8 h-8 rounded-full bg-[#FFFDF8] hover:bg-[#F2FAF5] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#60736E] dark:text-slate-300 border border-[#E2F0EA] dark:border-slate-700 flex items-center justify-center transition-transform active:scale-95 shadow-xs cursor-pointer"
            title={`Switch to ${theme === 'day' ? 'Starry Night' : 'Day Sky'} Theme`}
          >
            {theme === 'day' ? (
              <Sun className="w-4 h-4 text-[#F59E0B]" />
            ) : (
              <Moon className="w-4 h-4 text-[#818CF8]" />
            )}
          </button>

          {/* Compact Green Level Badge */}
          <div className="px-2.5 py-1 rounded-full bg-[#DDF7EC] dark:bg-emerald-950/60 border border-[#BEEBD6] dark:border-emerald-800/60 text-[#087F5B] dark:text-emerald-300 text-xs font-bold shadow-xs">
            Lvl {progress?.level ?? 4}
          </div>
        </div>
      </div>
    </header>
  );
};
