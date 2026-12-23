import { describe, expect, it } from 'vitest';
import { locateRarePhenotypeUnits } from '../src/engine/rareBloodRegistry';
import { evaluatePbmAppropriateness } from '../src/engine/transfusionAuditRules';

describe('PBM Appropriateness & Rare Blood Registry', () => {
  it('locates frozen Bombay Oh units', () => {
    const units = locateRarePhenotypeUnits('BOMBAY_OH');
    expect(units.length).toBeGreaterThan(0);
    expect(units[0].unitsFrozen).toBeGreaterThan(0);
  });

  it('approves restrictive PRBC transfusion below 7.0 g/dL with single-unit policy', () => {
    const res = evaluatePbmAppropriateness({
      component: 'PACKED_RBC',
      hemoglobinGdl: 6.5,
      activeBleeding: false,
      acuteCoronarySyndrome: false,
    });
    expect(res.appropriate).toBe(true);
    expect(res.recommendedSingleUnitFirst).toBe(true);
  });

  it('flags non-bleeding PRBC order at Hb 8.5 g/dL without ACS for stewardship review', () => {
    const res = evaluatePbmAppropriateness({
      component: 'PACKED_RBC',
      hemoglobinGdl: 8.5,
      activeBleeding: false,
      acuteCoronarySyndrome: false,
    });
    expect(res.appropriate).toBe(false);
  });
});
