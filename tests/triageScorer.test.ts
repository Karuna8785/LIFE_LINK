import { describe, expect, it } from 'vitest';
import { evaluateEmergencyTriage } from '../src/engine/triageScorer';

describe('ATLS Emergency Triage Scorer', () => {
  it('triggers P1_CRITICAL and MTP for Class IV hemorrhage', () => {
    const res = evaluateEmergencyTriage({
      heartRateBpm: 138,
      systolicBp: 72,
      respiratoryRate: 30,
      spo2Pct: 88,
      estimatedBloodLossMl: 2150,
      glasgowComaScale: 9,
      lactateMmolL: 5.4,
    });
    expect(res.severity).toBe('P1_CRITICAL');
    expect(res.hemorrhageClass).toBe(4);
    expect(res.massiveTransfusionProtocol).toBe(true);
    expect(res.recommendedUnits).toBe(8);
  });

  it('assigns P3_STANDARD for stable vitals and minimal blood loss', () => {
    const res = evaluateEmergencyTriage({
      heartRateBpm: 76,
      systolicBp: 122,
      respiratoryRate: 16,
      spo2Pct: 99,
      estimatedBloodLossMl: 150,
      glasgowComaScale: 15,
    });
    expect(res.severity).toBe('P3_STANDARD');
    expect(res.hemorrhageClass).toBe(1);
    expect(res.massiveTransfusionProtocol).toBe(false);
  });
});
