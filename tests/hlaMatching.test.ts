import { describe, expect, it } from 'vitest';
import {
  computeColdIschemiaRemainingHours,
  countHlaAntigenMatches,
  rankRecipientsForOrgan,
  scoreOrganMatch,
} from '../src/engine/hlaMatching';
import { ORGAN_OFFERS_SEED, ORGAN_WAITLIST_SEED } from '../src/data/organsSeed';

describe('HLA & Organ Exchange Engine', () => {
  it('counts 6/6 HLA antigen matches accurately', () => {
    const hla = { a1: 'A*02:01', a2: 'A*01:01', b1: 'B*44:02', b2: 'B*07:02', dr1: 'DRB1*04:01', dr2: 'DRB1*15:01' };
    const res = countHlaAntigenMatches(hla, hla);
    expect(res.matches).toBe(6);
    expect(res.mismatches).toBe(0);
  });

  it('marks ABO-incompatible organ allocation as INCOMPATIBLE', () => {
    const liverOffer = ORGAN_OFFERS_SEED[1]; // A+ LIVER
    const kidneyRecipient = ORGAN_WAITLIST_SEED[0]; // O- KIDNEY
    const res = scoreOrganMatch(liverOffer, kidneyRecipient);
    expect(res.allocationTier).toBe('INCOMPATIBLE');
    expect(res.compatibilityScore).toBe(0);
  });

  it('ranks waitlist recipients in descending compatibility score order', () => {
    const kidneyOffer = ORGAN_OFFERS_SEED[0];
    const ranked = rankRecipientsForOrgan(kidneyOffer, ORGAN_WAITLIST_SEED);
    expect(ranked.length).toBeGreaterThan(0);
    for (let i = 1; i < ranked.length; i++) {
      expect(ranked[i - 1].compatibilityScore).toBeGreaterThanOrEqual(ranked[i].compatibilityScore);
    }
  });

  it('computes cold ischemia remaining hours cleanly', () => {
    const offer = ORGAN_OFFERS_SEED[0];
    const res = computeColdIschemiaRemainingHours(offer);
    expect(res.remainingHours).toBeGreaterThanOrEqual(0);
    expect(res.utilizationPct).toBeGreaterThanOrEqual(0);
    expect(res.utilizationPct).toBeLessThanOrEqual(100);
  });
});
