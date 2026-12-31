import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Camera,
  RefreshCw,
  Image as ImageIcon,
  SwitchCamera,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Info,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import { NatureCategory, NatureRecognitionResult, EnvironmentalContext, GeofenceStatus } from '../../types/index.ts';
import { RecognitionResultModal } from './RecognitionResultModal.tsx';
import { DandyMascot } from '../mascot/DandyMascot.tsx';

const AI_SCANNING_STAGES = [
  { id: 'uploading', label: 'Uploading', desc: 'Sending image to Pl@ntNet botanical engine...', icon: '📤' },
  { id: 'observing', label: 'Observing', desc: 'Analyzing botanical characteristics, leaf shapes & petals...', icon: '🔍' },
  { id: 'identifying', label: 'Identifying', desc: 'Matching against international Pl@ntNet species index...', icon: '🧬' },
  { id: 'learning', label: 'Learning', desc: 'Gathering ecological insights, family classification & habitat...', icon: '🌿' },
];

export const CameraView: React.FC = () => {
  const { userCoords, saveDiscovery, activeProvider } = useApp();

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [categoryHint, setCategoryHint] = useState<NatureCategory | null>(null);
  const [organ, setOrgan] = useState<'auto' | 'flower' | 'leaf'>('auto');

  // Recognition process
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingStageIndex, setLoadingStageIndex] = useState(0);
  const [recognitionResult, setRecognitionResult] = useState<NatureRecognitionResult | null>(null);
  const [environmentalContext, setEnvironmentalContext] = useState<EnvironmentalContext | null>(null);
  const [geofenceStatus, setGeofenceStatus] = useState<GeofenceStatus | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Start live camera stream
  const startCamera = useCallback(async () => {
    setCameraError(null);

    // Stop any existing stream
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera access is not supported by your current browser.');
      }

      const newStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      setStream(newStream);
      setHasPermission(true);

      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
        videoRef.current.play().catch((e) => console.warn('Video play error:', e));
      }
    } catch (err: any) {
      console.warn('Camera initialization error:', err);
      setHasPermission(false);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setCameraError('Camera permission was denied. Please allow camera permissions in your browser or upload a photo from your gallery below.');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setCameraError('No camera found on this device. You can easily upload nature photos from your gallery instead.');
      } else {
        setCameraError('Unable to access camera (' + (err.message || 'Unknown error') + '). You can choose a photo from your gallery.');
      }
    }
  }, [facingMode]);

  useEffect(() => {
    if (!capturedImage) {
      startCamera();
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [facingMode, capturedImage]);

  // Flip camera rear/front
  const toggleFacingMode = () => {
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  // Capture current video frame to canvas
  const handleCapture = () => {
    if (!videoRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current || document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);

    // Stop stream to conserve battery & release hardware
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }

    setCapturedImage(dataUrl);
    setApiError(null);
    handleIdentify(dataUrl);
  };

  // Pick file from gallery
  const handleGallerySelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setApiError('Please select a valid image file (JPEG, PNG, WEBP).');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setApiError('The selected image is larger than 15MB. Please choose a smaller photo.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        if (stream) {
          stream.getTracks().forEach((track) => track.stop());
          setStream(null);
        }
        const uploadedImage = reader.result;
        setCapturedImage(uploadedImage);
        setApiError(null);
        handleIdentify(uploadedImage);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setRecognitionResult(null);
    setEnvironmentalContext(null);
    setGeofenceStatus(null);
    setApiError(null);
    startCamera();
  };

  // Submit actual image to Gemini backend recognition pipeline
  const handleIdentify = async (imageOverride?: string) => {
    const targetImage = imageOverride || capturedImage;
    if (!targetImage) return;

    setIsProcessing(true);
    setLoadingStageIndex(0);
    setApiError(null);

    // Animate loading stages
    const stageInterval = setInterval(() => {
      setLoadingStageIndex((prev) => (prev < AI_SCANNING_STAGES.length - 1 ? prev + 1 : prev));
    }, 1100);

    try {
      const response = await fetch('/api/recognize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: targetImage,
          providerId: categoryHint === 'animal' ? 'gemini' : activeProvider || 'auto',
          categoryHint: categoryHint || undefined,
          organ: categoryHint === 'flower' ? 'flower' : organ !== 'auto' ? organ : 'leaf',
          userLat: userCoords?.latitude,
          userLon: userCoords?.longitude,
          confidenceThreshold: 0.45,
        }),
      });

      clearInterval(stageInterval);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "I couldn't analyze that photo. Please try again.");
      }

      const data = await response.json();
      setRecognitionResult(data.recognition);
      setEnvironmentalContext(data.environmentalContext);
      setGeofenceStatus(data.geofenceStatus);
    } catch (err: any) {
      clearInterval(stageInterval);
      let rawMsg = err.message || '';
      if (rawMsg.includes('{') && rawMsg.includes('}')) {
        try {
          const parsed = JSON.parse(rawMsg);
          if (parsed.error?.message) {
            rawMsg = parsed.error.message;
          }
        } catch {}
      }

      if (rawMsg.includes('403') || rawMsg.includes('PERMISSION_DENIED') || rawMsg.includes('denied access')) {
        setApiError(
          'Gemini API project access was denied (403 PERMISSION_DENIED). Please verify or update your Gemini API key in Settings > Secrets.'
        );
      } else {
        setApiError(
          rawMsg && rawMsg.length > 0 && !rawMsg.includes('fetch')
            ? rawMsg
            : "I couldn't analyze that photo. Please try again."
        );
      }
    } finally {
      setIsProcessing(false);
    }
  };

  // Save successful discovery into user collection
  const handleSaveDiscovery = async (fieldNote?: string) => {
    if (!recognitionResult || !capturedImage) return;

    setIsSaving(true);
    try {
      await saveDiscovery({
        userId: 'user-naturalist-01',
        category: recognitionResult.category,
        commonName: recognitionResult.commonName,
        scientificName: recognitionResult.scientificName,
        confidence: recognitionResult.confidence,
        imageUrl: capturedImage,
        latitude: userCoords?.latitude,
        longitude: userCoords?.longitude,
        locationArea: environmentalContext?.location.areaName || 'Nature Sanctuary',
        source: recognitionResult.source,
        description: recognitionResult.description,
        funFact: recognitionResult.funFact,
        habitatInfo: recognitionResult.habitatInfo,
        careOrSafetyTip: recognitionResult.careOrSafetyTip,
      });

      // Reset camera
      handleRetake();
    } catch (err: any) {
      setApiError('Failed to save discovery: ' + (err.message || ''));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-140px)] flex flex-col justify-between max-w-lg mx-auto w-full pb-20">
      {/* Nature Focus & Direct AI Vision HUD */}
      <div className="px-4 py-2 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar z-10">
        <div className="flex items-center gap-1.5 bg-black/50 backdrop-blur-md p-1 rounded-2xl border border-white/10 text-xs shadow-lg">
          {[
            { id: 'plant', label: 'Plants', icon: '🌱', activeClass: 'bg-[#18B981] text-white shadow-md shadow-emerald-500/30' },
            { id: 'flower', label: 'Flowers', icon: '🌸', activeClass: 'bg-[#FB7185] text-white shadow-md shadow-rose-500/30' },
            { id: 'animal', label: 'Animals', icon: '🐾', activeClass: 'bg-[#0284C7] text-white shadow-md shadow-sky-500/30' },
          ].map((cat) => {
            const isSelected = categoryHint === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setCategoryHint(isSelected ? null : (cat.id as NatureCategory))}
                className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? cat.activeClass
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-[11px] font-bold bg-black/50 text-emerald-400 border border-emerald-500/30 backdrop-blur-md shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>{categoryHint === 'animal' ? 'Gemini Wildlife AI' : 'Pl@ntNet & Gemini'}</span>
          </span>
        </div>
      </div>

      {/* Main Viewport Container */}
      <div className="relative mx-4 flex-1 rounded-3xl overflow-hidden shadow-2xl bg-black border-2 border-slate-800 flex items-center justify-center min-h-[380px]">
        {/* State A: Camera Permission Denied or Not Supported */}
        {hasPermission === false && !capturedImage && (
          <div className="p-6 text-center max-w-sm space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-3xl">
              📷
            </div>
            <h3 className="text-lg font-bold text-white font-display">Camera Permission Required</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              {cameraError || 'Please allow camera access to explore and photograph nature subjects.'}
            </p>
            <div className="pt-2 space-y-2">
              <button
                onClick={() => startCamera()}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                Retry Camera Access
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ImageIcon className="w-4 h-4" />
                Upload Photo from Gallery
              </button>
            </div>
          </div>
        )}

        {/* State B: Live Camera Stream Viewfinder */}
        {!capturedImage && hasPermission !== false && (
          <div className="relative w-full h-full flex items-center justify-center">
            <video
              ref={videoRef}
              playsInline
              autoPlay
              muted
              className="w-full h-full object-cover"
            />
            <canvas ref={canvasRef} className="hidden" />

            {/* Target Reticle Focus Frame */}
            <div className="absolute inset-8 pointer-events-none border-2 border-white/40 rounded-3xl flex items-center justify-center">
              <div className="w-16 h-16 border-t-2 border-l-2 border-emerald-400 -translate-x-12 -translate-y-12" />
              <div className="w-16 h-16 border-t-2 border-r-2 border-emerald-400 translate-x-12 -translate-y-12" />
              <div className="w-16 h-16 border-b-2 border-l-2 border-emerald-400 -translate-x-12 translate-y-12" />
              <div className="w-16 h-16 border-b-2 border-r-2 border-emerald-400 translate-x-12 translate-y-12" />
              <div className="absolute text-[11px] font-bold text-white/80 bg-black/50 px-3 py-1 rounded-full backdrop-blur-sm">
                Align plant, flower, or animal
              </div>
            </div>

            {/* Flip Camera Switch Button */}
            <button
              onClick={toggleFacingMode}
              className="absolute top-4 right-4 p-3 rounded-full bg-black/50 text-white backdrop-blur-md border border-white/20 hover:bg-black/70 active:scale-95 transition cursor-pointer"
              title="Flip Camera"
            >
              <SwitchCamera className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* State C: Captured or Uploaded Image Preview */}
        {capturedImage && (
          <div className="relative w-full h-full flex items-center justify-center bg-black">
            <img
              src={capturedImage}
              alt="Nature Preview"
              className="w-full h-full object-cover"
            />

            {/* Processing Overlay with Dynamic Loading Stages and Laser Scan Line */}
            {isProcessing && (
              <div className="absolute inset-0 bg-black/85 backdrop-blur-md flex flex-col items-center justify-between p-6 text-center text-white z-20">
                {/* Animated Laser Scanning Line sweeping across photo */}
                <div
                  className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_25px_#10b981] pointer-events-none"
                  style={{
                    animation: 'laserScan 2.4s ease-in-out infinite alternate',
                  }}
                />

                {/* Top Dandy Mascot inspecting */}
                <div className="pt-2">
                  <DandyMascot
                    size="sm"
                    mood="inspecting"
                    speech="Dandy is observing the natural specimen..."
                    allowVoice={false}
                    className="w-full"
                  />
                </div>

                {/* 4 Sequential AI Stages: Uploading → Observing → Identifying → Learning */}
                <div className="w-full max-w-xs space-y-3">
                  <div className="grid grid-cols-4 gap-1.5">
                    {AI_SCANNING_STAGES.map((stg, idx) => {
                      const isDone = idx < loadingStageIndex;
                      const isCurrent = idx === loadingStageIndex;

                      return (
                        <div
                          key={stg.id}
                          className={`p-2 rounded-2xl border text-center transition-all ${
                            isCurrent
                              ? 'bg-emerald-500/25 border-emerald-400 text-emerald-300 scale-105 shadow-lg shadow-emerald-500/30'
                              : isDone
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                              : 'bg-slate-900/60 border-slate-800 text-slate-500 opacity-60'
                          }`}
                        >
                          <span className="text-base block mb-0.5">{isDone ? '✓' : stg.icon}</span>
                          <span className="text-[10px] font-black uppercase tracking-wider block truncate">
                            {stg.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="bg-slate-900/80 p-3 rounded-2xl border border-slate-800 space-y-1">
                    <h4 className="text-sm font-black font-display text-emerald-400">
                      {AI_SCANNING_STAGES[loadingStageIndex]?.label} in Progress...
                    </h4>
                    <p className="text-[11px] text-slate-300 leading-snug">
                      {AI_SCANNING_STAGES[loadingStageIndex]?.desc}
                    </p>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-sky-400 transition-all duration-700 shadow-sm"
                      style={{ width: `${((loadingStageIndex + 1) / AI_SCANNING_STAGES.length) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="pb-2 text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                  Powered by Pl@ntNet Botanical Vision & AI Classifier
                </div>

                <style>{`
                  @keyframes laserScan {
                    0% { top: 4%; opacity: 0.9; }
                    50% { top: 92%; opacity: 1; }
                    100% { top: 4%; opacity: 0.9; }
                  }
                `}</style>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Error banner if API or processing fails */}
      {apiError && (
        <div className="mx-4 mt-3 p-3 bg-red-500/20 border border-red-500/40 rounded-2xl flex items-start gap-2.5 text-xs text-red-200">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold">{apiError}</p>
          </div>
        </div>
      )}

      {/* Bottom Controls Bar */}
      <div className="p-4 flex items-center justify-around gap-4 z-10">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleGallerySelect}
          accept="image/*"
          className="hidden"
        />

        {!capturedImage ? (
          <>
            {/* Gallery Button */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center gap-1 p-3 rounded-2xl bg-white/15 dark:bg-slate-800/80 hover:bg-white/25 text-white backdrop-blur-md border border-white/20 transition active:scale-95 cursor-pointer"
            >
              <ImageIcon className="w-6 h-6 text-[#18B981]" />
              <span className="text-[11px] font-semibold">Gallery</span>
            </button>

            {/* Shutter Capture Button with Botanical Green & Mint Ring */}
            <button
              onClick={handleCapture}
              disabled={hasPermission === false}
              className="relative p-2 rounded-full bg-[#DDF7EC]/90 shadow-xl shadow-emerald-500/20 transition-transform active:scale-90 cursor-pointer disabled:opacity-40 animate-breathe"
            >
              <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-full border-2 border-dashed border-[#18B981]/50 p-1 flex items-center justify-center">
                <div className="w-full h-full rounded-full bg-[#18B981] hover:bg-[#087F5B] flex items-center justify-center text-white shadow-md transition-colors">
                  <Camera className="w-7 h-7 stroke-[2.2]" />
                </div>
              </div>
            </button>

            {/* Quick Refresh / Re-align */}
            <button
              onClick={() => startCamera()}
              className="flex flex-col items-center gap-1 p-3 rounded-2xl bg-white/15 dark:bg-slate-800/80 hover:bg-white/25 text-white backdrop-blur-md border border-white/20 transition active:scale-95 cursor-pointer"
            >
              <RefreshCw className="w-6 h-6 text-[#A7F3D0]" />
              <span className="text-[11px] font-semibold">Restart</span>
            </button>
          </>
        ) : (
          <div className="w-full flex items-center gap-3">
            <button
              onClick={handleRetake}
              disabled={isProcessing}
              className="flex-1 py-3.5 px-4 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm backdrop-blur-md border border-white/20 transition active:scale-95 cursor-pointer disabled:opacity-40 flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Retake
            </button>
            <button
              onClick={() => handleIdentify()}
              disabled={isProcessing}
              className="flex-[2_1_0%] py-3.5 px-6 rounded-2xl bg-[#18B981] hover:bg-[#087F5B] text-white font-bold text-sm shadow-xl shadow-emerald-500/20 transition active:scale-95 cursor-pointer disabled:opacity-40 flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-[#FFD866]" />
              Identify Specimen
            </button>
          </div>
        )}
      </div>

      {/* Recognition Results Modal */}
      {recognitionResult && capturedImage && (
        <RecognitionResultModal
          imagePreviewUrl={capturedImage}
          result={recognitionResult}
          environmentalContext={environmentalContext}
          geofenceStatus={geofenceStatus}
          onSave={handleSaveDiscovery}
          onRetake={handleRetake}
          isSaving={isSaving}
        />
      )}
    </div>
  );
};
