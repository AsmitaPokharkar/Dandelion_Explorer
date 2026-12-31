import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import {
  User,
  Discovery,
  Mission,
  UserProgress,
  Badge,
  UserBadge,
  GreenZone,
  JournalEntry,
  NatureCategory,
} from '../types/index.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'dandelion_store.json');

export interface UserAccount {
  id: string;
  email: string;
  passwordHash: string;
  salt: string;
  name: string;
  avatar: string;
  age: number;
  role?: 'child' | 'parent';
  createdAt: string;
  resetToken?: string;
  resetExpiresAt?: string;
}

export interface UserSession {
  token: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
}

export function hashPassword(password: string, salt = crypto.randomBytes(16).toString('hex')): { hash: string; salt: string } {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

export function verifyPassword(password: string, hash: string, salt: string): boolean {
  try {
    const computed = crypto.scryptSync(password, salt, 64).toString('hex');
    return crypto.timingSafeEqual(Buffer.from(computed, 'hex'), Buffer.from(hash, 'hex'));
  } catch {
    return false;
  }
}

export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

const LEVEL_THRESHOLDS = [
  { level: 1, title: 'Sprout Scout', minXp: 0, nextXp: 100 },
  { level: 2, title: 'Leaf Explorer', minXp: 100, nextXp: 250 },
  { level: 3, title: 'Wildlife Watcher', minXp: 250, nextXp: 500 },
  { level: 4, title: 'Meadow Guardian', minXp: 500, nextXp: 1000 },
  { level: 5, title: 'Master Naturalist', minXp: 1000, nextXp: 2000 },
];

export function calculateLevel(xp: number): { level: number; levelTitle: string; nextLevelXp: number } {
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_THRESHOLDS[i].minXp) {
      return {
        level: LEVEL_THRESHOLDS[i].level,
        levelTitle: LEVEL_THRESHOLDS[i].title,
        nextLevelXp: LEVEL_THRESHOLDS[i].nextXp,
      };
    }
  }
  return { level: 1, levelTitle: 'Sprout Scout', nextLevelXp: 100 };
}

interface DatabaseSchema {
  user: User;
  accounts: UserAccount[];
  sessions: UserSession[];
  usersMap?: Record<string, User>;
  userProgressMap?: Record<string, UserProgress>;
  discoveries: Discovery[];
  missions: Mission[];
  userProgress: UserProgress;
  badges: Badge[];
  userBadges: UserBadge[];
  greenZones: GreenZone[];
  journalEntries: JournalEntry[];
  awardedDiscoveryIds: string[];
}


