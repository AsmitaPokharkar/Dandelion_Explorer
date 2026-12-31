import { Badge, UserProgress, StreakDay, Discovery, Mission } from '../types/index.ts';

export const LEVEL_TIERS = [
  { level: 1, title: 'Seedling', icon: '🌱', minXp: 0, nextXp: 100 },
  { level: 2, title: 'Explorer', icon: '🌿', minXp: 100, nextXp: 250 },
  { level: 3, title: 'Nature Scout', icon: '🦋', minXp: 250, nextXp: 500 },
  { level: 4, title: 'Field Researcher', icon: '🔬', minXp: 500, nextXp: 800 },
  { level: 5, title: 'Eco Guardian', icon: '🌎', minXp: 800, nextXp: 1200 },
  { level: 6, title: 'Nature Master', icon: '🌳', minXp: 1200, nextXp: 2000 },
];

export const ALL_BADGES: Badge[] = [
  {
    id: 'badge-first-sprout',
    name: 'First Sprout',
    description: 'Began your journey by scanning and cataloging your very first nature specimen!',
    icon: '🌱',
    requirement: 'Scan 1 plant or nature element',
    category: 'discoveries',
    totalNeeded: 1,
  },
  {
    id: 'badge-wildlife-watcher',
    name: 'Wildlife Watcher',
    description: 'Discovered wildlife creatures, pollinators, birds, or animals in nature.',
    icon: '🦋',
    requirement: 'Discover 3 animals or pollinators',
    category: 'discoveries',
    totalNeeded: 3,
  },
  {
    id: 'badge-flower-hunter',
    name: 'Flower Hunter',
    description: 'Cataloged vibrant wild flowers and blossoming plants.',
    icon: '🌸',
    requirement: 'Discover 3 wild flowers',
    category: 'discoveries',
    totalNeeded: 3,
  },
  {
    id: 'badge-tree-guardian',
    name: 'Tree Guardian',
    description: 'Cataloged heritage native trees that provide shade and clean air.',
    icon: '🌳',
    requirement: 'Scan 2 native trees',
    category: 'discoveries',
    totalNeeded: 2,
  },
  {
    id: 'badge-water-warrior',
    name: 'Water Warrior',
    description: 'Helped native plants stay healthy by completing hydration missions.',
    icon: '💧',
    requirement: 'Complete 2 water missions',
    category: 'missions',
    totalNeeded: 2,
  },
  {
    id: 'badge-curious-explorer',
    name: 'Curious Explorer',
    description: 'Completed 5 conservation exploration missions in the field.',
    icon: '🔎',
    requirement: 'Complete 5 missions',
    category: 'missions',
    totalNeeded: 5,
  },
  {
    id: 'badge-earth-guardian',
    name: 'Earth Guardian',
    description: 'Earned 25+ environmental impact points through conservation actions.',
    icon: '🌎',
    requirement: 'Earn 25 impact points',
    category: 'general',
    totalNeeded: 25,
  },
  {
    id: 'badge-streak-7',
    name: '7-Day Streak',
    description: 'Kept your nature curiosity burning bright for seven days in a row!',
    icon: '🔥',
    requirement: 'Maintain a 7-day streak',
    category: 'streak',
    totalNeeded: 7,
  },
  {
    id: 'badge-streak-30',
    name: '30-Day Streak',
    description: 'Master of consistency! Explored and observed nature for 30 consecutive days.',
    icon: '🏆',
    requirement: 'Maintain a 30-day streak',
    category: 'streak',
    totalNeeded: 30,
  },
];

