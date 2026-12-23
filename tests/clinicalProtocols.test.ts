import { describe, expect, it } from 'vitest';
import { CLINICAL_SOPS } from '../src/data/protocolsSeed';
import { DONORS_SEED } from '../src/data/donorsSeed';
import { analyzeColdChainSeries } from '../src/engine/coldChainAnalytics';
import { runSerologicCrossmatch } from '../src/engine/crossmatchSimulator';
import { computeDonorMilestone } from '../src/engine/donorGamification';

describe('Clinical Protocols, Crossmatch & Cold-Chain Analytics', () => {
  it('clears electronic crossmatch when ABO compatible and IAT negative', () => {
    const res = runSerologicCrossmatch({
      donorGroup: 'O-',
      recipientGroup: 'A+',
      recipientAntibodies: [],
      donorPositiveAntigens: ['K'],
      iatScreenPositive: false,
    });
    expect(res.clearedForIssue).toBe(true);
    expect(res.electronicCrossmatchEligible).toBe(true);
  });

  it('blocks issue when recipient has antibody to donor minor antigen', () => {
    const res = runSerologicCrossmatch({
      donorGroup: 'A+',
      recipientGroup: 'A+',
      recipientAntibodies: ['Fya'],
      donorPositiveAntigens: ['Fya', 'K'],
      iatScreenPositive: true,
    });
    expect(res.clearedForIssue).toBe(false);
    expect(res.conflictingAntigens).toEqual(['Fya']);
  });

  it('quarantines units with severe cold-chain excursion', () => {
    const report = analyzeColdChainSeries(
      [
        { timestampIso: '2026-12-23T08:00:00Z', tempC: 4.0 },
        { timestampIso: '2026-12-23T08:15:00Z', tempC: 11.5 },
        { timestampIso: '2026-12-23T08:30:00Z', tempC: 12.1 },
      ],
      2,
      6,
    );
    expect(report.usable).toBe(false);
    expect(report.excursionSamples).toBe(2);
  });

  it('computes donor milestone and lives saved', () => {
    const milestone = computeDonorMilestone(DONORS_SEED[0]);
    expect(milestone.estimatedLivesSaved).toBe(DONORS_SEED[0].totalDonations * 3);
    expect(CLINICAL_SOPS.length).toBeGreaterThanOrEqual(4);
  });
});