const DEFAULT_GREEN_ZONES: GreenZone[] = [
  {
    id: 'gz-whispering-pines',
    name: 'Whispering Pines Nature Sanctuary',
    description: 'A protected forest canopy rich in evergreen pines, native fern colonies, and singing songbirds.',
    latitude: 37.7749,
    longitude: -122.4194,
    radius: 450,
    type: 'nature_reserve',
    safetyInformation: [
      'Stay on designated walking trails.',
      'Do not touch unknown plants or wild berries.',
      'Observe wildlife from at least 15 feet away.',
      'Always explore with a parent or trusted adult.',
    ],
    keyHighlights: ['Douglas Firs & Redwoods', 'Steller’s Jays', 'Sword Ferns', 'Natural Creek Bed'],
    recommendedActivities: ['Listen for bird calls', 'Observe leaf vein patterns', 'Count pinecone scales'],
  },
  {
    id: 'gz-willow-creek',
    name: 'Willow Creek Pollinator Meadow',
    description: 'Vibrant wildflower fields specifically cultivated to nurture native bees, butterflies, and hummingbirds.',
    latitude: 37.7782,
    longitude: -122.4230,
    radius: 350,
    type: 'park',
    safetyInformation: [
      'Watch your step to avoid stepping on pollinators.',
      'Do not pick live flowers so bees have nectar.',
      'Keep your hands free of insect stings by avoiding sudden movements.',
      'Drink plenty of water when exploring in sunny weather.',
    ],
    keyHighlights: ['California Poppies', 'Monarch Butterflies', 'Bumblebees', 'Flowering Lavender'],
    recommendedActivities: ['Photograph pollinator wings', 'Identify flower petal numbers', 'Watch honey collection'],
  },
  {
    id: 'gz-oakridge-botanical',
    name: 'Oakridge Botanical Arboretum',
    description: 'Centuries-old heritage oaks, mossy glens, and curated botanical specimens with educational markers.',
    latitude: 37.7695,
    longitude: -122.4120,
    radius: 500,
    type: 'botanical_garden',
    safetyInformation: [
      'Respect garden boundary lines and informational signs.',
      'Climbing trees is restricted to protect branch health.',
      'Report any stinging insects to an adult.',
      'Carry out all trash to keep the habitat pristine.',
    ],
    keyHighlights: ['Heritage Valley Oaks', 'Moss Gardens', 'Hummingbird Pavilion', 'Medicinal Herb Meadow'],
    recommendedActivities: ['Bark texture rubbings', 'Acorn matching', 'Shadow shape sketches'],
  },
  {
    id: 'gz-sunnyside-orchard',
    name: 'Sunnyside Community Orchard & Garden',
    description: 'A neighborhood green space with heritage trees, pollinator beds, compost demonstration, and botanical patches.',
    latitude: 37.7820,
    longitude: -122.4150,
    radius: 300,
    type: 'community_garden',
    safetyInformation: [
      'Wash hands after exploring garden soil.',
      'Do not harvest branches or crops without garden supervisor permission.',
      'Be gentle around garden tools and irrigation lines.',
      'Watch out for slippery mud near water barrels.',
    ],
    keyHighlights: ['Apple & Fig Trees', 'Ladybug Nursery', 'Sunflower Towers', 'Rich Organic Compost'],
    recommendedActivities: ['Find helpful earthworms', 'Compare sweet scents of mint & basil', 'Sketch flowering tree leaves'],
  },
  {
    id: 'gz-riverbend-wetlands',
    name: 'Riverbend Wetland Sanctuary',
    description: 'Freshwater marsh habitat teeming with cattails, dragonflies, chorus frogs, and visiting water birds.',
    latitude: 37.7650,
    longitude: -122.4280,
    radius: 400,
    type: 'wetland',
    safetyInformation: [
      'Always stay behind safety boardwalk railings.',
      'Never enter deep or murky marsh water.',
      'Wear sturdy closed-toe shoes on damp boardwalks.',
      'Do not throw stones or disturb resting waterbirds.',
    ],
    keyHighlights: ['Pacific Tree Frogs', 'Dragonflies & Damselflies', 'Marsh Cattails', 'Great Blue Herons'],
    recommendedActivities: ['Listen for chorus frog ribbits', 'Spot floating lily pads', 'Watch dragonfly hovering'],
  },
];

const DEFAULT_BADGES: Badge[] = [
  {
    id: 'badge-first-bloom',
    name: 'First Bloom',
    description: 'Successfully identified your very first flower in the wild!',
    icon: '🌸',
    requirement: 'Identify 1 flower',
    category: 'discoveries',
  },
  {
    id: 'badge-fauna-friend',
    name: 'Fauna Friend',
    description: 'Safely observed and identified your first animal or bird!',
    icon: '🐾',
    requirement: 'Identify 1 animal',
    category: 'discoveries',
  },
  {
    id: 'badge-flora-finder',
    name: 'Green Thumb',
    description: 'Discovered and cataloged 3 unique plants or trees.',
    icon: '🌱',
    requirement: 'Identify 3 plants',
    category: 'discoveries',
  },
  {
    id: 'badge-wildlife-tracker',
    name: 'Wildlife Tracker',
    description: 'Safely observed and cataloged wildlife and insect species in their habitat.',
    icon: '🐾',
    requirement: 'Identify 2 animals',
    category: 'discoveries',
  },
  {
    id: 'badge-green-zone-explorer',
    name: 'Green Zone Pioneer',
    description: 'Ventured into an official Green Zone nature reserve.',
    icon: '🌿',
    requirement: 'Explore inside a Green Zone',
    category: 'zones',
  },
  {
    id: 'badge-nature-scribe',
    name: 'Nature Scribe',
    description: 'Created your first personal field notes in your Nature Journal.',
    icon: '📖',
    requirement: 'Write 1 journal entry',
    category: 'general',
  },
  {
    id: 'badge-mission-champion',
    name: 'Mission Scout',
    description: 'Completed 3 hands-on environmental exploration missions.',
    icon: '⭐',
    requirement: 'Complete 3 missions',
    category: 'missions',
  },
  {
    id: 'badge-streak-fire',
    name: 'Trail Blazer',
    description: 'Kept an active nature exploration streak for 3 days in a row.',
    icon: '🔥',
    requirement: 'Reach a 3-day streak',
    category: 'streak',
  },
];

