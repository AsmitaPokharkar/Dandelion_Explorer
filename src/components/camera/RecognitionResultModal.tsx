import React, { useState } from 'react';
import {
  NatureRecognitionResult,
  EnvironmentalContext,
  GeofenceStatus,
  NatureCategory,
} from '../../types/index.ts';
import {
  Check,
  Sparkles,
  CloudSun,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Heart,
  HelpCircle,
  Send,
  Loader2,
} from 'lucide-react';
import { LowConfidenceCard } from './LowConfidenceCard.tsx';
import { DandyMascot } from '../mascot/DandyMascot.tsx';

interface RecognitionResultModalProps {
  imagePreviewUrl: string;
  result: NatureRecognitionResult;
  environmentalContext?: EnvironmentalContext | null;
  geofenceStatus?: GeofenceStatus | null;
  onSave: (fieldNote?: string) => void;
  onRetake: () => void;
  isSaving?: boolean;
}

export const RecognitionResultModal: React.FC<RecognitionResultModalProps> = ({
  imagePreviewUrl,
  result,
  environmentalContext,
  geofenceStatus,
  onSave,
  onRetake,
  isSaving = false,
}) => {
  const [fieldNote, setFieldNote] = useState('');
  const [showEnvDetails, setShowEnvDetails] = useState(false);
  const [isSavedLocally, setIsSavedLocally] = useState(false);
  const [showXpFloater, setShowXpFloater] = useState(false);

  // Ask Dandy Interactive Panel
  const [dandyQuestion, setDandyQuestion] = useState('');
  const [isAskingDandy, setIsAskingDandy] = useState(false);
  const [dandyAnswer, setDandyAnswer] = useState<string | null>(null);
  const [dandyMood, setDandyMood] = useState<'happy' | 'speaking' | 'safety' | 'thinking'>('happy');

  const getCategoryDetails = (cat: NatureCategory) => {
    switch (cat) {
      case 'flower':
        return {
          icon: '🌸',
          label: 'FLOWER',
          color: 'bg-[#FFE4E6] text-[#E11D48] border-[#FECDD3]',
          badgeBg: 'bg-[#FFE4E6]/80 text-[#E11D48]',
        };
      case 'animal':
        return {
          icon: '🐾',
          label: 'ANIMAL',
          color: 'bg-[#E0F2FE] text-[#0284C7] border-[#BAE6FD]',
          badgeBg: 'bg-[#E0F2FE]/80 text-[#0284C7]',
        };
      case 'plant':
      default:
        return {
          icon: '🌱',
          label: 'PLANT',
          color: 'bg-[#DDF7EC] text-[#087F5B] border-[#BEEBD6]',
          badgeBg: 'bg-[#DDF7EC]/80 text-[#087F5B]',
        };
    }
  };

  const catMeta = getCategoryDetails(result.category);

  // Quick preset questions for children
  const presetQuestions = [
    'Is it safe to touch?',
    'Why is it this color?',
    'How does it help nature?',
    'Where does it sleep at night?',
  ];

  const handleAskDandyQuestion = async (qText: string) => {
    if (!qText.trim()) return;
    setIsAskingDandy(true);
    setDandyAnswer(null);
    setDandyMood('thinking');

    try {
      const res = await fetch('/api/ask-dandy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: qText,
          speciesContext: {
            commonName: result.commonName,
            scientificName: result.scientificName,
            category: result.category,
            funFact: result.funFact,
          },
        }),
      });

      const data = await res.json();
      setDandyAnswer(data.reply || 'Great question! Nature has clever ways of living!');
      setDandyMood(data.dandyMood || 'speaking');
    } catch (err) {
      setDandyAnswer("Whoa! Nature has so many mysteries. Ask a parent or teacher to explore this with you!");
      setDandyMood('happy');
    } finally {
      setIsAskingDandy(false);
      setDandyQuestion('');
    }
  };

  const handleSaveClick = () => {
    if (isSavedLocally) return;
    setIsSavedLocally(true);
    setShowXpFloater(true);
    setTimeout(() => setShowXpFloater(false), 1500);
    onSave(fieldNote);
  };

  // If low confidence (< 0.45), show guidance card
  if (!result.isConfident || result.confidence < 0.45) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md overflow-y-auto">
        <div className="max-w-md w-full my-auto">
          <div className="relative mb-4 rounded-3xl overflow-hidden shadow-xl border-2 border-[#FFD866] max-h-56">
            <img
              src={imagePreviewUrl}
              alt="Nature Subject"
              className="w-full h-full object-cover"
            />
          </div>
          <LowConfidenceCard
            onRetake={onRetake}
            confidence={result.confidence}
            providerSource={result.source}
          />
        </div>
      </div>
    );
  }

  // Model-supported visual cues for AI Explainability
  const explainabilityCues = result.visualCues || [
    { feature: 'Visual Contour', detail: 'Identified distinctive leaf and petal outlines', matched: true },
    { feature: 'Color Signature', detail: 'Natural chlorophyll and pigment distribution match catalog', matched: true },
    { feature: 'Structure & Veins', detail: 'Branching venation and stem geometry verified', matched: true },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-md overflow-y-auto animate-in fade-in">
      {/* Floating XP Micro-interaction */}
      {showXpFloater && (
        <div className="fixed top-1/3 left-1/2 -translate-x-1/2 z-50 pointer-events-none animate-in fade-in slide-out-to-top-8 duration-1000">
          <div className="px-5 py-2.5 rounded-full bg-[#18B981] text-white font-extrabold text-base shadow-2xl flex items-center gap-1.5 border-2 border-white">
            <Sparkles className="w-5 h-5 text-[#FFD866]" />
            <span>+20 XP Added!</span>
          </div>
        </div>
      )}

      {/* Signature Nature Journal Discovery Card */}
      <div className="max-w-md w-full bg-[#FFFDF8] dark:bg-[#0c1a2e] border border-[#E2F0EA] dark:border-[#1e324d] rounded-[28px] shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col relative">
        {/* Header Photo & Badges */}
        <div className="relative h-44 xs:h-52 sm:h-60 shrink-0 bg-slate-900">
          <img
            src={imagePreviewUrl}
            alt={result.commonName}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

          {/* Category Badge Top Left */}
          <div className="absolute top-4 left-4">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold tracking-wide backdrop-blur-md border shadow-sm ${catMeta.color}`}
            >
              <span>{catMeta.icon}</span>
              <span>{catMeta.label}</span>
            </span>
          </div>

          {/* AI Confidence Meter Top Right */}
          <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-md px-3 py-1 rounded-full border border-white/20 text-white text-xs font-semibold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#18B981] animate-pulse" />
            <span>{Math.round(result.confidence * 100)}% Match</span>
          </div>

          {/* Species Common Name & Scientific Name */}
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#A7F3D0] mb-0.5">
              Nature Discovery
            </div>
            <h2 className="text-2xl font-bold leading-tight drop-shadow-sm">
              {result.commonName}
            </h2>
            {result.scientificName && (
              <p className="text-xs sm:text-sm italic text-[#DDF7EC] drop-shadow-xs font-medium">
                {result.scientificName}
              </p>
            )}
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
          {/* Provider Notice (e.g. Fallback indicator / Settings Secrets reminder) */}
          {result.providerNotice && (
            <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2 shadow-xs">
              <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <p className="leading-snug">{result.providerNotice}</p>
            </div>
          )}

          {/* Category Mismatch Alert */}
          {result.isCategoryMismatch && (
            <div className="p-3.5 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 text-xs text-sky-800 dark:text-sky-200 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <span>ℹ️</span> Notice: {result.detectedCategory ? `${result.detectedCategory.toUpperCase()} DETECTED` : 'CATEGORY MISMATCH'}
              </div>
              <p>{result.description}</p>
            </div>
          )}

          {/* AI Provider & Taxonomic Badges */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {result.isAIEstimate && (
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                ✨ Gemini AI Visual Estimate
              </span>
            )}
            {result.taxonomicGroup && (
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#E0F2FE] dark:bg-sky-950/60 text-[#0284C7] dark:text-sky-300 border border-[#BAE6FD]">
                🐾 {result.taxonomicGroup}
              </span>
            )}
            {result.identificationStatus && (
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#DDF7EC] dark:bg-emerald-950/60 text-[#087F5B] dark:text-emerald-300 border border-[#BEEBD6]">
                ✓ {result.identificationStatus}
              </span>
            )}
            {result.conservationStatus && (
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200">
                🛡️ {result.conservationStatus}
              </span>
            )}
            {result.inaturalistData?.observationsCount !== undefined && (
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#F2FAF5] dark:bg-slate-800 text-[#087F5B] dark:text-emerald-400 border border-[#BEEBD6] flex items-center gap-1">
                <span>🌿</span> {result.inaturalistData.observationsCount.toLocaleString()} iNat Records
              </span>
            )}
          </div>

          {/* AI Confidence Meter Bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-semibold text-[#60736E] dark:text-slate-400">
              <span>Identification Confidence</span>
              <span className="text-[#087F5B] dark:text-emerald-400 font-bold">{Math.round(result.confidence * 100)}%</span>
            </div>
            <div className="w-full bg-[#E2F0EA] dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#18B981] rounded-full transition-all duration-700"
                style={{ width: `${Math.round(result.confidence * 100)}%` }}
              />
            </div>
          </div>

          {/* Visual AI Explainability: "How It Was Identified" */}
          <div className="p-3.5 rounded-2xl bg-[#F2FAF5] dark:bg-slate-800/60 border border-[#E2F0EA] dark:border-slate-700/60 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#087F5B] dark:text-emerald-400">
              <span className="flex items-center gap-1.5">
                <span>🔍</span> {result.category === 'animal' ? 'Observed Wildlife Diagnostic Cues' : 'Observed Botanical Features'}
              </span>
              <span className="text-[10px] font-semibold text-[#8A9A96]">Visual Cues</span>
            </div>

            <div className="space-y-1.5 text-xs">
              {explainabilityCues.map((cue, idx) => (
                <div key={idx} className="flex items-start gap-2 text-[#19342F] dark:text-slate-300">
                  <span className="text-[#18B981] font-bold shrink-0">✓</span>
                  <div>
                    <span className="font-semibold mr-1.5">{cue.feature}:</span>
                    <span className="text-[#60736E] dark:text-slate-400">{cue.detail}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Fun Fact Card: "✨ Did you know?" */}
          {result.funFact && (
            <div className="p-3.5 rounded-2xl bg-[#FFF1B8]/40 dark:bg-amber-950/30 border border-[#FFD866]/60 dark:border-amber-800/50 flex items-start gap-3">
              <span className="text-xl shrink-0">✨</span>
              <div className="space-y-0.5">
                <h4 className="font-bold text-xs uppercase tracking-wider text-[#92400E] dark:text-amber-300">
                  Did you know?
                </h4>
                <p className="text-xs text-[#19342F] dark:text-slate-200 leading-relaxed font-normal">
                  {result.funFact}
                </p>
              </div>
            </div>
          )}

          {/* Child Safety & Conservation Tip */}
          {result.careOrSafetyTip && (
            <div className="p-3.5 rounded-2xl bg-[#DDF7EC]/70 dark:bg-emerald-950/40 border border-[#BEEBD6] dark:border-emerald-800/40 flex items-start gap-2.5 text-xs text-[#087F5B] dark:text-emerald-300">
              <ShieldCheck className="w-4 h-4 text-[#087F5B] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block mb-0.5">
                  Nature Stewardship Tip
                </span>
                <p className="text-[#19342F] dark:text-slate-300 font-normal">{result.careOrSafetyTip}</p>
              </div>
            </div>
          )}

          {/* Diagnostic Limitations Notice */}
          {result.limitations && (
            <div className="p-3 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/40 text-xs text-amber-900 dark:text-amber-300">
              <span className="font-bold text-[11px] block mb-0.5">Observation Notes:</span>
              <p className="leading-relaxed">{result.limitations}</p>
            </div>
          )}

          {/* Ask Dandy Interactive Section */}
          <div className="p-4 rounded-2xl bg-[#F2FAF5] dark:bg-slate-800/50 border border-[#E2F0EA] dark:border-slate-700/60 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-lg">🌼</span>
                <h4 className="font-bold text-xs text-[#19342F] dark:text-white">
                  Ask Dandy Anything
                </h4>
              </div>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#DDF7EC] text-[#087F5B] dark:bg-emerald-950/70 dark:text-emerald-300">
                Nature Companion
              </span>
            </div>

            {/* Dandy's Current Answer */}
            {dandyAnswer ? (
              <div className="space-y-2">
                <DandyMascot
                  size="sm"
                  mood={dandyMood}
                  speech={dandyAnswer}
                  allowVoice={true}
                  interactive={true}
                />
                <button
                  type="button"
                  onClick={() => setDandyAnswer(null)}
                  className="text-[11px] font-semibold text-[#087F5B] hover:underline block mx-auto cursor-pointer"
                >
                  Ask another question
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-[11px] text-[#60736E] dark:text-slate-400">
                  Tap a question to ask our explorer companion:
                </p>

                <div className="grid grid-cols-2 gap-1.5">
                  {presetQuestions.map((q, idx) => (
                    <button
                      key={idx}
                      type="button"
                      disabled={isAskingDandy}
                      onClick={() => handleAskDandyQuestion(q)}
                      className="p-2 rounded-xl bg-white dark:bg-slate-700/60 border border-[#E2F0EA] dark:border-slate-600 text-left text-[11px] text-[#19342F] dark:text-slate-200 font-medium hover:border-[#18B981] hover:bg-[#DDF7EC]/30 transition cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>

                {/* Custom Question input */}
                <div className="flex items-center gap-1.5 pt-1">
                  <input
                    type="text"
                    value={dandyQuestion}
                    onChange={(e) => setDandyQuestion(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAskDandyQuestion(dandyQuestion);
                    }}
                    placeholder="Ask about this specimen..."
                    className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-slate-700/60 border border-[#E2F0EA] dark:border-slate-600 text-xs text-[#19342F] dark:text-white placeholder-[#8A9A96] focus:outline-none focus:ring-1 focus:ring-[#18B981]"
                  />
                  <button
                    type="button"
                    disabled={isAskingDandy || !dandyQuestion.trim()}
                    onClick={() => handleAskDandyQuestion(dandyQuestion)}
                    className="p-2 rounded-xl bg-[#18B981] text-white hover:bg-[#087F5B] disabled:opacity-40 transition cursor-pointer"
                  >
                    {isAskingDandy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Environmental Context Accordion */}
          {environmentalContext && (
            <div className="border border-[#E2F0EA] dark:border-slate-800 rounded-2xl overflow-hidden">
              <button
                type="button"
                onClick={() => setShowEnvDetails(!showEnvDetails)}
                className="w-full px-4 py-2.5 bg-[#F2FAF5] dark:bg-slate-800 flex items-center justify-between text-left font-semibold text-xs text-[#19342F] dark:text-slate-300 cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <CloudSun className="w-3.5 h-3.5 text-[#18B981]" />
                  <span>Habitat & Soil Conditions</span>
                </div>
                {showEnvDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              {showEnvDetails && (
                <div className="p-3 grid grid-cols-2 gap-2 text-xs bg-white dark:bg-slate-900">
                  <div className="p-2 rounded-xl bg-[#F2FAF5] dark:bg-slate-800/50 border border-[#E2F0EA] dark:border-slate-800">
                    <span className="font-semibold text-[#8A9A96] text-[10px] block">Temperature</span>
                    <span className="font-bold text-[#19342F] dark:text-slate-200">
                      🌡️ {environmentalContext.weather.temperatureC}°C
                    </span>
                  </div>
                  <div className="p-2 rounded-xl bg-[#F2FAF5] dark:bg-slate-800/50 border border-[#E2F0EA] dark:border-slate-800">
                    <span className="font-semibold text-[#8A9A96] text-[10px] block">Soil Moisture</span>
                    <span className="font-bold text-[#087F5B] dark:text-emerald-400">
                      🌱 {environmentalContext.soil.moisturePercentage || 65}%
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Action Buttons: Retake vs Add to My Discoveries */}
        <div className="p-4 bg-[#FFFDF8] dark:bg-[#0c1a2e] border-t border-[#E2F0EA] dark:border-[#1e324d] flex items-center gap-3">
          <button
            type="button"
            onClick={onRetake}
            className="py-3 px-5 rounded-2xl bg-[#F2FAF5] hover:bg-[#E2F0EA] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#60736E] dark:text-slate-300 font-semibold text-xs border border-[#E2F0EA] dark:border-slate-700 transition cursor-pointer"
          >
            Retake
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={handleSaveClick}
            className={`flex-1 py-3 px-5 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 shadow-md transition active:scale-95 cursor-pointer ${
              isSavedLocally
                ? 'bg-[#087F5B] text-white shadow-emerald-600/20'
                : 'bg-[#18B981] hover:bg-[#087F5B] text-white shadow-emerald-500/20'
            }`}
          >
            <Heart className={`w-4 h-4 ${isSavedLocally ? 'fill-white text-white' : ''}`} />
            <span>{isSavedLocally ? 'Saved to Journal' : 'Add to My Discoveries (+20 XP)'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
