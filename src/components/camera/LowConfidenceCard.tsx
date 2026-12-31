import React from 'react';
import { Camera, RefreshCw, SunMedium, Focus, Move3d } from 'lucide-react';

interface LowConfidenceCardProps {
  onRetake: () => void;
  confidence?: number;
  providerSource?: string;
}

export const LowConfidenceCard: React.FC<LowConfidenceCardProps> = ({
  onRetake,
  confidence,
  providerSource,
}) => {
  return (
    <div className="bg-[#FFFDF8] dark:bg-[#0c1a2e] border border-[#FFD866] rounded-[28px] p-6 text-center shadow-xl backdrop-blur-md animate-in fade-in zoom-in-95 duration-200">
      <div className="w-14 h-14 mx-auto mb-3.5 bg-[#FFF1B8] text-[#92400E] rounded-full flex items-center justify-center text-2xl shadow-xs">
        🔍
      </div>

      <h3 className="text-base sm:text-lg font-bold text-[#19342F] dark:text-[#F1FAFC] mb-1.5 leading-snug">
        I'm not confident enough to identify this yet.
      </h3>
      <p className="text-xs text-[#60736E] dark:text-slate-300 mb-4">
        Try capturing a closer, well-lit photo of the leaf or flower.
      </p>

      {confidence !== undefined && (
        <div className="inline-block px-3 py-1 rounded-full bg-[#FFF1B8]/60 border border-[#FFD866] text-xs font-semibold text-[#92400E] mb-4">
          Match Confidence: {Math.round(confidence * 100)}%
        </div>
      )}

      <div className="bg-[#F2FAF5] dark:bg-slate-800/60 rounded-2xl p-4 mb-5 text-left border border-[#E2F0EA] dark:border-slate-700/60">
        <p className="font-bold text-[#19342F] dark:text-slate-200 text-xs mb-2.5">
          Helpful nature photo tips:
        </p>
        <ul className="space-y-2 text-xs text-[#60736E] dark:text-slate-300">
          <li className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-[#DDF7EC] text-[#087F5B] flex items-center justify-center shrink-0">
              <Move3d className="w-3 h-3" />
            </span>
            <span><strong>Move closer</strong> to show distinct petal or leaf veins</span>
          </li>
          <li className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-[#DDF7EC] text-[#087F5B] flex items-center justify-center shrink-0">
              <SunMedium className="w-3 h-3" />
            </span>
            <span><strong>Improve lighting</strong> without harsh glare or shadow</span>
          </li>
          <li className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-[#DDF7EC] text-[#087F5B] flex items-center justify-center shrink-0">
              <Focus className="w-3 h-3" />
            </span>
            <span><strong>Focus on the subject</strong> and keep device steady</span>
          </li>
        </ul>
      </div>

      <button
        onClick={onRetake}
        className="w-full py-3 px-5 rounded-2xl bg-[#18B981] hover:bg-[#087F5B] text-white font-bold text-xs shadow-md shadow-emerald-500/20 flex items-center justify-center gap-2 transition-transform active:scale-95 cursor-pointer"
      >
        <RefreshCw className="w-4 h-4" />
        <span>Retake Photo</span>
      </button>
    </div>
  );
};
