import { describe, expect, it } from 'vitest';
import {
  ALL_BLOOD_GROUPS,
  evaluateCompatibility,
  getCompatibleDonorGroups,
  selectFefoBatchesForRequest,
} from '../src/engine/compatibility';
import type { BloodBatch } from '../src/types';

describe('Clinical Compatibility Engine', () => {
  it('treats O- as universal Packed RBC donor', () => {
    for (const recipient of ALL_BLOOD_GROUPS) {
      const res = evaluateCompatibility('O-', recipient, 'PACKED_RBC');
      expect(res.compatible).toBe(true);
    }
  });

  it('rejects AB+ RBCs for O- recipient', () => {
    const res = evaluateCompatibility('AB+', 'O-', 'PACKED_RBC');
    expect(res.compatible).toBe(false);
    expect(res.matchGrade).toBe('INCOMPATIBLE');
    expect(res.priorityScore).toBe(0);
  });

  it('inverts plasma compatibility so AB+ FFP is universal plasma donor', () => {
    for (const recipient of ALL_BLOOD_GROUPS) {
      const res = evaluateCompatibility('AB+', recipient, 'FRESH_FROZEN_PLASMA');
      expect(res.compatible).toBe(true);
    }
    const oToAb = evaluateCompatibility('O-', 'AB+', 'FRESH_FROZEN_PLASMA');
    expect(oToAb.compatible).toBe(false);
  });

  it('returns sorted compatible donor groups for A+', () => {
    const donors = getCompatibleDonorGroups('A+', 'PACKED_RBC');
    expect(donors[0]).toBe('A+');
    expect(donors).toContain('O-');
    expect(donors).toContain('A-');
    expect(donors).not.toContain('B+');
  });

  it('allocates earliest-expiring exact-match batches first (FEFO)', () => {
    const now = Date.now();
    const batches: BloodBatch[] = [
      {
        id: 'B1',
        lotNumber: 'LOT-LATE',
        bloodGroup: 'A+',
        component: 'PACKED_RBC',
        units: 3,
        volumeMl: 300,
        hospitalId: 'HOSP-01',
        donorId: 'D1',
        collectedAt: new Date(now - 5 * 86400000).toISOString(),
        expiresAt: new Date(now + 20 * 86400000).toISOString(),
        status: 'AVAILABLE',
        currentTempC: 4,
        cmvNegative: true,
        irradiated: false,
        leukoreduced: true,
        crossmatchVerified: true,
      },
      {
        id: 'B2',
        lotNumber: 'LOT-SOON',
        bloodGroup: 'A+',
        component: 'PACKED_RBC',
        units: 2,
        volumeMl: 300,
        hospitalId: 'HOSP-01',
        donorId: 'D2',
        collectedAt: new Date(now - 38 * 86400000).toISOString(),
        expiresAt: new Date(now + 2 * 86400000).toISOString(),
        status: 'EXPIRING_SOON',
        currentTempC: 4,
        cmvNegative: true,
        irradiated: false,
        leukoreduced: true,
        crossmatchVerified: true,
      },
    ];

    const alloc = selectFefoBatchesForRequest(batches, {
      recipientGroup: 'A+',
      component: 'PACKED_RBC',
      unitsNeeded: 2,
    });
    expect(alloc.totalUnitsAllocated).toBe(2);
    expect(alloc.selectedBatches[0].id).toBe('B2');
  });
});
