import { EnvironmentalContext } from '../../types/index.ts';

export class WeatherService {
  public async getWeather(lat?: number, lon?: number): Promise<EnvironmentalContext['weather']> {
    // Current date logic for seasonal context
    const month = new Date().getMonth(); // 0-11
    let season = 'Spring';
    if (month >= 2 && month <= 4) season = 'Spring';
    else if (month >= 5 && month <= 7) season = 'Summer';
    else if (month >= 8 && month <= 10) season = 'Autumn';
    else season = 'Winter';

    // Approximate pleasant exploration weather
    const baseTempC = season === 'Summer' ? 24 : season === 'Spring' ? 19 : season === 'Autumn' ? 16 : 11;
    const tempOffset = ((Math.sin((lat || 37.77) * 10) + Math.cos((lon || -122.42) * 10)) * 2);
    const tempC = Math.round(baseTempC + tempOffset);
    const tempF = Math.round((tempC * 9) / 5 + 32);

    return {
      temperatureC: tempC,
      temperatureF: tempF,
      condition: 'Partly Sunny & Mild',
      icon: '🌤️',
      humidity: 58,
      uvIndex: 4,
      season,
    };
  }
}

export class SoilService {
  public async getSoilContext(lat?: number, lon?: number, habitat?: string): Promise<EnvironmentalContext['soil']> {
    return {
      type: 'Rich Garden Loam with Organic Humus',
      moisture: 'Moderate Moist (Optimal for root growth)',
      phRange: '6.4 - 6.8 (Slightly Acidic to Neutral)',
      description: 'Well-aerated soil rich in beneficial earthworms, leaf compost, and microbial fungi.',
    };
  }
}

export class LocationService {
  public getApproximateArea(lat?: number, lon?: number): string {
    if (!lat || !lon) {
      return 'Sunlit Meadow & Parklands';
    }
    // Safe approximate area name, no child GPS coordinates exposed
    const latInt = Math.floor(lat * 10) / 10;
    const lonInt = Math.floor(lon * 10) / 10;
    return `Regional Green Corridor (${latInt > 0 ? 'North' : 'South'} Trail Sector)`;
  }
}

export class HabitatService {
  public async getHabitatContext(category?: string): Promise<EnvironmentalContext['habitat']> {
    return {
      biome: 'Temperate Woodland & Meadow Fringe',
      vegetationDensity: 'Dense Understory with Open Sunlit Clearings',
      commonWildlife: ['Honeybees', 'Monarch Butterflies', 'Robins', 'Tree Frogs', 'Fox Squirrels'],
    };
  }
}

export const weatherService = new WeatherService();
export const soilService = new SoilService();
export const locationService = new LocationService();
export const habitatService = new HabitatService();

export async function getFullEnvironmentalContext(
  lat?: number,
  lon?: number,
  category?: string
): Promise<EnvironmentalContext> {
  const [weather, soil, habitat] = await Promise.all([
    weatherService.getWeather(lat, lon),
    soilService.getSoilContext(lat, lon),
    habitatService.getHabitatContext(category),
  ]);

  const areaName = locationService.getApproximateArea(lat, lon);

  return {
    weather,
    soil,
    location: {
      areaName,
      isGreenZone: false,
    },
    habitat,
  };
}
