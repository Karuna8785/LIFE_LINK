import type { BloodBatch, HospitalFacility } from '../types';
import { hoursUntilExpiry } from './inventoryForecast';
import { haversineDistanceKm } from './routingEngine';

export interface RedistributionSuggestion {
  id: string;
  batchId: string;
  lotNumber: string;
  bloodGroup: BloodBatch['bloodGroup'];
  component: BloodBatch['component'];
  units: number;
  hoursRemaining: number;
  fromHospitalId: string;
  fromHospitalName: string;
  toHospitalId: string;
  toHospitalName: string;
  distanceKm: number;
  priorityScore: number;
}

export function generateWastageRedistributionPlan(
  batches: BloodBatch[],
  hospitals: HospitalFacility[],
): RedistributionSuggestion[] {
  const suggestions: RedistributionSuggestion[] = [];
  const nearExpiry = batches.filter((b) => {
    if (b.status !== 'AVAILABLE' && b.status !== 'EXPIRING_SOON') return false;
    const hrs = hoursUntilExpiry(b.expiresAt);
    return hrs > 0 && hrs <= 96;
  });

  for (const batch of nearExpiry) {
    const fromHospital = hospitals.find((h) => h.id === batch.hospitalId);
    if (!fromHospital) continue;

    // Prefer trauma centers or hospitals with shortages of this blood group
    const targets = hospitals
      .filter((h) => h.id !== fromHospital.id && h.type !== 'BLOOD_BANK')
      .map((toHospital) => {
        const distanceKm = haversineDistanceKm(
          fromHospital.latitude,
          fromHospital.longitude,
          toHospital.latitude,
          toHospital.longitude,
        );
        const hasShortage = toHospital.criticalShortages.includes(batch.bloodGroup);
        const isLevel1 = toHospital.traumaLevel === 1;
        const hrs = Math.max(1, Math.round(hoursUntilExpiry(batch.expiresAt)));
        const priorityScore = Math.round(
          (hasShortage ? 45 : 10) + (isLevel1 ? 25 : 10) + Math.max(0, 30 - distanceKm * 0.5),
        );
        return { toHospital, distanceKm, hrs, priorityScore };
      })
      .sort((a, b) => b.priorityScore - a.priorityScore);

    const best = targets[0];
    if (!best) continue;

    suggestions.push({
      id: `REDIST-${batch.id}`,
      batchId: batch.id,
      lotNumber: batch.lotNumber,
      bloodGroup: batch.bloodGroup,
      component: batch.component,
      units: batch.units,
      hoursRemaining: best.hrs,
      fromHospitalId: fromHospital.id,
      fromHospitalName: fromHospital.name,
      toHospitalId: best.toHospital.id,
      toHospitalName: best.toHospital.name,
      distanceKm: best.distanceKm,
      priorityScore: best.priorityScore,
    });
  }

  return suggestions.sort((a, b) => b.priorityScore - a.priorityScore);
}
