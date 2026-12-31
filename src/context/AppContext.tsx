import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import confetti from 'canvas-confetti';
import {
  User,
  UserProgress,
  Discovery,
  Mission,
  Badge,
  GreenZone,
  JournalEntry,
  GeofenceStatus,
  NatureCategory,
  UserMode,
  ActivityLog,
  StreakDay,
  EnvironmentalContext,
  HabitatHealthScore,
  RegisterCredentials,
  ResetPasswordPayload,
} from '../types/index.ts';
import { storageService } from '../services/storageService.ts';
import { environmentService } from '../services/environmentService.ts';
import { gamificationService, ALL_BADGES } from '../services/gamificationService.ts';
import { PREDEFINED_SPECIES } from '../services/speciesService.ts';

export type AppTab = 'home' | 'scan' | 'tasks' | 'terrarium' | 'zones' | 'journal' | 'profile';
export type AppTheme = 'day' | 'starry';

interface AppContextType {
  theme: AppTheme;
  setTheme: (t: AppTheme) => void;
  toggleTheme: () => void;
  userMode: UserMode;
  setUserMode: (m: UserMode) => void;
  toggleUserMode: () => void;
  activeTab: AppTab;
  setActiveTab: (t: AppTab) => void;
  // Auth state
  isAuthenticated: boolean;
  isGuest: boolean;
  isAuthChecking: boolean;
  sessionToken: string | null;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: RegisterCredentials) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  exploreAsGuest: () => Promise<void>;
  forgotPassword: (email: string) => Promise<{ success: boolean; resetCode?: string; message: string; error?: string }>;
  resetPassword: (payload: ResetPasswordPayload) => Promise<{ success: boolean; message: string; error?: string }>;
  showAuthModal: boolean;
  setShowAuthModal: (val: boolean) => void;
  authModalInitialTab: 'login' | 'register';
  setAuthModalInitialTab: (tab: 'login' | 'register') => void;
  user: User | null;
  updateUser: (u: Partial<User>) => void;
  progress: UserProgress | null;
  discoveries: Discovery[];
  missions: Mission[];
  badges: Badge[];
  unlockedBadgeIds: string[];
  greenZones: GreenZone[];
  journalEntries: JournalEntry[];
  geofenceStatus: GeofenceStatus | null;
  userCoords: { latitude: number; longitude: number } | null;
  activeProvider: 'gemini' | 'plantnet' | 'tflite';
  setActiveProvider: (p: 'gemini' | 'plantnet' | 'tflite') => void;
  isLoading: boolean;
  onboardingCompleted: boolean;
  setOnboardingCompleted: (val: boolean) => void;
  activityLogs: ActivityLog[];
  environmentalContext: EnvironmentalContext;
  habitatScore: HabitatHealthScore;
  streakDays: StreakDay[];
  refreshData: () => Promise<void>;
  saveDiscovery: (discovery: Omit<Discovery, 'id' | 'createdAt'>) => Promise<{
    discovery: Discovery;
    xpAwarded: number;
    levelUp: boolean;
    unlockedBadges: Badge[];
  }>;
  completeMission: (missionId: string) => Promise<{
    success: boolean;
    xpEarned: number;
    levelUp: boolean;
  }>;
  addJournalEntry: (entry: Omit<JournalEntry, 'id' | 'createdAt'>) => Promise<JournalEntry>;
  deleteJournalEntry: (id: string) => Promise<boolean>;
  updateUserCoords: (coords: { latitude: number; longitude: number }) => Promise<void>;
  incrementStreak: () => Promise<void>;
  recordDailyActivity: () => void;
  triggerConfetti: () => void;
  notification: { title: string; message: string; type: 'success' | 'info' | 'badge' | 'level' } | null;
  clearNotification: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const DEFAULT_USER: User = {
  id: 'user-naturalist-01',
  name: 'Aarav',
  age: 8,
  preferredLanguage: 'en',
  avatar: '🦊',
  createdAt: new Date().toISOString(),
  onboardingCompleted: true,
};

