import { User, UserProgress, Discovery, Mission, Badge, JournalEntry, UserMode, ActivityLog } from '../types/index.ts';

const STORAGE_KEYS = {
  USER: 'dandelion_user',
  SESSION_TOKEN: 'dandelion_session_token',
  IS_GUEST: 'dandelion_is_guest',
  USER_MODE: 'dandelion_user_mode',
  PROGRESS: 'dandelion_progress',
  DISCOVERIES: 'dandelion_discoveries',
  MISSIONS: 'dandelion_missions',
  UNLOCKED_BADGES: 'dandelion_unlocked_badges',
  JOURNAL: 'dandelion_journal',
  THEME: 'dandelion_theme',
  ONBOARDING: 'dandelion_onboarding_done',
  ACTIVITY_LOGS: 'dandelion_activity_logs',
  STREAK_DATES: 'dandelion_streak_dates',
  TERRARIUM_MOISTURE: 'dandelion_terrarium_moisture',
};

export const storageService = {
  // Session Token
  getSessionToken(): string | null {
    try {
      return localStorage.getItem(STORAGE_KEYS.SESSION_TOKEN);
    } catch {
      return null;
    }
  },

  setSessionToken(token: string | null): void {
    try {
      if (token) {
        localStorage.setItem(STORAGE_KEYS.SESSION_TOKEN, token);
      } else {
        localStorage.removeItem(STORAGE_KEYS.SESSION_TOKEN);
      }
    } catch (e) {
      console.warn('Failed to update session token in localStorage', e);
    }
  },

  isGuest(): boolean {
    try {
      return localStorage.getItem(STORAGE_KEYS.IS_GUEST) === 'true';
    } catch {
      return false;
    }
  },

  setIsGuest(val: boolean): void {
    try {
      localStorage.setItem(STORAGE_KEYS.IS_GUEST, val ? 'true' : 'false');
    } catch (e) {
      console.warn('Failed to update isGuest in localStorage', e);
    }
  },

  clearAuth(): void {
    try {
      localStorage.removeItem(STORAGE_KEYS.SESSION_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.IS_GUEST);
      localStorage.removeItem(STORAGE_KEYS.USER);
    } catch (e) {
      console.warn('Failed to clear auth from localStorage', e);
    }
  },

  // User Profile
  getUser(): User | null {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.USER);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  setUser(user: User): void {
    try {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    } catch (e) {
      console.warn('Storage set failed', e);
    }
  },

  // User Mode (Child vs Parent)
  getUserMode(): UserMode {
    try {
      return (localStorage.getItem(STORAGE_KEYS.USER_MODE) as UserMode) || 'child';
    } catch {
      return 'child';
    }
  },

  setUserMode(mode: UserMode): void {
    try {
      localStorage.setItem(STORAGE_KEYS.USER_MODE, mode);
    } catch (e) {
      console.warn('Storage set failed', e);
    }
  },

  // Onboarding
  isOnboardingCompleted(): boolean {
    return localStorage.getItem(STORAGE_KEYS.ONBOARDING) === 'true';
  },

  setOnboardingCompleted(val: boolean): void {
    localStorage.setItem(STORAGE_KEYS.ONBOARDING, val ? 'true' : 'false');
  },

  // Progress (XP, Level, Streak, Impact Points)
  getProgress(): UserProgress | null {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PROGRESS);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  setProgress(progress: UserProgress): void {
    try {
      localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(progress));
    } catch (e) {
      console.warn('Storage set failed', e);
    }
  },

  // Discoveries
  getDiscoveries(): Discovery[] | null {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.DISCOVERIES);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  setDiscoveries(discoveries: Discovery[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.DISCOVERIES, JSON.stringify(discoveries));
    } catch (e) {
      console.warn('Storage set failed', e);
    }
  },

  // Missions
  getMissions(): Mission[] | null {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.MISSIONS);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  setMissions(missions: Mission[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.MISSIONS, JSON.stringify(missions));
    } catch (e) {
      console.warn('Storage set failed', e);
    }
  },

  // Badges
  getUnlockedBadgeIds(): string[] | null {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.UNLOCKED_BADGES);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  setUnlockedBadgeIds(badgeIds: string[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.UNLOCKED_BADGES, JSON.stringify(badgeIds));
    } catch (e) {
      console.warn('Storage set failed', e);
    }
  },

  // Activity Logs
  getActivityLogs(): ActivityLog[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ACTIVITY_LOGS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  addActivityLog(log: Omit<ActivityLog, 'id' | 'timestamp'>): ActivityLog {
    const logs = this.getActivityLogs();
    const newLog: ActivityLog = {
      ...log,
      id: 'log-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      timestamp: new Date().toISOString(),
    };
    logs.unshift(newLog);
    // Keep last 40 logs
    const trimmed = logs.slice(0, 40);
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVITY_LOGS, JSON.stringify(trimmed));
    } catch (e) {
      console.warn('Storage set failed', e);
    }
    return newLog;
  },

  // Streak tracking dates
  getStreakDates(): string[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.STREAK_DATES);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  recordTodayActivity(): { streakIncreased: boolean; currentStreak: number } {
    const todayStr = new Date().toISOString().split('T')[0];
    const dates = this.getStreakDates();
    if (dates.includes(todayStr)) {
      return { streakIncreased: false, currentStreak: Math.max(1, dates.length) };
    }
    dates.push(todayStr);
    try {
      localStorage.setItem(STORAGE_KEYS.STREAK_DATES, JSON.stringify(dates));
    } catch (e) {
      console.warn('Storage set failed', e);
    }
    return { streakIncreased: true, currentStreak: dates.length };
  },

  // Terrarium State
  getTerrariumMoisture(): number {
    const val = localStorage.getItem(STORAGE_KEYS.TERRARIUM_MOISTURE);
    return val ? parseInt(val, 10) : 72;
  },

  setTerrariumMoisture(val: number): void {
    localStorage.setItem(STORAGE_KEYS.TERRARIUM_MOISTURE, val.toString());
  },
};