const DEFAULT_MISSIONS: Mission[] = [
  {
    id: 'mission-flower-colors',
    title: 'Chromatic Petal Hunt',
    description: 'Find a flower with vibrant petals and observe the pattern of its center.',
    category: 'flower',
    difficulty: 'easy',
    xpReward: 35,
    status: 'available',
    createdAt: new Date().toISOString(),
    icon: '🌸',
  },
  {
    id: 'mission-animal-distance',
    title: 'Silent Wildlife Watch',
    description: 'Observe a bird, butterfly, or squirrel quietly from a safe distance of at least 10 feet.',
    category: 'animal',
    difficulty: 'easy',
    xpReward: 40,
    status: 'available',
    createdAt: new Date().toISOString(),
    icon: '🐾',
  },
  {
    id: 'mission-leaf-patterns',
    title: 'Vein Detective',
    description: 'Find a plant leaf and inspect whether the veins run parallel or branch out like a tree.',
    category: 'plant',
    difficulty: 'easy',
    xpReward: 30,
    status: 'available',
    createdAt: new Date().toISOString(),
    icon: '🌱',
  },
  {
    id: 'mission-wildlife-tracks',
    title: 'Pollinator & Wildlife Tracker',
    description: 'Spot a bird, butterfly, or pollinator in action and observe what plants it visits.',
    category: 'animal',
    difficulty: 'medium',
    xpReward: 45,
    status: 'available',
    createdAt: new Date().toISOString(),
    icon: '🦋',
  },
  {
    id: 'mission-green-zone',
    title: 'Sanctuary Footsteps',
    description: 'Explore an official Green Zone and read its safety board with an adult.',
    category: 'general',
    difficulty: 'medium',
    xpReward: 50,
    status: 'available',
    createdAt: new Date().toISOString(),
    icon: '🌿',
  },
];

const DEFAULT_ACCOUNT: UserAccount = {
  id: 'user-naturalist-01',
  email: 'leo@dandelion.nature',
  passwordHash: 'd33896138f688500c117bb3893c04db559c1940cd30b082422b1b711f1e359443258a21b76cfb36e3086a0397f08d545761695015c6eaa554bde8083dbf0868c',
  salt: 'dandelion_nature_salt_leo_2026',
  name: 'Leo Naturalist',
  avatar: '🦊',
  age: 9,
  role: 'child',
  createdAt: '2026-10-01T18:29:38.924Z',
};

const DEFAULT_USER: User = {
  id: 'user-naturalist-01',
  name: 'Leo Naturalist',
  email: 'leo@dandelion.nature',
  age: 9,
  preferredLanguage: 'en',
  avatar: '🦊',
  createdAt: '2026-10-01T18:29:38.924Z',
};

const DEFAULT_PROGRESS: UserProgress = {
  userId: 'user-naturalist-01',
  xp: 40,
  level: 1,
  levelTitle: 'Sprout Scout',
  streak: 2,
  discoveriesCount: 1,
  missionsCompleted: 0,
  nextLevelXp: 100,
  impactPoints: 12,
};

const INITIAL_DISCOVERY: Discovery = {
  id: 'disc-initial-dandelion',
  userId: 'user-naturalist-01',
  category: 'flower',
  commonName: 'Common Dandelion',
  scientificName: 'Taraxacum officinale',
  confidence: 0.96,
  imageUrl: 'https://images.unsplash.com/photo-1527061011665-3652c757a4d4?auto=format&fit=crop&w=600&q=80',
  locationArea: 'Sunny Meadow Glade',
  source: 'TensorFlow Lite Prototype',
  createdAt: new Date(Date.now() - 3600 * 1000 * 24).toISOString(),
  description: 'A bright yellow wild flower whose seed head turns into a fluffy puffball children love to blow wishes on!',
  funFact: 'Every single part of a dandelion is safe and useful: pollinators love the nectar, and roots help loosen compacted soil.',
  habitatInfo: 'Sunlit meadows, lawns, path edges, and open hillsides.',
  careOrSafetyTip: 'Safe to observe closely; leave flowers intact for hungry spring honeybees.',
};

const INITIAL_JOURNAL: JournalEntry = {
  id: 'journal-initial-01',
  userId: 'user-naturalist-01',
  discoveryId: 'disc-initial-dandelion',
  title: 'My First Dandelion Wish',
  note: 'I found this golden flower basking in the morning sunshine near our school yard path. Three tiny bees were collecting pollen!',
  imageUrl: 'https://images.unsplash.com/photo-1527061011665-3652c757a4d4?auto=format&fit=crop&w=600&q=80',
  category: 'flower',
  locationArea: 'Sunny Meadow Glade',
  createdAt: new Date(Date.now() - 3600 * 1000 * 20).toISOString(),
};

