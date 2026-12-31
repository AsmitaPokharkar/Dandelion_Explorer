import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import { GreenZone } from '../../types/index.ts';
import {
  ShieldCheck,
  Compass,
  Navigation,
  LocateFixed,
  Camera,
} from 'lucide-react';

export const GreenZonesView: React.FC = () => {
  const { greenZones, geofenceStatus, updateUserCoords, setActiveTab } = useApp();
  const [selectedZone, setSelectedZone] = useState<GreenZone | null>(greenZones[0] || null);
  const [showSafetyModal, setShowSafetyModal] = useState(false);

  // Quick simulation points to test geofencing
  const handleSimulateLocation = (zone: GreenZone) => {
    updateUserCoords({
      latitude: zone.latitude,
      longitude: zone.longitude,
    });
  };

  const handleSimulateOutside = () => {
    updateUserCoords({
      latitude: 37.8100,
      longitude: -122.4600,
    });
  };

  const handleUseRealGps = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          updateUserCoords({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
        },
        (err) => {
          alert('GPS permission: ' + err.message);
        }
      );
    }
  };

  const activeZone = geofenceStatus?.activeZone || greenZones[0];

  return (
    <div className="max-w-xl mx-auto w-full px-4 pt-1 pb-24 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <div className="text-xs font-semibold text-[#18B981] dark:text-emerald-400 flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5" />
            <span>Mapbox Geofenced Habitats</span>
          </div>
          <h1 className="text-xl font-bold text-[#19342F] dark:text-[#F1FAFC]">
            Green Zones & Habitats
          </h1>
        </div>

        <button
          onClick={() => setShowSafetyModal(true)}
          className="py-1.5 px-3 rounded-full bg-[#DDF7EC] border border-[#BEEBD6] text-[#087F5B] dark:bg-emerald-950/60 dark:text-emerald-300 hover:bg-[#c9f2e0] transition cursor-pointer flex items-center gap-1.5 text-xs font-bold"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Safety Rules</span>
        </button>
      </div>

      {/* GREEN ZONE DISCOVERED HERO BANNER */}
      {geofenceStatus?.isInside && geofenceStatus.activeZone ? (
        <div className="p-5 rounded-[26px] bg-[#087F5B] text-white shadow-xl space-y-3 border border-[#18B981]/40 animate-in zoom-in-95 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl">🌿</span>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#A7F3D0]">
                Biodiversity Area Active
              </span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white font-bold text-[10px] backdrop-blur-xs">
              3 Nearby Species
            </span>
          </div>

          <div className="space-y-1">
            <h2 className="text-xl font-bold tracking-tight text-white">
              Green Zone Discovered!
            </h2>
            <p className="text-xs sm:text-sm text-[#DDF7EC] leading-relaxed font-normal">
              You've entered <strong className="text-white font-semibold">{geofenceStatus.activeZone.name}</strong>, a verified local biodiversity sanctuary.
            </p>
          </div>

          <div className="pt-1 flex items-center gap-2">
            <button
              onClick={() => setActiveTab('scan')}
              className="flex-1 py-2.5 px-4 rounded-xl bg-white text-[#087F5B] font-bold text-xs shadow-md flex items-center justify-center gap-2 hover:bg-[#F2FAF5] transition active:scale-95 cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              <span>Start Exploring</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="p-4 rounded-[22px] bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 border border-[#E2F0EA] dark:border-[#1e324d] shadow-xs space-y-1.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Navigation className="w-4 h-4 text-[#18B981]" />
              <span className="font-bold text-sm text-[#19342F] dark:text-[#F1FAFC]">
                Sanctuary Radar Active
              </span>
            </div>
            {geofenceStatus?.nearestZone && (
              <span className="text-xs font-semibold text-[#087F5B] dark:text-emerald-400">
                Nearest: ~{geofenceStatus.distanceToNearestMeters}m
              </span>
            )}
          </div>
          <p className="text-xs text-[#60736E] dark:text-slate-400 leading-relaxed font-normal">
            Walk toward any green marker below or use the simulator to trigger the Green Zone exploration banner!
          </p>
        </div>
      )}

      {/* MAP VIEW CONTAINER */}
      <div className="relative w-full h-72 rounded-[28px] overflow-hidden border border-[#E2F0EA] dark:border-slate-800 shadow-sm bg-[#EAF7F0] dark:bg-slate-900 flex items-center justify-center">
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 opacity-40 bg-[radial-gradient(#18b981_1px,transparent_1px)] [background-size:20px_20px]" />

        {/* Top Floating Legend */}
        <div className="absolute top-3 left-3 z-20 flex items-center gap-2 bg-[#FFFDF8]/90 dark:bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-full border border-[#E2F0EA] dark:border-white/10 text-[#19342F] dark:text-white text-[10px] font-semibold shadow-xs">
          <span className="flex items-center gap-1">🌳 Trees</span>
          <span>•</span>
          <span className="flex items-center gap-1">🌸 Flowers</span>
          <span>•</span>
          <span className="flex items-center gap-1">🦋 Wildlife</span>
        </div>

        {/* GPS Locate button */}
        <button
          onClick={handleUseRealGps}
          className="absolute bottom-3 right-3 z-20 py-1.5 px-3 rounded-xl bg-[#FFFDF8] hover:bg-[#F2FAF5] dark:bg-slate-800 text-[#19342F] dark:text-white border border-[#E2F0EA] dark:border-slate-700 backdrop-blur-md text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs"
          title="Center GPS"
        >
          <LocateFixed className="w-3.5 h-3.5 text-[#18B981]" />
          <span>My GPS</span>
        </button>

        {/* Green Zones with Exploration Radius */}
        {greenZones.map((zone, idx) => {
          const centerLat = 37.7749;
          const centerLon = -122.4194;
          const posX = 50 + ((zone.longitude - centerLon) * 2200);
          const posY = 50 - ((zone.latitude - centerLat) * 2200);
          const isUserInside = geofenceStatus?.activeZone?.id === zone.id;

          const markerIcon = idx === 0 ? '🌳' : idx === 1 ? '🌸' : idx === 2 ? '🦋' : '🌿';

          return (
            <div
              key={zone.id}
              onClick={() => {
                setSelectedZone(zone);
                handleSimulateLocation(zone);
              }}
              style={{
                left: `${Math.max(15, Math.min(80, posX))}%`,
                top: `${Math.max(20, Math.min(75, posY))}%`,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group z-10"
            >
              {/* Exploration Radius Ring */}
              <div
                className={`w-28 h-28 rounded-full border-2 transition-all duration-300 flex items-center justify-center ${
                  isUserInside
                    ? 'border-[#18B981] bg-[#18B981]/20 shadow-[0_0_25px_rgba(24,185,129,0.3)] animate-pulse'
                    : 'border-[#18B981]/40 bg-[#18B981]/10 group-hover:bg-[#18B981]/15'
                }`}
              >
                {/* Marker Disc */}
                <div className="w-9 h-9 rounded-2xl bg-white shadow-md border border-[#BEEBD6] flex items-center justify-center text-base group-hover:scale-115 transition-transform duration-200">
                  {markerIcon}
                </div>
              </div>

              {/* Label */}
              <span className="absolute top-full left-1/2 -translate-x-1/2 mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FFFDF8] text-[#19342F] whitespace-nowrap border border-[#E2F0EA] shadow-xs">
                {zone.name.split(' ')[0]}
              </span>
            </div>
          );
        })}

        {/* User Location Marker */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-15">
          <div className="relative">
            <div className="w-6 h-6 rounded-full bg-[#38BDF8] border-2 border-white shadow-lg animate-ping opacity-60" />
            <div className="absolute inset-0 w-3.5 h-3.5 m-auto rounded-full bg-[#0284C7] border-2 border-white shadow-xs" />
          </div>
        </div>
      </div>

      {/* Geofence Simulator */}
      <div className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 p-4 rounded-[22px] border border-[#E2F0EA] dark:border-[#1e324d] shadow-xs space-y-2 text-xs">
        <div className="flex items-center justify-between text-[#19342F] dark:text-slate-300 font-semibold">
          <span className="flex items-center gap-1.5">
            <span>📍</span> Test Green Zone Simulation:
          </span>
          <span className="text-[10px] text-[#8A9A96]">Click to teleport location</span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {greenZones.map((zone) => (
            <button
              key={zone.id}
              onClick={() => handleSimulateLocation(zone)}
              className="px-3 py-1.5 rounded-xl bg-[#F2FAF5] hover:bg-[#DDF7EC] border border-[#E2F0EA] text-[#087F5B] dark:bg-slate-800 dark:text-emerald-300 font-semibold text-xs transition cursor-pointer"
            >
              Enter {zone.name.split(' ')[0]}
            </button>
          ))}
          <button
            onClick={handleSimulateOutside}
            className="px-3 py-1.5 rounded-xl bg-[#FFFDF8] hover:bg-[#F2FAF5] border border-[#E2F0EA] text-[#60736E] dark:bg-slate-800 dark:text-slate-300 text-xs font-semibold transition cursor-pointer"
          >
            Step Outside
          </button>
        </div>
      </div>

      {/* Selected Zone Card */}
      {selectedZone && (
        <div className="bg-[#FFFDF8] dark:bg-[#0c1a2e]/95 p-5 rounded-[24px] border border-[#E2F0EA] dark:border-[#1e324d] shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#087F5B]">
                Sanctuary Profile
              </span>
              <h3 className="font-bold text-base text-[#19342F] dark:text-white">
                {selectedZone.name}
              </h3>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#DDF7EC] text-[#087F5B] border border-[#BEEBD6]">
              {selectedZone.radius}m Zone
            </span>
          </div>

          <p className="text-xs text-[#60736E] dark:text-slate-300 leading-relaxed font-normal">
            {selectedZone.description}
          </p>

          <div className="pt-2 border-t border-[#E2F0EA] dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="text-[#8A9A96]">Recommended Activities:</span>
            <span className="font-semibold text-[#087F5B]">
              {selectedZone.recommendedActivities.join(', ')}
            </span>
          </div>
        </div>
      )}

      {/* Safety Rules Modal */}
      {showSafetyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in">
          <div className="max-w-md w-full bg-[#FFFDF8] dark:bg-slate-900 rounded-[24px] p-6 shadow-2xl border border-[#E2F0EA] dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#19342F] dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#18B981]" />
                <span>Sanctuary Safety Rules</span>
              </h3>
              <button
                onClick={() => setShowSafetyModal(false)}
                className="text-[#8A9A96] hover:text-[#19342F] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <ul className="space-y-2.5 text-xs text-[#60736E] dark:text-slate-300">
              <li className="flex items-start gap-2">
                <span className="text-[#18B981] font-bold">1.</span>
                <span>Stay on designated marked nature paths and trails.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#18B981] font-bold">2.</span>
                <span>Always explore outdoors with an adult, teacher, or guardian.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#18B981] font-bold">3.</span>
                <span>Photograph plants and wild animals without picking or touching.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#18B981] font-bold">4.</span>
                <span>Never ingest wild berries, mushrooms, or leaves.</span>
              </li>
            </ul>

            <button
              onClick={() => setShowSafetyModal(false)}
              className="w-full py-2.5 rounded-xl bg-[#18B981] hover:bg-[#087F5B] text-white font-bold text-xs shadow-xs cursor-pointer"
            >
              I Promise to Protect Nature
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