const DEFAULT_PROGRESS: UserProgress = {
  userId: 'user-naturalist-01',
  xp: 340,
  level: 4,
  levelTitle: 'Meadow Guardian',
  streak: 7,
  discoveriesCount: 12,
  missionsCompleted: 5,
  nextLevelXp: 800,
  impactPoints: 28,
};

const INITIAL_DISCOVERY: Discovery = {
  id: 'disc-initial-neem',
  userId: 'user-naturalist-01',
  category: 'plant',
  commonName: 'Neem Tree',
  scientificName: 'Azadirachta indica',
  confidence: 0.94,
  classification: 'native',
  environmentalImportance: 'High',
  imageUrl: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80',
  locationArea: 'Sunny Meadow Glade',
  location: 'Sunny Meadow Glade',
  source: 'Dandelion Nature AI',
  createdAt: new Date(Date.now() - 3600 * 1000 * 24).toISOString(),
  timestamp: new Date(Date.now() - 3600 * 1000 * 24).toISOString(),
  description: 'Neem is an important native tree that provides shade, purifies air, and supports local ecosystems.',
  funFact: 'Every single part of a neem tree is beneficial: leaves naturally repel insects and purify air.',
  habitatInfo: 'Sunlit meadows, garden verges, and open community parks.',
  careOrSafetyTip: 'Safe to observe closely; leaves are aromatic and cooling.',
  xpEarned: 20,
};

