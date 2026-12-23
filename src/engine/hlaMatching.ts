import type { HlaMatchResult, HlaTyping, OrganOffer, OrganWaitlistRecipient } from '../types';
import { evaluateCompatibility } from './compatibility';

export function countHlaAntigenMatches(donor: HlaTyping, recipient: HlaTyping): {
  matches: number;
  mismatches: number;
  matchedLoci: string[];
} {
  const matchedLoci: string[] = [];
  let matches = 0;

  const donorA = [donor.a1, donor.a2];
  const recipA = [recipient.a1, recipient.a2];
  for (const allele of recipA) {
    if (donorA.includes(allele)) {
      matches++;
      matchedLoci.push(`HLA-${allele}`);
    }
  }

  const donorB = [donor.b1, donor.b2];
  const recipB = [recipient.b1, recipient.b2];
  for (const allele of recipB) {
    if (donorB.includes(allele)) {
      matches++;
      matchedLoci.push(`HLA-${allele}`);
    }
  }

  const donorDr = [donor.dr1, donor.dr2];
  const recipDr = [recipient.dr1, recipient.dr2];
  for (const allele of recipDr) {
    if (donorDr.includes(allele)) {
      matches++;
      matchedLoci.push(`HLA-${allele}`);
    }
  }

  const clampedMatches = Math.min(6, matches);
  return {
    matches: clampedMatches,
    mismatches: 6 - clampedMatches,
    matchedLoci,
  };
}

export function computeColdIschemiaRemainingHours(offer: OrganOffer, nowMs: number = Date.now()): {
  elapsedHours: number;
  remainingHours: number;
  utilizationPct: number;
  criticalWindow: boolean;
} {
  const retrievedMs = new Date(offer.retrievedAt).getTime();
  const elapsedHours = Math.max(0, (nowMs - retrievedMs) / (1000 * 60 * 60));
  const remainingHours = Math.max(0, offer.maxColdIschemiaHours - elapsedHours);
  const utilizationPct = Math.min(100, (elapsedHours / offer.maxColdIschemiaHours) * 100);
  return {
    elapsedHours: Number(elapsedHours.toFixed(1)),
    remainingHours: Number(remainingHours.toFixed(1)),
    utilizationPct: Number(utilizationPct.toFixed(1)),
    criticalWindow: remainingHours <= 3,
  };
}

export function scoreOrganMatch(offer: OrganOffer, recipient: OrganWaitlistRecipient): HlaMatchResult {
  const reasons: string[] = [];

  if (offer.organType !== recipient.organNeeded) {
    return {
      recipient,
      offer,
      aboCompatible: false,
      hlaMismatchCount: 6,
      antigenMatches: 0,
      praPenalty: 0,
      compatibilityScore: 0,
      allocationTier: 'INCOMPATIBLE',
      reasons: [`Organ type mismatch: offer is ${offer.organType}, recipient needs ${recipient.organNeeded}.`],
    };
  }

  const abo = evaluateCompatibility(offer.bloodGroup, recipient.bloodGroup, 'PACKED_RBC');
  if (!abo.compatible) {
    return {
      recipient,
      offer,
      aboCompatible: false,
      hlaMismatchCount: 6,
      antigenMatches: 0,
      praPenalty: 0,
      compatibilityScore: 0,
      allocationTier: 'INCOMPATIBLE',
      reasons: [`ABO incompatibility: ${offer.bloodGroup} donor cannot be allocated to ${recipient.bloodGroup} recipient.`],
    };
  }

  const { matches, mismatches, matchedLoci } = countHlaAntigenMatches(offer.hla, recipient.hla);
  const hlaScore = (matches / 6) * 40;
  const urgencyContribution = (recipient.urgencyScore / 100) * 35;
  const waitBonus = Math.min(10, recipient.waitDays / 60);
  const pediatricBonus = recipient.pediatric ? 8 : 0;
  const exactAboBonus = abo.matchGrade === 'EXACT' ? 7 : 2;
  const praPenalty = Number(((recipient.praSensitizationPct / 100) * 15).toFixed(1));

  const rawScore = hlaScore + urgencyContribution + waitBonus + pediatricBonus + exactAboBonus - praPenalty;
  const compatibilityScore = Math.max(0, Math.min(100, Math.round(rawScore)));

  if (matches >= 4) {
    reasons.push(`Strong HLA concordance (${matches}/6 antigens: ${matchedLoci.join(', ')}).`);
  } else {
    reasons.push(`HLA match: ${matches}/6 antigens (${mismatches} mismatches).`);
  }

  if (recipient.urgencyScore >= 80) {
    reasons.push(`High clinical urgency score (${recipient.urgencyScore}/100).`);
  }
  if (recipient.pediatric) {
    reasons.push('Pediatric priority allocation bonus (+8 pts).');
  }
  if (recipient.praSensitizationPct >= 50) {
    reasons.push(`Elevated PRA sensitization (${recipient.praSensitizationPct}%): virtual crossmatch required.`);
  }

  let allocationTier: HlaMatchResult['allocationTier'] = 'TIER_3_STANDARD';
  if (compatibilityScore >= 75 || (recipient.urgencyScore >= 88 && mismatches <= 3)) {
    allocationTier = 'TIER_1_PRIORITY';
  } else if (compatibilityScore >= 55) {
    allocationTier = 'TIER_2_STRONG';
  }

  return {
    recipient,
    offer,
    aboCompatible: true,
    hlaMismatchCount: mismatches,
    antigenMatches: matches,
    praPenalty,
    compatibilityScore,
    allocationTier,
    reasons,
  };
}

export function rankRecipientsForOrgan(
  offer: OrganOffer,
  waitlist: OrganWaitlistRecipient[],
): HlaMatchResult[] {
  return waitlist
    .filter((r) => r.organNeeded === offer.organType)
    .map((r) => scoreOrganMatch(offer, r))
    .sort((a, b) => b.compatibilityScore - a.compatibilityScore);
}
