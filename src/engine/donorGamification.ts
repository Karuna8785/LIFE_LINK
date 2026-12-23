import type { DonorProfile, DonorTier } from '../types';

export interface DonorMilestone {
  tier: DonorTier;
  minDonations: number;
  nextTier: DonorTier | null;
  donationsToNext: number;
  estimatedLivesSaved: number;
}

const TIER_THRESHOLDS: Array<{ tier: DonorTier; min: number }> = [
  { tier: 'BRONZE', min: 0 },
  { tier: 'SILVER', min: 3 },
  { tier: 'GOLD', min: 6 },
  { tier: 'PLATINUM', min: 10 },
  { tier: 'SENTINEL', min: 15 },
];

export function computeDonorMilestone(donor: DonorProfile): DonorMilestone {
  let currentIdx = 0;
  for (let i = 0; i < TIER_THRESHOLDS.length; i++) {
    if (donor.totalDonations >= TIER_THRESHOLDS[i].min) {
      currentIdx = i;
    }
  }
  const current = TIER_THRESHOLDS[currentIdx];
  const next = TIER_THRESHOLDS[currentIdx + 1] ?? null;
  const donationsToNext = next ? Math.max(0, next.min - donor.totalDonations) : 0;

  return {
    tier: current.tier,
    minDonations: current.min,
    nextTier: next ? next.tier : null,
    donationsToNext,
    estimatedLivesSaved: donor.totalDonations * 3,
  };
}
