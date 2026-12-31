import { db } from '../db.ts';
import { GreenZone, GeofenceStatus } from '../../types/index.ts';

export function calculateHaversineDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000; // Radius of Earth in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function evaluateGeofence(userLat: number, userLon: number): GeofenceStatus {
  const zones = db.getGreenZones();

  let activeZone: GreenZone | null = null;
  let nearestZone: GreenZone | null = null;
  let minDistance = Infinity;

  for (const zone of zones) {
    const dist = calculateHaversineDistanceMeters(userLat, userLon, zone.latitude, zone.longitude);
    if (dist < minDistance) {
      minDistance = dist;
      nearestZone = zone;
    }
    if (dist <= zone.radius) {
      activeZone = zone;
    }
  }

  return {
    isInside: activeZone !== null,
    activeZone,
    nearestZone,
    distanceToNearestMeters: minDistance === Infinity ? 0 : minDistance,
    userCoords: {
      latitude: userLat,
      longitude: userLon,
    },
  };
}
