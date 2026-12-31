import { EnvironmentalContext, HabitatHealthScore } from '../types/index.ts';

export const environmentService = {
  getEnvironmentalData(coords?: { latitude: number; longitude: number }): EnvironmentalContext {
    return {
      weather: {
        temperatureC: 28,
        temperatureF: 82,
        condition: 'Partly Sunny & Gentle Breeze',
        icon: '🌤️',
        humidity: 62,
        uvIndex: 5,
        season: 'Monsoon / Autumn',
      },
      soil: {
        type: 'Humus-Rich Garden Loam',
        moisture: 'Moderate',
        moisturePercentage: 72,
        phRange: '6.5 - 6.9 (Optimal Neutral)',
        description: 'Well-aerated soil rich in beneficial earthworms, leaf compost, and microbial fungi.',
      },
      location: {
        areaName: 'Community Pollinator Sanctuary',
        isGreenZone: true,
        greenZoneName: 'Willow Creek Pollinator Meadow',
        distanceToNearestGreenZoneMeters: 0,
      },
      habitat: {
        biome: 'Tropical Deciduous & Meadow Fringe',
        vegetationDensity: 'Dense Canopy with Open Pollinator Clearings',
        commonWildlife: ['Honeybees', 'Indian Palm Squirrels', 'Common Crows', 'Sunbirds'],
        biodiversityLevel: 'Good',
      },
      habitatScore: this.calculateHabitatScore({
        soilMoisturePercentage: 72,
        temperatureC: 28,
        isNativeDominant: true,
        speciesCount: 12,
      }),
    };
  },

  calculateHabitatScore(params: {
    soilMoisturePercentage?: number;
    temperatureC?: number;
    isNativeDominant?: boolean;
    speciesCount?: number;
    airQualityIndex?: number;
  }): HabitatHealthScore {
    // Conceptual weighting from Dandelion system specification:
    // Species rarity/native-vs-invasive: 30%
    // Soil moisture: 25%
    // Temperature anomaly: 20%
    // Local biodiversity: 15%
    // Air quality: 10%

    // 1. Native / Rarity score (out of 100)
    const nativeScore = params.isNativeDominant ? 92 : 65;

    // 2. Soil moisture score (out of 100)
    const moisture = params.soilMoisturePercentage ?? 72;
    // Optimal is 60 - 80%
    const soilScore = Math.max(40, 100 - Math.abs(moisture - 70) * 1.5);

    // 3. Temperature comfort score (out of 100)
    const temp = params.temperatureC ?? 28;
    // Ideal range for local flora is 22 - 30°C
    const tempScore = Math.max(50, 100 - Math.abs(temp - 26) * 3);

    // 4. Local biodiversity score (out of 100)
    const count = params.speciesCount ?? 12;
    const bioScore = Math.min(100, 50 + count * 3);

    // 5. Air quality score (out of 100)
    const aqiScore = params.airQualityIndex ?? 85;

    // Weighted composite calculation
    const weighted =
      nativeScore * 0.3 +
      soilScore * 0.25 +
      tempScore * 0.2 +
      bioScore * 0.15 +
      aqiScore * 0.1;

    const finalScore = Math.round(weighted);

    let label = 'Healthy Habitat';
    let recommendation = 'This ecosystem is flourishing! Native trees and balanced soil moisture support pollinators.';
    if (finalScore >= 85) {
      label = 'Thriving Sanctuary';
      recommendation = 'Exceptional biodiversity and ideal moisture! Perfect conditions for native seed germination.';
    } else if (finalScore < 65) {
      label = 'Habitat Needs Care';
      recommendation = 'Soil moisture is dipping low. Help native plants with morning watering and mulching.';
    }

    return {
      score: finalScore,
      label,
      breakdown: {
        speciesDiversity: Math.round(nativeScore * 0.9), // ~82
        soilMoisture: Math.round(soilScore),             // ~72
        temperatureScore: Math.round(tempScore),         // ~80
        biodiversityScore: Math.round(bioScore * 0.9),   // ~76
        airQualityScore: Math.round(aqiScore),           // ~85
      },
      recommendation,
    };
  },
};
