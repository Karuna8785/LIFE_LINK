import { describe, expect, it } from 'vitest';
import { DONORS_SEED, EMERGENCIES_SEED, HOSPITALS_SEED, INVENTORY_SEED } from '../src/data';
import { buildRegionalFhirBundle } from '../src/engine/fhirAdapter';
import { buildMtpCoolerPack } from '../src/engine/massiveTransfusion';
import { calculatePediatricTransfusionDose } from '../src/engine/pediatricDosing';
import { generateWastageRedistributionPlan } from '../src/engine/wastageOptimizer';

describe('Extended Clinical & Interoperability Engines', () => {
  it('builds a valid HL7 FHIR R4 Bundle with all resource types', () => {
    const bundle = buildRegionalFhirBundle({
      hospitals: HOSPITALS_SEED,
      batches: INVENTORY_SEED,
      emergencies: EMERGENCIES_SEED,
      donors: DONORS_SEED,
    });
    expect(bundle.resourceType).toBe('Bundle');
    expect(bundle.total).toBe(bundle.entry.length);
    expect(bundle.entry.some((e) => e.resource.resourceType === 'BiologicallyDerivedProduct')).toBe(true);
  });

  it('calculates safe pediatric PRBC transfusion volume and rate', () => {
    const res = calculatePediatricTransfusionDose({
      weightKg: 20,
      component: 'PACKED_RBC',
      targetHbRiseGdl: 3,
    });
    expect(res.recommendedVolumeMl).toBeGreaterThanOrEqual(200);
    expect(res.recommendedVolumeMl).toBeLessThanOrEqual(400);
    expect(res.infusionRateMlPerHr).toBeGreaterThan(0);
  });

  it('builds Pack #1 MTP cooler with O- release and TXA checkpoint', () => {
    const mtp = buildMtpCoolerPack(1, 'A+');
    expect(mtp.releaseGroup).toBe('O-');
    expect(mtp.pack.txaRecommended).toBe(true);
    expect(mtp.pack.prbcUnits).toBe(4);
  });

  it('generates wastage redistribution suggestions for near-expiry batches', () => {
    const plan = generateWastageRedistributionPlan(INVENTORY_SEED, HOSPITALS_SEED);
    expect(Array.isArray(plan)).toBe(true);
    for (let i = 1; i < plan.length; i++) {
      expect(plan[i - 1].priorityScore).toBeGreaterThanOrEqual(plan[i].priorityScore);
    }
  });
});
