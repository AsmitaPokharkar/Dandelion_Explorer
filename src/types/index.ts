export type NatureCategory = 'plant' | 'flower' | 'animal';
export type SpeciesClassification = 'native' | 'invasive' | 'introduced';
export type UserMode = 'child' | 'parent';

export interface User {
  id: string;
  name: string;
  email?: string;
  age: number;
  preferredLanguage: string;
  avatar: string;
  createdAt: string;
  onboardingCompleted?: boolean;
  isGuest?: boolean;
}

export interface AuthSession {
  token: string;
  user: User;
  expiresAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
  avatar?: string;
  age?: number;
}

export interface ResetPasswordPayload {
  email: string;
  code: string;
  newPassword: string;
}


export interface Species {
  id: string;
  commonName: string;
  scientificName: string;
  category: NatureCategory;
  classification: SpeciesClassification;
  confidence: number;
  environmentalImportance: 'High' | 'Moderate' | 'Critical';
  funFact: string;
  conservationInfo: string;
  imageUrl: string;
  description: string;
  defaultMissions?: string[];
}

export interface Discovery {
  id: string;
  userId: string;
  category: NatureCategory;
  commonName: string;
  scientificName?: string;
  confidence: number;
  classification?: SpeciesClassification;
  environmentalImportance?: 'High' | 'Moderate' | 'Critical';
  imageUrl: string;
  capturedImage?: string;
  timestamp?: string;
  location?: string;
  latitude?: number;
  longitude?: number;
  locationArea: string;
  source: string;
  createdAt: string;
  description?: string;
  funFact?: string;
  habitatInfo?: string;
  careOrSafetyTip?: string;
  xpEarned?: number;
  visualCues?: { feature: string; detail: string; matched?: boolean }[];
  isSaved?: boolean;
}

export interface NatureRecognitionAlternative {
  commonName: string;
  scientificName?: string;
  confidence: number;
}

export interface NatureRecognitionResult {
  category: NatureCategory;
  commonName: string;
  scientificName?: string;
  confidence: number;
  classification?: SpeciesClassification;
  environmentalImportance?: 'High' | 'Moderate' | 'Critical';
  alternatives?: NatureRecognitionAlternative[];
  description?: string;
  source: string;
  funFact?: string;
  habitatInfo?: string;
  careOrSafetyTip?: string;
  isConfident?: boolean;
  imageUrl?: string;
  visualCues?: { feature: string; detail: string; matched?: boolean }[];
  providerNotice?: string;
  // Animal and AI provider enhancements
  taxonomicGroup?: string;
  identificationStatus?: 'Likely match' | 'Tentative match' | 'Unable to identify reliably' | 'Category mismatch';
  conservationStatus?: string;
  limitations?: string;
  isCategoryMismatch?: boolean;
  detectedCategory?: 'plant' | 'flower' | 'animal' | 'other';
  isAIEstimate?: boolean;
  provider?: string;
  inaturalistData?: {
    taxonId?: number;
    observationsCount?: number;
    wikipediaUrl?: string;
    conservationStatus?: string;
  };
}

export interface PassportStamp {
  id: string;
  category: NatureCategory;
  name: string;
  locationArea: string;
  date: string;
  icon: string;
  stampColor: string;
  rarity?: 'common' | 'rare' | 'legendary';
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  category: NatureCategory | 'general' | 'plant' | 'protect' | 'learn' | 'explore';
  difficulty: 'easy' | 'medium' | 'hard';
  xpReward: number;
  status: 'available' | 'in_progress' | 'completed';
  createdAt: string;
  completedAt?: string;
  icon?: string;
  speciesTarget?: string;
}

export interface UserProgress {
  userId: string;
  xp: number;
  level: number;
  levelTitle: string;
  streak: number;
  discoveriesCount: number;
  missionsCompleted: number;
  nextLevelXp: number;
  impactPoints: number;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  requirement: string;
  category: 'discoveries' | 'missions' | 'zones' | 'streak' | 'general';
  progress?: number; // 0 to 100
  totalNeeded?: number;
  currentValue?: number;
}

export interface UserBadge {
  userId: string;
  badgeId: string;
  unlockedAt: string;
  badge?: Badge;
}

export interface GreenZone {
  id: string;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
  radius: number; // in meters
  type: 'park' | 'nature_reserve' | 'botanical_garden' | 'wetland' | 'community_garden';
  safetyInformation: string[];
  keyHighlights: string[];
  recommendedActivities: string[];
}

export interface JournalEntry {
  id: string;
  userId: string;
  discoveryId?: string;
  title: string;
  note: string;
  imageUrl?: string;
  category?: NatureCategory;
  locationArea: string;
  createdAt: string;
}

export interface HabitatHealthScore {
  score: number; // 0 - 100
  label: string; // e.g. "Healthy Habitat", "Thriving Sanctuary", "Needs Care"
  breakdown: {
    speciesDiversity: number;
    soilMoisture: number;
    temperatureScore: number;
    biodiversityScore: number;
    airQualityScore: number;
  };
  recommendation: string;
}

export interface ActivityLog {
  id: string;
  title: string;
  subtitle?: string;
  type: 'scan' | 'mission' | 'badge' | 'streak';
  xp: number;
  timestamp: string;
  icon: string;
}

export interface StreakDay {
  dateStr: string;
  dayShort: string;
  isCompleted: boolean;
  isToday: boolean;
}

export interface EnvironmentalContext {
  weather: {
    temperatureC: number;
    temperatureF: number;
    condition: string;
    icon: string;
    humidity: number;
    uvIndex: number;
    season: string;
  };
  soil: {
    type: string;
    moisture: string;
    moisturePercentage?: number;
    phRange: string;
    description: string;
  };
  location: {
    areaName: string;
    isGreenZone: boolean;
    greenZoneName?: string;
    distanceToNearestGreenZoneMeters?: number;
  };
  habitat: {
    biome: string;
    vegetationDensity: string;
    commonWildlife: string[];
    biodiversityLevel?: 'Good' | 'Moderate' | 'Excellent';
  };
  habitatScore?: HabitatHealthScore;
}

export interface GeofenceStatus {
  isInside: boolean;
  activeZone: GreenZone | null;
  nearestZone: GreenZone | null;
  distanceToNearestMeters: number;
  userCoords: {
    latitude: number;
    longitude: number;
    accuracy?: number;
  };
}

export interface ClassificationResult {
  label: string;
  category: NatureCategory;
  confidence: number;
  alternatives: { label: string; confidence: number; category: NatureCategory }[];
}

export interface LocalClassifier {
  initialize(): Promise<void>;
  classify(imageBuffer: Buffer): Promise<ClassificationResult>;
  getSupportedClasses(): { label: string; category: NatureCategory }[];
}