export const gamificationService = {
  calculateLevel(xp: number): { level: number; levelTitle: string; nextLevelXp: number; prevLevelXp: number } {
    for (let i = LEVEL_TIERS.length - 1; i >= 0; i--) {
      if (xp >= LEVEL_TIERS[i].minXp) {
        return {
          level: LEVEL_TIERS[i].level,
          levelTitle: LEVEL_TIERS[i].title,
          nextLevelXp: LEVEL_TIERS[i].nextXp,
          prevLevelXp: LEVEL_TIERS[i].minXp,
        };
      }
    }
    return { level: 1, levelTitle: 'Seedling', nextLevelXp: 100, prevLevelXp: 0 };
  },

  getAllBadges(): Badge[] {
    return ALL_BADGES;
  },

  evaluateBadges(params: {
    discoveries: Discovery[];
    missions: Mission[];
    streak: number;
    level: number;
    impactPoints?: number;
    unlockedIds: string[];
  }): { newUnlocked: Badge[]; updatedBadges: Badge[] } {
    const { discoveries, missions, streak, level, impactPoints = 28, unlockedIds } = params;
    const completedMissions = missions.filter((m) => m.status === 'completed');

    const newUnlocked: Badge[] = [];
    const updatedBadges = ALL_BADGES.map((badge) => {
      let currentValue = 0;
      let isEligible = false;

      switch (badge.id) {
        case 'badge-first-sprout':
          currentValue = discoveries.length;
          isEligible = currentValue >= 1;
          break;
        case 'badge-wildlife-watcher':
          currentValue = discoveries.filter(
            (d) =>
              d.category === 'animal' ||
              d.commonName.toLowerCase().includes('bee') ||
              d.commonName.toLowerCase().includes('butterfly') ||
              d.commonName.toLowerCase().includes('squirrel')
          ).length;
          isEligible = currentValue >= 3;
          break;
        case 'badge-flower-hunter':
          currentValue = discoveries.filter((d) => d.category === 'flower').length;
          isEligible = currentValue >= 3;
          break;
        case 'badge-tree-guardian':
          currentValue = discoveries.filter(
            (d) =>
              d.commonName.toLowerCase().includes('tree') ||
              d.commonName.toLowerCase().includes('neem') ||
              d.commonName.toLowerCase().includes('oak')
          ).length;
          isEligible = currentValue >= 2;
          break;
        case 'badge-water-warrior':
          currentValue = completedMissions.filter(
            (m) =>
              m.title.toLowerCase().includes('water') ||
              m.description.toLowerCase().includes('water') ||
              m.description.toLowerCase().includes('hydrate')
          ).length;
          isEligible = currentValue >= 2;
          break;
        case 'badge-curious-explorer':
          currentValue = completedMissions.length;
          isEligible = currentValue >= 5;
          break;
        case 'badge-earth-guardian':
          currentValue = impactPoints;
          isEligible = currentValue >= 25;
          break;
        case 'badge-streak-7':
          currentValue = streak;
          isEligible = currentValue >= 7;
          break;
        case 'badge-streak-30':
          currentValue = streak;
          isEligible = currentValue >= 30;
          break;
        default:
          isEligible = false;
      }

      const totalNeeded = badge.totalNeeded || 1;
      const progress = Math.min(100, Math.round((currentValue / totalNeeded) * 100));

      const isAlreadyUnlocked = unlockedIds.includes(badge.id);
      if (isEligible && !isAlreadyUnlocked) {
        newUnlocked.push(badge);
      }

      return {
        ...badge,
        currentValue,
        progress: isAlreadyUnlocked ? 100 : progress,
      };
    });

    return { newUnlocked, updatedBadges };
  },

  getStreakCalendar(streakCount: number, activeDates: string[] = []): StreakDay[] {
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const today = new Date();
    const currentDayIdx = (today.getDay() + 6) % 7; // Monday = 0

    return dayNames.map((dayShort, idx) => {
      const d = new Date(Date.now() - (6 - idx) * 86400000);
      const dateStr = d.toISOString().split('T')[0];
      const isCompleted = activeDates.includes(dateStr) || idx <= currentDayIdx;

      return {
        dateStr,
        dayShort,
        isCompleted,
        isToday: idx === currentDayIdx,
      };
    });
  },

  calculateStreakDays(activeDaysMask: boolean[] = [true, true, true, true, true, true, true]): StreakDay[] {
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const today = new Date();
    const currentDayIdx = (today.getDay() + 6) % 7; // Monday = 0

    return dayNames.map((dayShort, idx) => ({
      dateStr: new Date(Date.now() - (6 - idx) * 86400000).toISOString().split('T')[0],
      dayShort,
      isCompleted: activeDaysMask[idx] !== undefined ? activeDaysMask[idx] : idx <= currentDayIdx,
      isToday: idx === currentDayIdx,
    }));
  },
};
