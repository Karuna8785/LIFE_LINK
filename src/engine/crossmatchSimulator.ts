import type { BloodGroup } from '../types';
import { evaluateCompatibility } from './compatibility';

export type MinorAntigen = 'K' | 'k' | 'Fya' | 'Fyb' | 'Jka' | 'Jkb' | 'S' | 's' | 'C' | 'c' | 'E' | 'e';

export interface SerologicCrossmatchInput {
  donorGroup: BloodGroup;
  recipientGroup: BloodGroup;
  recipientAntibodies: MinorAntigen[];
  donorPositiveAntigens: MinorAntigen[];
  iatScreenPositive: boolean;
  emergencyUncrossmatched?: boolean;
}

export interface SerologicCrossmatchResult {
  clearedForIssue: boolean;
  electronicCrossmatchEligible: boolean;
  ahgCrossmatchRequired: boolean;
  conflictingAntigens: MinorAntigen[];
  summary: string;
}

export function runSerologicCrossmatch(
  input: SerologicCrossmatchInput,
): SerologicCrossmatchResult {
  const abo = evaluateCompatibility(input.donorGroup, input.recipientGroup, 'PACKED_RBC');
  const conflictingAntigens = input.recipientAntibodies.filter((ab) =>
    input.donorPositiveAntigens.includes(ab),
  );

  if (!abo.compatible) {
    return {
      clearedForIssue: false,
      electronicCrossmatchEligible: false,
      ahgCrossmatchRequired: true,
      conflictingAntigens,
      summary: `ABO/Rh major incompatibility (${input.donorGroup} -> ${input.recipientGroup}). Do NOT issue.`,
    };
  }

  if (conflictingAntigens.length > 0) {
    return {
      clearedForIssue: false,
      electronicCrossmatchEligible: false,
      ahgCrossmatchRequired: true,
      conflictingAntigens,
      summary: `Antigen-positive conflict detected: recipient has antibodies against ${conflictingAntigens.join(', ')}.`,
    };
  }

  if (input.iatScreenPositive) {
    return {
      clearedForIssue: Boolean(input.emergencyUncrossmatched),
      electronicCrossmatchEligible: false,
      ahgCrossmatchRequired: true,
      conflictingAntigens: [],
      summary: input.emergencyUncrossmatched
        ? 'Emergency release authorized pending full AHG crossmatch.'
        : 'Positive antibody screen: full AHG crossmatch required before issue.',
    };
  }

  return {
    clearedForIssue: true,
    electronicCrossmatchEligible: true,
    ahgCrossmatchRequired: false,
    conflictingAntigens: [],
    summary: 'Negative antibody screen & ABO/Rh compatible: cleared for electronic crossmatch.',
  };
}
