import type {
  BloodBatch,
  BloodGroup,
  EmergencyRequest,
  InventorySummaryByGroup,
} from '../types';
import { ALL_BLOOD_GROUPS } from './compatibility';

export function hoursUntilExpiry(expiresAt: string, nowMs: number = Date.now()): number {
  return (new Date(expiresAt).getTime() - nowMs) / (1000 * 60 * 60);
}

export function summarizeInventoryByGroup(
  batches: BloodBatch[],
  emergencies: EmergencyRequest[],
  nowMs: number = Date.now(),
): InventorySummaryByGroup[] {
  return ALL_BLOOD_GROUPS.map((bloodGroup) => {
    const groupBatches = batches.filter((b) => b.bloodGroup === bloodGroup);
    const availableUnits = groupBatches
      .filter((b) => b.status === 'AVAILABLE' || b.status === 'EXPIRING_SOON')
      .reduce((sum, b) => sum + b.units, 0);

    const reservedUnits = groupBatches
      .filter((b) => b.status === 'RESERVED' || b.status === 'IN_TRANSIT')
      .reduce((sum, b) => sum + b.units, 0);

    const expiringWithin48h = groupBatches
      .filter((b) => {
        if (b.status !== 'AVAILABLE' && b.status !== 'EXPIRING_SOON') return false;
        const hrs = hoursUntilExpiry(b.expiresAt, nowMs);
        return hrs > 0 && hrs <= 48;
      })
      .reduce((sum, b) => sum + b.units, 0);

    const demandUnits = emergencies
      .filter(
        (e) =>
          e.bloodGroup === bloodGroup &&
          e.status !== 'RESOLVED' &&
          e.status !== 'CANCELLED' &&
          e.status !== 'DELIVERED',
      )
      .reduce((sum, e) => sum + Math.max(0, e.unitsRequested - e.unitsFulfilled), 0);

    const demandScore = Math.min(100, demandUnits * 12 + (bloodGroup === 'O-' ? 25 : 5));

    let status: InventorySummaryByGroup['status'] = 'OPTIMAL';
    if (availableUnits <= 6 || availableUnits < demandUnits) {
      status = 'CRITICAL';
    } else if (availableUnits <= 14) {
      status = 'LOW';
    } else if (availableUnits <= 26) {
      status = 'ADEQUATE';
    }

    return {
      bloodGroup,
      availableUnits,
      reservedUnits,
      expiringWithin48h,
      demandScore,
      status,
    };
  });
}

export function forecastDaysOfSupply(
  availableUnits: number,
  dailyBurnRateUnits: number,
): { daysRemaining: number; reorderUrgency: 'IMMEDIATE' | 'SOON' | 'HEALTHY' } {
  const safeBurn = Math.max(0.5, dailyBurnRateUnits);
  const daysRemaining = Number((availableUnits / safeBurn).toFixed(1));
  const reorderUrgency =
    daysRemaining < 2 ? 'IMMEDIATE' : daysRemaining < 5 ? 'SOON' : 'HEALTHY';
  return { daysRemaining, reorderUrgency };
}
