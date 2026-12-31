import { Mission, Species, EnvironmentalContext, HabitatHealthScore } from '../types/index.ts';

export const DEFAULT_SMART_MISSIONS: Mission[] = [
  {
    id: 'ms-water-warrior',
    title: 'Water Warrior',
    description: 'Help a native plant or flower stay hydrated by offering a gentle cup of water at its base.',
    category: 'plant',
    difficulty: 'easy',
    xpReward: 40,
    status: 'available',
    createdAt: new Date().toISOString(),
    icon: '💧',
  },
  {
    id: 'ms-protect-park',
    title: 'Protect Your Park',
    description: 'Learn how invasive plants crowd out native flowers and identify 3 healthy native trees.',
    category: 'protect',
    difficulty: 'medium',
    xpReward: 50,
    status: 'available',
    createdAt: new Date().toISOString(),
    icon: '🛡️',
  },
  {
    id: 'ms-green-starter',
    title: 'Green Starter',
    description: 'Investigate healthy garden soil with a magnifying glass to spot earthworms and dark organic compost.',
    category: 'learn',
    difficulty: 'medium',
    xpReward: 60,
    status: 'available',
    createdAt: new Date().toISOString(),
    icon: '🌱',
  },
  {
    id: 'ms-pollinator-patrol',
    title: 'Pollinator Patrol',
    description: 'Spend 3 minutes observing flowers without touching. Count how many honey bees and butterflies visit!',
    category: 'explore',
    difficulty: 'easy',
    xpReward: 35,
    status: 'available',
    createdAt: new Date().toISOString(),
    icon: '🐝',
  },
  {
    id: 'ms-seed-detective',
    title: 'Seed Dispersal Detective',
    description: 'Find a plant with seed pods or fluffy parachutes (like dandelion) and observe how the wind carries them.',
    category: 'explore',
    difficulty: 'easy',
    xpReward: 30,
    status: 'available',
    createdAt: new Date().toISOString(),
    icon: '🔍',
  },
  {
    id: 'ms-shade-shelter',
    title: 'Shade & Canopy Champion',
    description: 'Sit beneath a large native tree canopy (like Neem or Banyan) and feel how much cooler the air is.',
    category: 'learn',
    difficulty: 'easy',
    xpReward: 45,
    status: 'available',
    createdAt: new Date().toISOString(),
    icon: '🌳',
  },
];

export const missionService = {
  getInitialMissions(): Mission[] {
    return DEFAULT_SMART_MISSIONS;
  },

  generateMissionForScan(
    species: Partial<Species>,
    envData?: EnvironmentalContext,
    habitatScore?: HabitatHealthScore
  ): Mission {
    const isNative = species.classification === 'native';
    const isLowMoisture = envData?.soil.moisturePercentage ? envData.soil.moisturePercentage < 60 : false;
    const isPoorSoil = habitatScore ? habitatScore.breakdown.soilMoisture < 65 : false;

    if (species.classification === 'invasive') {
      return {
        id: 'ms-inv-' + Date.now(),
        title: 'Protect Your Park',
        description: `Learn how invasive species affect native biodiversity around ${species.commonName || 'the park'}. Report findings to an adult!`,
        category: 'protect',
        difficulty: 'medium',
        xpReward: 50,
        status: 'available',
        createdAt: new Date().toISOString(),
        icon: '🛡️',
        speciesTarget: species.commonName,
      };
    }

    if (isNative && isLowMoisture) {
      return {
        id: 'ms-nat-water-' + Date.now(),
        title: 'Water Warrior',
        description: `Soil moisture is low near this native ${species.commonName || 'specimen'}. Give it a gentle cup of fresh water!`,
        category: 'plant',
        difficulty: 'easy',
        xpReward: 40,
        status: 'available',
        createdAt: new Date().toISOString(),
        icon: '💧',
        speciesTarget: species.commonName,
      };
    }

    if (isPoorSoil) {
      return {
        id: 'ms-soil-' + Date.now(),
        title: 'Green Starter',
        description: `Help enrich the soil around ${species.commonName || 'this plant'} with fallen leaf mulch and gentle hydration.`,
        category: 'learn',
        difficulty: 'medium',
        xpReward: 60,
        status: 'available',
        createdAt: new Date().toISOString(),
        icon: '🌱',
        speciesTarget: species.commonName,
      };
    }

    // Default nature educational mission
    return {
      id: 'ms-nat-' + Date.now(),
      title: `${species.commonName || 'Nature'} Guardian`,
      description: `Observe ${species.commonName || 'this living species'} for 2 minutes and count how many insects or birds visit its branches.`,
      category: 'explore',
      difficulty: 'easy',
      xpReward: 45,
      status: 'available',
      createdAt: new Date().toISOString(),
      icon: '🌿',
      speciesTarget: species.commonName,
    };
  },
};