class Database {
  private data: DatabaseSchema;

  constructor() {
    this.data = this.loadData();
  }

  private loadData(): DatabaseSchema {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      if (fs.existsSync(DATA_FILE)) {
        const raw = fs.readFileSync(DATA_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        const userObj: User = parsed.user || DEFAULT_USER;
        if (!userObj.email) {
          userObj.email = 'leo@dandelion.nature';
        }

        const accountsList: UserAccount[] =
          Array.isArray(parsed.accounts) && parsed.accounts.length > 0
            ? parsed.accounts
            : [DEFAULT_ACCOUNT];

        // Ensure default account exists
        if (!accountsList.some((a) => a.email.toLowerCase() === 'leo@dandelion.nature')) {
          accountsList.unshift(DEFAULT_ACCOUNT);
        }

        return {
          user: userObj,
          accounts: accountsList,
          sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
          usersMap: parsed.usersMap || { [userObj.id]: userObj },
          userProgressMap: parsed.userProgressMap || {
            [userObj.id]: parsed.userProgress || DEFAULT_PROGRESS,
          },
          discoveries: parsed.discoveries || [INITIAL_DISCOVERY],
          missions: parsed.missions || DEFAULT_MISSIONS,
          userProgress: parsed.userProgress || DEFAULT_PROGRESS,
          badges: parsed.badges || DEFAULT_BADGES,
          userBadges: parsed.userBadges || [
            {
              userId: 'user-naturalist-01',
              badgeId: 'badge-first-bloom',
              unlockedAt: new Date(Date.now() - 3600 * 1000 * 24).toISOString(),
            },
          ],
          greenZones: parsed.greenZones || DEFAULT_GREEN_ZONES,
          journalEntries: parsed.journalEntries || [INITIAL_JOURNAL],
          awardedDiscoveryIds: parsed.awardedDiscoveryIds || ['disc-initial-dandelion'],
        };
      }
    } catch (err) {
      console.warn('[DB] Could not load persisted file, initializing with fresh schema:', err);
    }

    const initial: DatabaseSchema = {
      user: DEFAULT_USER,
      accounts: [DEFAULT_ACCOUNT],
      sessions: [],
      usersMap: { [DEFAULT_USER.id]: DEFAULT_USER },
      userProgressMap: { [DEFAULT_USER.id]: DEFAULT_PROGRESS },
      discoveries: [INITIAL_DISCOVERY],
      missions: DEFAULT_MISSIONS,
      userProgress: DEFAULT_PROGRESS,
      badges: DEFAULT_BADGES,
      userBadges: [
        {
          userId: 'user-naturalist-01',
          badgeId: 'badge-first-bloom',
          unlockedAt: new Date(Date.now() - 3600 * 1000 * 24).toISOString(),
        },
      ],
      greenZones: DEFAULT_GREEN_ZONES,
      journalEntries: [INITIAL_JOURNAL],
      awardedDiscoveryIds: ['disc-initial-dandelion'],
    };
    this.saveData(initial);
    return initial;
  }

