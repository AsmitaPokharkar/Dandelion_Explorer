import React from 'react';
import { useApp, AppTab } from '../../context/AppContext.tsx';
import {
  Home,
  Camera,
  CheckSquare,
  Flower2,
  User,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { activeTab, setActiveTab } = useApp();

  const navItems: { id: AppTab; label: string; icon: React.ReactNode; isAction?: boolean }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-5 h-5 stroke-[1.8]" /> },
    { id: 'tasks', label: 'Tasks', icon: <CheckSquare className="w-5 h-5 stroke-[1.8]" /> },
    {
      id: 'scan',
      label: 'Scan',
      icon: <Camera className="w-6 h-6 stroke-[2]" />,
      isAction: true,
    },
    { id: 'terrarium', label: 'Terrarium', icon: <Flower2 className="w-5 h-5 stroke-[1.8]" /> },
    { id: 'profile', label: 'Profile', icon: <User className="w-5 h-5 stroke-[1.8]" /> },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 backdrop-blur-xl bg-[#FFFDF8]/90 dark:bg-[#0c1a2e]/90 border-t border-[#E2F0EA] dark:border-[#1e324d] shadow-[0_-4px_25px_rgba(24,185,129,0.06)] pb-safe">
      <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-around">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;

          if (item.isAction) {
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className="relative -top-4 p-1.5 rounded-full bg-[#DDF7EC] dark:bg-emerald-950/70 border-2 border-[#18B981]/30 shadow-[0_8px_20px_rgba(24,185,129,0.25)] transform active:scale-95 transition-all cursor-pointer animate-breathe"
                title="Scan Nature"
              >
                <div className="w-12 h-12 rounded-full bg-[#18B981] hover:bg-[#087F5B] flex items-center justify-center text-white border-2 border-[#FFFDF8] dark:border-[#0c1a2e] shadow-md transition-colors">
                  {item.icon}
                </div>
              </button>
            );
          }

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center w-14 h-full transition-colors cursor-pointer ${
                isActive
                  ? 'text-[#18B981] dark:text-[#34D399] font-bold'
                  : 'text-[#60736E] dark:text-[#8A9A96] hover:text-[#19342F] dark:hover:text-[#F1FAFC]'
              }`}
            >
              <div className={`p-1 rounded-xl transition ${isActive ? 'bg-[#DDF7EC] dark:bg-emerald-950/50' : ''}`}>
                {item.icon}
              </div>
              <span className="text-[11px] leading-tight font-medium mt-0.5">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