const INITIAL_LOGS: ActivityLog[] = [
  {
    id: 'log-1',
    title: 'Identified Neem Tree',
    subtitle: 'Native keystone species recorded in catalog',
    type: 'scan',
    xp: 20,
    timestamp: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
    icon: '🌿',
  },
  {
    id: 'log-2',
    title: 'Completed Water Warrior',
    subtitle: 'Hydrated a thirsty native sapling',
    type: 'mission',
    xp: 40,
    timestamp: new Date(Date.now() - 3600 * 1000 * 6).toISOString(),
    icon: '💧',
  },
  {
    id: 'log-3',
    title: '7-Day Streak Achieved!',
    subtitle: 'Trail Blazer badge unlocked',
    type: 'streak',
    xp: 50,
    timestamp: new Date(Date.now() - 3600 * 1000 * 18).toISOString(),
    icon: '🔥',
  },
  {
    id: 'log-4',
    title: 'Identified Asiatic Honey Bee',
    subtitle: 'Crucial pollinator observed visiting blossoms',
    type: 'scan',
    xp: 20,
    timestamp: new Date(Date.now() - 3600 * 1000 * 28).toISOString(),
    icon: '🐝',
  },
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<AppTheme>(() => {
    return (localStorage.getItem('dandelion_theme') as AppTheme) || 'day';
  });

  const [userMode, setUserModeState] = useState<UserMode>(() => {
    return storageService.getUserMode();
  });

  const [onboardingCompleted, setOnboardingCompletedState] = useState<boolean>(() => {
    return storageService.isOnboardingCompleted() || true; // Set default ready for demo
  });

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [sessionToken, setSessionToken] = useState<string | null>(() => storageService.getSessionToken());
  const [isGuest, setIsGuest] = useState<boolean>(() => storageService.isGuest());
  const [isAuthChecking, setIsAuthChecking] = useState<boolean>(true);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [authModalInitialTab, setAuthModalInitialTab] = useState<'login' | 'register'>('login');

  const isAuthenticated = useMemo(() => !!sessionToken && !isGuest, [sessionToken, isGuest]);

  const [user, setUser] = useState<User | null>(() => {
    const savedUser = storageService.getUser();
    if (savedUser) return savedUser;
    if (storageService.isGuest()) {
      return {
        id: 'guest-' + Date.now(),
        name: 'Guest Explorer',
        avatar: '🌱',
        age: 8,
        preferredLanguage: 'en',
        createdAt: new Date().toISOString(),
        isGuest: true,
      };
    }
    return null;
  });
  const [progress, setProgress] = useState<UserProgress | null>(() => storageService.getProgress() || DEFAULT_PROGRESS);
  const [discoveries, setDiscoveries] = useState<Discovery[]>(() => storageService.getDiscoveries() || [INITIAL_DISCOVERY]);
  const [missions, setMissions] = useState<Mission[]>(() => storageService.getMissions() || []);
  const [badges, setBadges] = useState<Badge[]>(ALL_BADGES);
  const [unlockedBadgeIds, setUnlockedBadgeIds] = useState<string[]>(() => {
    return storageService.getUnlockedBadgeIds() || ['badge-first-bloom', 'badge-fauna-friend'];
  });
  const [greenZones, setGreenZones] = useState<GreenZone[]>([]);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [geofenceStatus, setGeofenceStatus] = useState<GeofenceStatus | null>(null);
  const [userCoords, setUserCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [activeProvider, setActiveProvider] = useState<'gemini' | 'plantnet' | 'tflite'>('plantnet');
  const [isLoading, setIsLoading] = useState(true);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(() => {
    const saved = storageService.getActivityLogs();
    return saved.length > 0 ? saved : INITIAL_LOGS;
  });

  const [notification, setNotification] = useState<{
    title: string;
    message: string;
    type: 'success' | 'info' | 'badge' | 'level';
  } | null>(null);

  // Environmental context & Habitat health score
  const environmentalContext = useMemo(() => {
    return environmentService.getEnvironmentalData(userCoords || undefined);
  }, [userCoords]);

  const habitatScore = useMemo(() => {
    return environmentalContext.habitatScore || environmentService.calculateHabitatScore({});
  }, [environmentalContext]);

  // Streak calendar calculation
  const streakDays = useMemo(() => {
    const dates = storageService.getStreakDates();
    return gamificationService.getStreakCalendar(progress?.streak ?? 7, dates);
  }, [progress?.streak]);

  const setTheme = (t: AppTheme) => {
    setThemeState(t);
    localStorage.setItem('dandelion_theme', t);
  };

  const toggleTheme = () => {
    setTheme(theme === 'day' ? 'starry' : 'day');
  };

  const setUserMode = (m: UserMode) => {
    setUserModeState(m);
    storageService.setUserMode(m);
  };

  const toggleUserMode = () => {
    setUserMode(userMode === 'child' ? 'parent' : 'child');
  };

  const setOnboardingCompleted = (val: boolean) => {
    setOnboardingCompletedState(val);
    storageService.setOnboardingCompleted(val);
  };

  const updateUser = (u: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...u };
    setUser(updated);
    storageService.setUser(updated);
  };

  const triggerConfetti = useCallback(() => {
    confetti({
      particleCount: 75,
      spread: 70,
      origin: { y: 0.65 },
      colors: ['#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6'],
    });
  }, []);

  const refreshData = useCallback(async () => {
    try {
      const token = storageService.getSessionToken();
      const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

      const [uRes, pRes, dRes, mRes, bRes, gzRes, jRes] = await Promise.all([
        fetch('/api/user', { headers }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch('/api/progress', { headers }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch('/api/discoveries', { headers }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch('/api/missions', { headers }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch('/api/badges', { headers }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch('/api/greenzones', { headers }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch('/api/journal', { headers }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ]);

      if (uRes) {
        setUser(uRes);
        storageService.setUser(uRes);
      }
      if (pRes) {
        const enriched = { ...DEFAULT_PROGRESS, ...pRes };
        setProgress(enriched);
        storageService.setProgress(enriched);
      }
      if (Array.isArray(dRes) && dRes.length > 0) {
        setDiscoveries(dRes);
        storageService.setDiscoveries(dRes);
      }
      if (Array.isArray(mRes) && mRes.length > 0) {
        setMissions(mRes);
        storageService.setMissions(mRes);
      }
      if (bRes) {
        if (bRes.allBadges) setBadges(bRes.allBadges);
        if (bRes.unlockedBadgeIds) {
          setUnlockedBadgeIds(bRes.unlockedBadgeIds);
          storageService.setUnlockedBadgeIds(bRes.unlockedBadgeIds);
        }
      }
      if (Array.isArray(gzRes)) setGreenZones(gzRes);
      if (Array.isArray(jRes)) setJournalEntries(jRes);
    } catch (err) {
      console.warn('API sync warning; running in offline/local storage mode:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to sign in. Please verify your credentials.' };
      }

      setSessionToken(data.sessionToken);
      setIsGuest(false);
      storageService.setSessionToken(data.sessionToken);
      storageService.setIsGuest(false);
      setUser(data.user);
      storageService.setUser(data.user);
      if (data.progress) {
        setProgress(data.progress);
        storageService.setProgress(data.progress);
      }
      setShowAuthModal(false);
      triggerConfetti();
      setNotification({
        title: 'Welcome Back, Naturalist! 🌼',
        message: `Signed in as ${data.user.name}. Your nature adventure continues!`,
        type: 'success',
      });
      await refreshData();
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error while attempting to sign in.' };
    }
  }, [refreshData, triggerConfetti]);

  const register = useCallback(async (regData: RegisterCredentials) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(regData),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to create account.' };
      }

      setSessionToken(data.sessionToken);
      setIsGuest(false);
      storageService.setSessionToken(data.sessionToken);
      storageService.setIsGuest(false);
      setUser(data.user);
      storageService.setUser(data.user);
      if (data.progress) {
        setProgress(data.progress);
        storageService.setProgress(data.progress);
      }
      setShowAuthModal(false);
      triggerConfetti();
      setNotification({
        title: 'Welcome to Dandelion! 🌼',
        message: `Account created for ${data.user.name}. Your nature adventure begins!`,
        type: 'success',
      });
      await refreshData();
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error while creating account.' };
    }
  }, [refreshData, triggerConfetti]);

  const logout = useCallback(async () => {
    try {
      if (sessionToken) {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${sessionToken}`,
          },
          body: JSON.stringify({ token: sessionToken }),
        }).catch(() => null);
      }
    } finally {
      setSessionToken(null);
      setIsGuest(false);
      storageService.clearAuth();
      setUser(null);
      setNotification({
        title: 'Signed Out',
        message: 'You have been safely signed out. See you next time in the wild!',
        type: 'info',
      });
    }
  }, [sessionToken]);

  const exploreAsGuest = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/guest', { method: 'POST' });
      const data = await res.json();
      if (res.ok && data.sessionToken) {
        setSessionToken(data.sessionToken);
        setIsGuest(true);
        storageService.setSessionToken(data.sessionToken);
        storageService.setIsGuest(true);
        setUser(data.user);
        storageService.setUser(data.user);
        if (data.progress) {
          setProgress(data.progress);
          storageService.setProgress(data.progress);
        }
      } else {
        setIsGuest(true);
        storageService.setIsGuest(true);
        const guestUser: User = {
          id: 'guest-' + Date.now(),
          name: 'Guest Explorer',
          avatar: '🌱',
          age: 8,
          preferredLanguage: 'en',
          createdAt: new Date().toISOString(),
          isGuest: true,
          onboardingCompleted: true,
        };
        setUser(guestUser);
        storageService.setUser(guestUser);
      }
      setShowAuthModal(false);
      setNotification({
        title: 'Guest Explorer Mode 🌱',
        message: 'You can test cameras and discoveries! Create an account anytime to save your journey permanently.',
        type: 'info',
      });
    } catch {
      setIsGuest(true);
      storageService.setIsGuest(true);
    }
  }, []);

  const forgotPassword = useCallback(async (email: string) => {
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, message: data.error || 'Failed to request password reset.', error: data.error };
      }
      return {
        success: true,
        resetCode: data.resetCode,
        message: data.message || 'Password reset code generated.',
      };
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error.', error: err.message };
    }
  }, []);

  const resetPassword = useCallback(async (payload: ResetPasswordPayload) => {
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        return { success: false, message: data.error || 'Failed to reset password.', error: data.error };
      }
      return { success: true, message: data.message || 'Password has been reset successfully.' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Network error.', error: err.message };
    }
  }, []);

  const updateUserCoords = useCallback(async (coords: { latitude: number; longitude: number }) => {
    setUserCoords(coords);
    try {
      const res = await fetch(`/api/geofence?lat=${coords.latitude}&lon=${coords.longitude}`);
      if (res.ok) {
        const data = await res.json();
        setGeofenceStatus(data);
      }
    } catch (err) {
      console.warn('Geofence check warning:', err);
    }
  }, []);

  useEffect(() => {
    const initAuthAndSync = async () => {
      const storedToken = storageService.getSessionToken();
      const guestFlag = storageService.isGuest();

      if (storedToken) {
        try {
          const res = await fetch('/api/auth/me', {
            headers: { Authorization: `Bearer ${storedToken}` },
          });
          if (res.ok) {
            const data = await res.json();
            setUser(data.user);
            storageService.setUser(data.user);
            if (data.progress) {
              setProgress(data.progress);
              storageService.setProgress(data.progress);
            }
            setIsGuest(!!data.isGuest);
            storageService.setIsGuest(!!data.isGuest);
          } else {
            if (!guestFlag) {
              storageService.clearAuth();
              setSessionToken(null);
              setUser(null);
            }
          }
        } catch {
          // Keep offline state
        }
      } else if (!guestFlag) {
        // If no token and not guest, leave user null
        setUser(null);
      }
      setIsAuthChecking(false);
      refreshData();
    };

    initAuthAndSync();

    // Default coordinates (San Francisco / neighborhood nature district)
    const defaultCoords = { latitude: 37.7749, longitude: -122.4194 };
    updateUserCoords(defaultCoords);

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          updateUserCoords({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
        },
        () => {},
        { enableHighAccuracy: false, timeout: 6000 }
      );
    }
  }, [refreshData, updateUserCoords]);

  const recordDailyActivity = () => {
    const res = storageService.recordTodayActivity();
    if (res.streakIncreased && progress) {
      const updatedProgress = { ...progress, streak: res.currentStreak };
      setProgress(updatedProgress);
      storageService.setProgress(updatedProgress);
      triggerConfetti();
      setNotification({
        title: '🔥 Streak Increased!',
        message: `${res.currentStreak}-Day Exploration Streak active! Keep growing your impact!`,
        type: 'success',
      });
    }
  };

  const saveDiscovery = async (discoveryData: Omit<Discovery, 'id' | 'createdAt'>) => {
    const xpGain = 20;
    const impactGain = 3;

    try {
      const res = await fetch('/api/discoveries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...discoveryData, xpEarned: xpGain }),
      });

      if (res.ok) {
        const data = await res.json();
        await refreshData();

        // Add activity log
        storageService.addActivityLog({
          title: `Identified ${discoveryData.commonName}`,
          subtitle: `Discovered in ${discoveryData.locationArea || 'Sanctuary'}`,
          type: 'scan',
          xp: xpGain,
          icon: '🌿',
        });
        setActivityLogs(storageService.getActivityLogs());
        recordDailyActivity();

        if (data.levelUp) {
          triggerConfetti();
          setNotification({
            title: '🎉 LEVEL UP!',
            message: `Awesome Explorer! You reached Level ${data.discovery ? (progress?.level ?? 1) + 1 : 2}!`,
            type: 'level',
          });
        } else if (data.unlockedBadges && data.unlockedBadges.length > 0) {
          triggerConfetti();
          setNotification({
            title: `🏆 New Badge: ${data.unlockedBadges[0].name}!`,
            message: data.unlockedBadges[0].description,
            type: 'badge',
          });
        } else {
          setNotification({
            title: `+${xpGain} XP Earned!`,
            message: `Added ${discoveryData.commonName} to your Nature Discoveries!`,
            type: 'success',
          });
        }
        return data;
      }
    } catch {
      // Local fallback
    }

    // Local state fallback
    const id = 'disc-' + Date.now();
    const newDisc: Discovery = {
      ...discoveryData,
      id,
      createdAt: new Date().toISOString(),
      timestamp: new Date().toISOString(),
      xpEarned: xpGain,
    };

    const nextDiscoveries = [newDisc, ...discoveries];
    setDiscoveries(nextDiscoveries);
    storageService.setDiscoveries(nextDiscoveries);

    const prevXp = progress?.xp ?? 340;
    const newXp = prevXp + xpGain;
    const levelCalc = gamificationService.calculateLevel(newXp);
    const levelUp = levelCalc.level > (progress?.level ?? 1);

    const updatedProg: UserProgress = {
      ...(progress || DEFAULT_PROGRESS),
      xp: newXp,
      level: levelCalc.level,
      levelTitle: levelCalc.levelTitle,
      nextLevelXp: levelCalc.nextLevelXp,
      discoveriesCount: nextDiscoveries.length,
      impactPoints: (progress?.impactPoints ?? 28) + impactGain,
    };
    setProgress(updatedProg);
    storageService.setProgress(updatedProg);

    storageService.addActivityLog({
      title: `Identified ${discoveryData.commonName}`,
      subtitle: `Cataloged in collection (+${xpGain} XP)`,
      type: 'scan',
      xp: xpGain,
      icon: '🌿',
    });
    setActivityLogs(storageService.getActivityLogs());
    recordDailyActivity();

    // Check badges
    const { newUnlocked } = gamificationService.evaluateBadges({
      discoveries: nextDiscoveries,
      missions,
      streak: updatedProg.streak,
      level: updatedProg.level,
      unlockedIds: unlockedBadgeIds,
    });

    if (newUnlocked.length > 0) {
      const ids = [...unlockedBadgeIds, ...newUnlocked.map((b) => b.id)];
      setUnlockedBadgeIds(ids);
      storageService.setUnlockedBadgeIds(ids);
      triggerConfetti();
      setNotification({
        title: `🏆 New Badge: ${newUnlocked[0].name}!`,
        message: newUnlocked[0].description,
        type: 'badge',
      });
    } else if (levelUp) {
      triggerConfetti();
      setNotification({
        title: '🎉 LEVEL UP!',
        message: `Congratulations! You reached Level ${levelCalc.level}!`,
        type: 'level',
      });
    } else {
      setNotification({
        title: `+${xpGain} XP Earned!`,
        message: `Great discovery! Added to your collection.`,
        type: 'success',
      });
    }

    return {
      discovery: newDisc,
      xpAwarded: xpGain,
      levelUp,
      unlockedBadges: newUnlocked,
    };
  };

  const completeMission = async (missionId: string) => {
    const targetMission = missions.find((m) => m.id === missionId);
    const xpReward = targetMission?.xpReward || 40;
    const impactGain = 5;

    try {
      const res = await fetch(`/api/missions/${missionId}/complete`, {
        method: 'POST',
      });

      if (res.ok) {
        const data = await res.json();
        await refreshData();

        storageService.addActivityLog({
          title: `Completed ${targetMission?.title || 'Mission'}`,
          subtitle: `Earned +${xpReward} XP for environmental conservation`,
          type: 'mission',
          xp: xpReward,
          icon: '⭐',
        });
        setActivityLogs(storageService.getActivityLogs());
        recordDailyActivity();

        triggerConfetti();
        setNotification({
          title: `⭐ Mission Accomplished!`,
          message: `+${xpReward} XP awarded! You're a true Nature Explorer!`,
          type: 'success',
        });
        return data;
      }
    } catch {
      // Local fallback
    }

    const updatedMissions = missions.map((m) =>
      m.id === missionId ? { ...m, status: 'completed' as const, completedAt: new Date().toISOString() } : m
    );
    setMissions(updatedMissions);
    storageService.setMissions(updatedMissions);

    const prevXp = progress?.xp ?? 340;
    const newXp = prevXp + xpReward;
    const levelCalc = gamificationService.calculateLevel(newXp);
    const levelUp = levelCalc.level > (progress?.level ?? 1);

    const updatedProg: UserProgress = {
      ...(progress || DEFAULT_PROGRESS),
      xp: newXp,
      level: levelCalc.level,
      levelTitle: levelCalc.levelTitle,
      nextLevelXp: levelCalc.nextLevelXp,
      missionsCompleted: (progress?.missionsCompleted ?? 0) + 1,
      impactPoints: (progress?.impactPoints ?? 28) + impactGain,
    };
    setProgress(updatedProg);
    storageService.setProgress(updatedProg);

    storageService.addActivityLog({
      title: `Completed ${targetMission?.title || 'Mission'}`,
      subtitle: `Conservation goal achieved (+${xpReward} XP)`,
      type: 'mission',
      xp: xpReward,
      icon: '⭐',
    });
    setActivityLogs(storageService.getActivityLogs());
    recordDailyActivity();

    triggerConfetti();
    setNotification({
      title: `⭐ Mission Accomplished!`,
      message: `+${xpReward} XP awarded! Nature thanks you!`,
      type: 'success',
    });

    return {
      success: true,
      xpEarned: xpReward,
      levelUp,
    };
  };

  const addJournalEntry = async (entry: Omit<JournalEntry, 'id' | 'createdAt'>) => {
    try {
      const res = await fetch('/api/journal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry),
      });

      if (res.ok) {
        const saved = await res.json();
        await refreshData();
        setNotification({
          title: '📝 Field Note Logged',
          message: 'Personal observation preserved in your Nature Journal.',
          type: 'success',
        });
        return saved;
      }
    } catch {
      // Local fallback
    }

    const saved: JournalEntry = {
      ...entry,
      id: 'entry-' + Date.now(),
      createdAt: new Date().toISOString(),
    };
    const nextEntries = [saved, ...journalEntries];
    setJournalEntries(nextEntries);
    setNotification({
      title: '📝 Field Note Logged',
      message: 'Personal observation preserved in your Nature Journal.',
      type: 'success',
    });
    return saved;
  };

  const deleteJournalEntry = async (id: string) => {
    try {
      await fetch(`/api/journal/${id}`, { method: 'DELETE' });
      await refreshData();
      return true;
    } catch {
      setJournalEntries((prev) => prev.filter((j) => j.id !== id));
      return true;
    }
  };

  const incrementStreak = async () => {
    recordDailyActivity();
  };

  const clearNotification = () => {
    setNotification(null);
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        userMode,
        setUserMode,
        toggleUserMode,
        activeTab,
        setActiveTab,
        isAuthenticated,
        isGuest,
        isAuthChecking,
        sessionToken,
        login,
        register,
        logout,
        exploreAsGuest,
        forgotPassword,
        resetPassword,
        showAuthModal,
        setShowAuthModal,
        authModalInitialTab,
        setAuthModalInitialTab,
        user,
        updateUser,
        progress,
        discoveries,
        missions,
        badges,
        unlockedBadgeIds,
        greenZones,
        journalEntries,
        geofenceStatus,
        userCoords,
        activeProvider,
        setActiveProvider,
        isLoading,
        onboardingCompleted,
        setOnboardingCompleted,
        activityLogs,
        environmentalContext,
        habitatScore,
        streakDays,
        refreshData,
        saveDiscovery,
        completeMission,
        addJournalEntry,
        deleteJournalEntry,
        updateUserCoords,
        incrementStreak,
        recordDailyActivity,
        triggerConfetti,
        notification,
        clearNotification,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