  private saveData(dataToSave = this.data): void {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(DATA_FILE, JSON.stringify(dataToSave, null, 2), 'utf-8');
    } catch (err) {
      console.error('[DB] Failed to persist data to disk:', err);
    }
  }

  // --- Authentication & User Accounts ---
  public getAccounts(): UserAccount[] {
    return this.data.accounts;
  }

  public getAccountByEmail(email: string): UserAccount | undefined {
    const normalized = email.trim().toLowerCase();
    return this.data.accounts.find((a) => a.email.toLowerCase() === normalized);
  }

  public getAccountById(id: string): UserAccount | undefined {
    return this.data.accounts.find((a) => a.id === id);
  }

  public createAccount(data: {
    name: string;
    email: string;
    password: string;
    avatar?: string;
    age?: number;
  }): { account: UserAccount; session: UserSession; user: User; progress: UserProgress } {
    const normalizedEmail = data.email.trim().toLowerCase();
    if (this.getAccountByEmail(normalizedEmail)) {
      throw new Error('An account with this email address already exists.');
    }

    if (data.password.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }

    const { hash, salt } = hashPassword(data.password);
    const userId = 'user-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7);
    const nowIso = new Date().toISOString();

    const newAccount: UserAccount = {
      id: userId,
      email: normalizedEmail,
      passwordHash: hash,
      salt,
      name: data.name.trim(),
      avatar: data.avatar || '🦊',
      age: data.age || 9,
      role: 'child',
      createdAt: nowIso,
    };

    const newUser: User = {
      id: userId,
      name: newAccount.name,
      email: newAccount.email,
      avatar: newAccount.avatar,
      age: newAccount.age,
      preferredLanguage: 'en',
      createdAt: nowIso,
      onboardingCompleted: true,
    };

    const newProgress: UserProgress = {
      userId,
      xp: 0,
      level: 1,
      levelTitle: 'Sprout Scout',
      streak: 1,
      discoveriesCount: 0,
      missionsCompleted: 0,
      nextLevelXp: 100,
      impactPoints: 0,
    };

    const session: UserSession = {
      token: generateSessionToken(),
      userId,
      createdAt: nowIso,
      expiresAt: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(),
    };

    this.data.accounts.push(newAccount);
    this.data.sessions.push(session);
    if (!this.data.usersMap) this.data.usersMap = {};
    if (!this.data.userProgressMap) this.data.userProgressMap = {};
    this.data.usersMap[userId] = newUser;
    this.data.userProgressMap[userId] = newProgress;
    this.data.user = newUser;
    this.data.userProgress = newProgress;

    this.saveData();

    return { account: newAccount, session, user: newUser, progress: newProgress };
  }

  public login(
    email: string,
    password: string
  ): { account: UserAccount; session: UserSession; user: User; progress: UserProgress } | null {
    const account = this.getAccountByEmail(email);
    if (!account) {
      return null;
    }

    const isValid = verifyPassword(password, account.passwordHash, account.salt);
    if (!isValid) {
      return null;
    }

    const session: UserSession = {
      token: generateSessionToken(),
      userId: account.id,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(),
    };

    this.data.sessions.push(session);

    let user = this.data.usersMap?.[account.id];
    if (!user) {
      user = {
        id: account.id,
        name: account.name,
        email: account.email,
        avatar: account.avatar,
        age: account.age,
        preferredLanguage: 'en',
        createdAt: account.createdAt,
      };
      if (!this.data.usersMap) this.data.usersMap = {};
      this.data.usersMap[account.id] = user;
    }

    let progress = this.data.userProgressMap?.[account.id];
    if (!progress) {
      progress = {
        userId: account.id,
        xp: 40,
        level: 1,
        levelTitle: 'Sprout Scout',
        streak: 2,
        discoveriesCount: 1,
        missionsCompleted: 0,
        nextLevelXp: 100,
        impactPoints: 10,
      };
      if (!this.data.userProgressMap) this.data.userProgressMap = {};
      this.data.userProgressMap[account.id] = progress;
    }

    this.data.user = user;
    this.data.userProgress = progress;

    this.saveData();

    return { account, session, user, progress };
  }

  public getUserByToken(
    token: string
  ): { user: User; session: UserSession; progress: UserProgress; isGuest?: boolean } | null {
    if (!token) return null;
    const session = this.data.sessions.find((s) => s.token === token);
    if (!session) return null;

    if (new Date(session.expiresAt).getTime() < Date.now()) {
      this.logout(token);
      return null;
    }

    // Guest session
    if (session.userId.startsWith('guest-')) {
      const guestUser: User = this.data.usersMap?.[session.userId] || {
        id: session.userId,
        name: 'Guest Explorer',
        avatar: '🌱',
        age: 8,
        preferredLanguage: 'en',
        createdAt: session.createdAt,
        isGuest: true,
      };
      const guestProgress: UserProgress = this.data.userProgressMap?.[session.userId] || {
        userId: session.userId,
        xp: 20,
        level: 1,
        levelTitle: 'Sprout Scout',
        streak: 1,
        discoveriesCount: 0,
        missionsCompleted: 0,
        nextLevelXp: 100,
        impactPoints: 5,
      };
      return { user: guestUser, session, progress: guestProgress, isGuest: true };
    }

    const account = this.getAccountById(session.userId);
    let user = this.data.usersMap?.[session.userId] || this.data.user;
    if (account && (!user || user.id !== account.id)) {
      user = {
        id: account.id,
        name: account.name,
        email: account.email,
        avatar: account.avatar,
        age: account.age,
        preferredLanguage: 'en',
        createdAt: account.createdAt,
      };
    }

    const progress = this.data.userProgressMap?.[session.userId] || this.data.userProgress;

    return { user, session, progress };
  }

  public logout(token: string): boolean {
    const initialLen = this.data.sessions.length;
    this.data.sessions = this.data.sessions.filter((s) => s.token !== token);
    if (this.data.sessions.length !== initialLen) {
      this.saveData();
      return true;
    }
    return false;
  }

  public createGuestSession(): { user: User; session: UserSession; progress: UserProgress } {
    const guestId = 'guest-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7);
    const nowIso = new Date().toISOString();

    const guestUser: User = {
      id: guestId,
      name: 'Guest Explorer',
      avatar: '🌱',
      age: 8,
      preferredLanguage: 'en',
      createdAt: nowIso,
      isGuest: true,
      onboardingCompleted: true,
    };

    const guestProgress: UserProgress = {
      userId: guestId,
      xp: 20,
      level: 1,
      levelTitle: 'Sprout Scout',
      streak: 1,
      discoveriesCount: 0,
      missionsCompleted: 0,
      nextLevelXp: 100,
      impactPoints: 5,
    };

    const session: UserSession = {
      token: generateSessionToken(),
      userId: guestId,
      createdAt: nowIso,
      expiresAt: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString(),
    };

    this.data.sessions.push(session);
    if (!this.data.usersMap) this.data.usersMap = {};
    if (!this.data.userProgressMap) this.data.userProgressMap = {};
    this.data.usersMap[guestId] = guestUser;
    this.data.userProgressMap[guestId] = guestProgress;

    this.saveData();

    return { user: guestUser, session, progress: guestProgress };
  }

  public requestPasswordReset(email: string): { success: boolean; resetCode?: string; message: string } {
    const account = this.getAccountByEmail(email);
    if (!account) {
      return {
        success: false,
        message: 'No Dandelion account was found with that email address.',
      };
    }

    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    account.resetToken = resetCode;
    account.resetExpiresAt = new Date(Date.now() + 3600 * 1000).toISOString();

    this.saveData();

    return {
      success: true,
      resetCode,
      message: 'A 6-digit password verification code has been generated.',
    };
  }

  public resetPassword(
    email: string,
    code: string,
    newPassword: string
  ): { success: boolean; message: string } {
    const account = this.getAccountByEmail(email);
    if (!account) {
      return { success: false, message: 'Account not found with this email address.' };
    }

    if (!account.resetToken || account.resetToken !== code.trim()) {
      return { success: false, message: 'Invalid or incorrect verification code.' };
    }

    if (account.resetExpiresAt && new Date(account.resetExpiresAt).getTime() < Date.now()) {
      return { success: false, message: 'Verification code has expired. Please request a new one.' };
    }

    if (newPassword.length < 6) {
      return { success: false, message: 'Password must be at least 6 characters long.' };
    }

    const { hash, salt } = hashPassword(newPassword);
    account.passwordHash = hash;
    account.salt = salt;
    delete account.resetToken;
    delete account.resetExpiresAt;

    this.saveData();

    return {
      success: true,
      message: 'Your password has been reset successfully. Please log in with your new password.',
    };
  }

  public getUser(userId?: string): User {
    if (userId && this.data.usersMap?.[userId]) {
      return this.data.usersMap[userId];
    }
    return this.data.user;
  }

  public getUserProgress(userId?: string): UserProgress {
    if (userId && this.data.userProgressMap?.[userId]) {
      return this.data.userProgressMap[userId];
    }
    return this.data.userProgress;
  }

  public updateUser(updates: Partial<User>, userId?: string): User {
    if (userId && this.data.usersMap?.[userId]) {
      this.data.usersMap[userId] = { ...this.data.usersMap[userId], ...updates };
      if (this.data.user.id === userId) {
        this.data.user = { ...this.data.user, ...updates };
      }
      this.saveData();
      return this.data.usersMap[userId];
    }
    this.data.user = { ...this.data.user, ...updates };
    this.saveData();
    return this.data.user;
  }


  public getDiscoveries(): Discovery[] {
    return [...this.data.discoveries].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  public getDiscoveryById(id: string): Discovery | undefined {
    return this.data.discoveries.find((d) => d.id === id);
  }

  public addDiscovery(discoveryData: Omit<Discovery, 'id' | 'createdAt'>): {
    discovery: Discovery;
    xpAwarded: number;
    levelUp: boolean;
    unlockedBadges: Badge[];
    smartMissions: Mission[];
  } {
    const id = 'disc-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7);
    const nowIso = new Date().toISOString();
    const newDiscovery: Discovery = {
      ...discoveryData,
      id,
      capturedImage: (discoveryData as any).capturedImage || discoveryData.imageUrl,
      imageUrl: discoveryData.imageUrl || (discoveryData as any).capturedImage,
      timestamp: (discoveryData as any).timestamp || nowIso,
      createdAt: (discoveryData as any).createdAt || (discoveryData as any).timestamp || nowIso,
      location: (discoveryData as any).location || discoveryData.locationArea,
      locationArea: discoveryData.locationArea || (discoveryData as any).location || 'Wild Nature Reserve',
    };

    this.data.discoveries.unshift(newDiscovery);

    // Idempotent XP awarding: +20 XP for new successful discovery
    let xpAwarded = 0;
    let levelUp = false;
    if (!this.data.awardedDiscoveryIds.includes(id)) {
      this.data.awardedDiscoveryIds.push(id);
      xpAwarded = 20;
      const prevLevel = this.data.userProgress.level;
      const newXp = this.data.userProgress.xp + xpAwarded;
      const levelCalc = calculateLevel(newXp);

      this.data.userProgress.xp = newXp;
      this.data.userProgress.level = levelCalc.level;
      this.data.userProgress.levelTitle = levelCalc.levelTitle;
      this.data.userProgress.nextLevelXp = levelCalc.nextLevelXp;
      this.data.userProgress.discoveriesCount = this.data.discoveries.length;

      if (levelCalc.level > prevLevel) {
        levelUp = true;
      }
    }

    // Auto-create initial Journal entry for this discovery
    const journalEntry: JournalEntry = {
      id: 'journal-' + Date.now(),
      userId: newDiscovery.userId,
      discoveryId: newDiscovery.id,
      title: `${newDiscovery.commonName} Discovery`,
      note: `Identified ${newDiscovery.commonName} (${newDiscovery.category}) in ${newDiscovery.locationArea}. It looked fascinating!`,
      imageUrl: newDiscovery.imageUrl,
      category: newDiscovery.category,
      locationArea: newDiscovery.locationArea,
      createdAt: new Date().toISOString(),
    };
    this.data.journalEntries.unshift(journalEntry);

    // Check & unlock badges
    const unlockedBadges = this.checkBadges(newDiscovery.category);

    // Generate smart missions based on this discovery
    const smartMissions = this.generateSmartMissions(newDiscovery);

    this.saveData();

    return {
      discovery: newDiscovery,
      xpAwarded,
      levelUp,
      unlockedBadges,
      smartMissions,
    };
  }

  private checkBadges(lastCategory: NatureCategory): Badge[] {
    const newlyUnlocked: Badge[] = [];
    const existingBadgeIds = new Set(this.data.userBadges.map((b) => b.badgeId));

    const plantCount = this.data.discoveries.filter((d) => d.category === 'plant').length;
    const flowerCount = this.data.discoveries.filter((d) => d.category === 'flower').length;
    const animalCount = this.data.discoveries.filter((d) => d.category === 'animal').length;

    const maybeUnlock = (badgeId: string) => {
      if (!existingBadgeIds.has(badgeId)) {
        const badgeDef = this.data.badges.find((b) => b.id === badgeId);
        if (badgeDef) {
          this.data.userBadges.push({
            userId: this.data.user.id,
            badgeId: badgeDef.id,
            unlockedAt: new Date().toISOString(),
          });
          existingBadgeIds.add(badgeId);
          newlyUnlocked.push(badgeDef);
        }
      }
    };

    if (flowerCount >= 1) maybeUnlock('badge-first-bloom');
    if (animalCount >= 1) maybeUnlock('badge-fauna-friend');
    if (plantCount >= 3) maybeUnlock('badge-flora-finder');
    if (animalCount >= 2) maybeUnlock('badge-wildlife-tracker');

    return newlyUnlocked;
  }

  private generateSmartMissions(discovery: Discovery): Mission[] {
    const newMissions: Mission[] = [];

    const existingTitles = new Set(this.data.missions.map((m) => m.title));

    if (discovery.category === 'flower') {
      const title = `Petal Color Variation: Beyond ${discovery.commonName}`;
      if (!existingTitles.has(title)) {
        newMissions.push({
          id: 'mission-' + Date.now() + '-fl',
          title,
          description: `You discovered ${discovery.commonName}! Now, look for another flower with a completely different petal color.`,
          category: 'flower',
          difficulty: 'easy',
          xpReward: 30,
          status: 'available',
          createdAt: new Date().toISOString(),
          icon: '🌸',
        });
      }
    } else if (discovery.category === 'animal') {
      const title = `Safe Distance Wildlife Observation`;
      if (!existingTitles.has(title)) {
        newMissions.push({
          id: 'mission-' + Date.now() + '-an',
          title,
          description: `After observing ${discovery.commonName}, quietly watch a bird or insect for 2 minutes without disturbing its movement.`,
          category: 'animal',
          difficulty: 'medium',
          xpReward: 40,
          status: 'available',
          createdAt: new Date().toISOString(),
          icon: '🐾',
        });
      }
    } else if (discovery.category === 'plant') {
      const title = `Leaf Silhouette Comparison`;
      if (!existingTitles.has(title)) {
        newMissions.push({
          id: 'mission-' + Date.now() + '-pl',
          title,
          description: `Find another plant nearby and compare its leaf shape (smooth, serrated, or lobed) with ${discovery.commonName}.`,
          category: 'plant',
          difficulty: 'easy',
          xpReward: 30,
          status: 'available',
          createdAt: new Date().toISOString(),
          icon: '🌱',
        });
      }
    }

    if (newMissions.length > 0) {
      this.data.missions.unshift(...newMissions);
    }

    return newMissions;
  }

  public getMissions(): Mission[] {
    return this.data.missions;
  }

  public completeMission(missionId: string): {
    success: boolean;
    mission?: Mission;
    xpEarned: number;
    levelUp: boolean;
    newProgress: UserProgress;
  } {
    const mission = this.data.missions.find((m) => m.id === missionId);
    if (!mission) {
      return {
        success: false,
        xpEarned: 0,
        levelUp: false,
        newProgress: this.data.userProgress,
      };
    }

    if (mission.status === 'completed') {
      return {
        success: true,
        mission,
        xpEarned: 0,
        levelUp: false,
        newProgress: this.data.userProgress,
      };
    }

    mission.status = 'completed';
    mission.completedAt = new Date().toISOString();

    const xpEarned = mission.xpReward || 30;
    const prevLevel = this.data.userProgress.level;
    const newXp = this.data.userProgress.xp + xpEarned;
    const levelCalc = calculateLevel(newXp);

    this.data.userProgress.xp = newXp;
    this.data.userProgress.level = levelCalc.level;
    this.data.userProgress.levelTitle = levelCalc.levelTitle;
    this.data.userProgress.nextLevelXp = levelCalc.nextLevelXp;
    this.data.userProgress.missionsCompleted += 1;

    const levelUp = levelCalc.level > prevLevel;

    // Check mission champion badge
    if (this.data.userProgress.missionsCompleted >= 3) {
      const badgeId = 'badge-mission-champion';
      const hasBadge = this.data.userBadges.some((b) => b.badgeId === badgeId);
      if (!hasBadge) {
        this.data.userBadges.push({
          userId: this.data.user.id,
          badgeId,
          unlockedAt: new Date().toISOString(),
        });
      }
    }

    this.saveData();

    return {
      success: true,
      mission,
      xpEarned,
      levelUp,
      newProgress: this.data.userProgress,
    };
  }

  public getBadges(): { allBadges: Badge[]; unlockedBadgeIds: string[] } {
    return {
      allBadges: this.data.badges,
      unlockedBadgeIds: this.data.userBadges.map((ub) => ub.badgeId),
    };
  }

  public getGreenZones(): GreenZone[] {
    return this.data.greenZones;
  }

  public getJournalEntries(): JournalEntry[] {
    return [...this.data.journalEntries].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  public addJournalEntry(entry: Omit<JournalEntry, 'id' | 'createdAt'>): JournalEntry {
    const newEntry: JournalEntry = {
      ...entry,
      id: 'journal-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      createdAt: new Date().toISOString(),
    };
    this.data.journalEntries.unshift(newEntry);

    // Check nature scribe badge
    if (this.data.journalEntries.length >= 1) {
      const badgeId = 'badge-nature-scribe';
      const hasBadge = this.data.userBadges.some((b) => b.badgeId === badgeId);
      if (!hasBadge) {
        this.data.userBadges.push({
          userId: this.data.user.id,
          badgeId,
          unlockedAt: new Date().toISOString(),
        });
      }
    }

    this.saveData();
    return newEntry;
  }

  public deleteJournalEntry(id: string): boolean {
    const idx = this.data.journalEntries.findIndex((j) => j.id === id);
    if (idx !== -1) {
      this.data.journalEntries.splice(idx, 1);
      this.saveData();
      return true;
    }
    return false;
  }

  public updateStreak(): { streak: number } {
    this.data.userProgress.streak += 1;
    if (this.data.userProgress.streak >= 3) {
      const badgeId = 'badge-streak-fire';
      const hasBadge = this.data.userBadges.some((b) => b.badgeId === badgeId);
      if (!hasBadge) {
        this.data.userBadges.push({
          userId: this.data.user.id,
          badgeId,
          unlockedAt: new Date().toISOString(),
        });
      }
    }
    this.saveData();
    return { streak: this.data.userProgress.streak };
  }
}

export const db = new Database();
