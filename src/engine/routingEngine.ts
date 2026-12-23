import type {
  AmbulanceUnit,
  BloodBatch,
  BloodComponent,
  BloodGroup,
  HospitalFacility,
  RouteCandidate,
} from '../types';
import { evaluateCompatibility } from './compatibility';

const EARTH_RADIUS_KM = 6371;

export function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((EARTH_RADIUS_KM * c).toFixed(2));
}

export function estimateEtaMinutes(
  distanceKm: number,
  vehicleType: AmbulanceUnit['vehicleType'],
  trafficFactor: number = 1.15,
): number {
  const avgSpeedKmh =
    vehicleType === 'AIR_MEDEVAC' ? 210 : vehicleType === 'COLD_CHAIN_COURIER' ? 62 : 54;
  const rawMinutes = (distanceKm / avgSpeedKmh) * 60 * trafficFactor;
  const dispatchOverhead = vehicleType === 'AIR_MEDEVAC' ? 8 : 4;
  return Math.max(3, Math.round(rawMinutes + dispatchOverhead));
}

export function rankSourceFacilitiesForEmergency(
  targetHospital: HospitalFacility,
  allHospitals: HospitalFacility[],
  batches: BloodBatch[],
  bloodGroup: BloodGroup,
  component: BloodComponent,
  unitsNeeded: number,
): RouteCandidate[] {
  const candidates: RouteCandidate[] = [];

  for (const source of allHospitals) {
    if (source.id === targetHospital.id) continue;

    const matchingUnits = batches
      .filter((b) => {
        if (b.hospitalId !== source.id) return false;
        if (b.component !== component) return false;
        if (b.status !== 'AVAILABLE' && b.status !== 'EXPIRING_SOON') return false;
        return evaluateCompatibility(b.bloodGroup, bloodGroup, component).compatible;
      })
      .reduce((sum, b) => sum + b.units, 0);

    if (matchingUnits === 0) continue;

    const distanceKm = haversineDistanceKm(
      source.latitude,
      source.longitude,
      targetHospital.latitude,
      targetHospital.longitude,
    );

    const recommendedVehicle: AmbulanceUnit['vehicleType'] =
      distanceKm > 55 && targetHospital.hasHelipad ? 'AIR_MEDEVAC' : 'COLD_CHAIN_COURIER';

    const trafficFactor = source.city === targetHospital.city ? 1.25 : 1.1;
    const estimatedEtaMin = estimateEtaMinutes(distanceKm, recommendedVehicle, trafficFactor);
    const coldChainViable = source.sensors.every((s) => s.status !== 'EXCURSION') && estimatedEtaMin <= 90;

    const coverageRatio = Math.min(1, matchingUnits / Math.max(1, unitsNeeded));
    const etaScore = Math.max(0, 60 - estimatedEtaMin);
    const compositeScore = Math.round(
      coverageRatio * 40 + (etaScore / 60) * 45 + (coldChainViable ? 15 : 0),
    );

    candidates.push({
      sourceHospitalId: source.id,
      sourceHospitalName: source.name,
      availableUnits: matchingUnits,
      distanceKm,
      trafficFactor,
      estimatedEtaMin,
      coldChainViable,
      compositeScore,
      recommendedVehicle,
    });
  }

  return candidates.sort((a, b) => b.compositeScore - a.compositeScore);
}
