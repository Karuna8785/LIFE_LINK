import { describe, expect, it } from 'vitest';
import { evaluateDonorEligibility } from '../src/engine/eligibilityEngine';

describe('Donor Eligibility Engine', () => {
  it('approves a healthy eligible donor', () => {
    const res = evaluateDonorEligibility({
      age: 28,
      weightKg: 68,
      hemoglobinGdl: 14.2,
      systolicBp: 120,
      diastolicBp: 78,
      temperatureC: 36.6,
      daysSinceLastDonation: 70,
      component: 'PACKED_RBC',
      recentSurgeryDays: null,
      recentTattooDays: null,
      onAntibiotics: false,
      pregnantOrRecentBirth: false,
      feverOrInfection: false,
    });
    expect(res.eligible).toBe(true);
    expect(res.status).toBe('ELIGIBLE');
  });

  it('defers donor in 56-day RBC cooldown window', () => {
    const res = evaluateDonorEligibility({
      age: 28,
      weightKg: 68,
      hemoglobinGdl: 14.2,
      systolicBp: 120,
      diastolicBp: 78,
      temperatureC: 36.6,
      daysSinceLastDonation: 20,
      component: 'PACKED_RBC',
      recentSurgeryDays: null,
      recentTattooDays: null,
      onAntibiotics: false,
      pregnantOrRecentBirth: false,
      feverOrInfection: false,
    });
    expect(res.eligible).toBe(false);
    expect(res.status).toBe('COOLDOWN');
    expect(res.nextEligibleDate).not.toBeNull();
  });
});
