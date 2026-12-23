import type { BloodBatch, BloodComponent, BloodGroup } from '../types';

const GROUPS: BloodGroup[] = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];
const COMPONENTS: BloodComponent[] = [
  'PACKED_RBC',
  'WHOLE_BLOOD',
  'PLATELETS',
  'FRESH_FROZEN_PLASMA',
  'CRYOPRECIPITATE',
];
const HOSPITALS = ['HOSP-01', 'HOSP-02', 'HOSP-03', 'HOSP-04', 'HOSP-05', 'HOSP-06', 'HOSP-07', 'HOSP-08'];

function makeBatch(idx: number): BloodBatch {
  const bloodGroup = GROUPS[idx % GROUPS.length];
  const component = COMPONENTS[idx % COMPONENTS.length];
  const hospitalId = HOSPITALS[idx % HOSPITALS.length];
  const now = Date.now();

  const shelfDays =
    component === 'PLATELETS'
      ? 5
      : component === 'WHOLE_BLOOD'
        ? 35
        : component === 'PACKED_RBC'
          ? 42
          : 365;

  // Create some batches expiring within 36 hours for FEFO testing
  const remainingDays = idx % 9 === 0 ? 1.2 : Math.max(2, (shelfDays * ((idx % 7) + 1)) / 8);
  const collectedAt = new Date(now - (shelfDays - remainingDays) * 86400000).toISOString();
  const expiresAt = new Date(now + remainingDays * 86400000).toISOString();

  const status =
    idx % 15 === 0
      ? 'RESERVED'
      : remainingDays <= 2
        ? 'EXPIRING_SOON'
        : 'AVAILABLE';

  const currentTempC =
    component === 'PLATELETS'
      ? 22.0
      : component === 'FRESH_FROZEN_PLASMA' || component === 'CRYOPRECIPITATE'
        ? -23.5
        : 3.9;

  return {
    id: `BAT-${String(1001 + idx)}`,
    lotNumber: `LL-2026-${String(4100 + idx)}`,
    bloodGroup,
    component,
    units: bloodGroup === 'O-' || bloodGroup === 'AB-' ? 2 + (idx % 3) : 4 + (idx % 6),
    volumeMl: component === 'PLATELETS' ? 250 : component === 'PACKED_RBC' ? 300 : 450,
    hospitalId,
    donorId: `DNR-${String(101 + (idx % 24)).padStart(3, '0')}`,
    collectedAt,
    expiresAt,
    status,
    currentTempC,
    cmvNegative: idx % 3 === 0,
    irradiated: idx % 4 === 0,
    leukoreduced: true,
    crossmatchVerified: idx % 2 === 0,
  };
}

export const INVENTORY_SEED: BloodBatch[] = Array.from({ length: 48 }, (_, i) => makeBatch(i));
