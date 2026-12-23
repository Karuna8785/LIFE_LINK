import type { BloodComponent, EligibilityEvaluation, EligibilityInput } from '../types';

const COMPONENT_COOLDOWN_DAYS: Record<BloodComponent, number> = {
  WHOLE_BLOOD: 56,
  PACKED_RBC: 56,
  PLATELETS: 7,
  FRESH_FROZEN_PLASMA: 28,
  CRYOPRECIPITATE: 28,
};

export function evaluateDonorEligibility(input: EligibilityInput, now: Date = new Date()): EligibilityEvaluation {
  const deferralReasons: string[] = [];
  const advisories: string[] = [];
  let readinessScore = 100;

  if (input.age < 18 || input.age > 65) {
    deferralReasons.push(`Age ${input.age} is outside standard donor range (18–65 years).`);
  }

  if (input.weightKg < 50) {
    deferralReasons.push(`Weight ${input.weightKg} kg is below the 50 kg minimum requirement.`);
  }

  if (input.hemoglobinGdl < 12.5) {
    deferralReasons.push(`Hemoglobin ${input.hemoglobinGdl} g/dL is below the 12.5 g/dL minimum threshold.`);
  } else if (input.hemoglobinGdl > 18.5) {
    advisories.push('Elevated hemoglobin (>18.5 g/dL): physician review recommended.');
    readinessScore -= 10;
  }

  if (input.systolicBp < 90 || input.systolicBp > 180) {
    deferralReasons.push(`Systolic BP ${input.systolicBp} mmHg is outside safe range (90–180 mmHg).`);
  }

  if (input.diastolicBp < 50 || input.diastolicBp > 100) {
    deferralReasons.push(`Diastolic BP ${input.diastolicBp} mmHg is outside safe range (50–100 mmHg).`);
  }

  if (input.temperatureC > 37.5) {
    deferralReasons.push(`Elevated body temperature (${input.temperatureC}°C > 37.5°C).`);
  }

  const requiredCooldown = COMPONENT_COOLDOWN_DAYS[input.component];
  let nextEligibleDate: string | null = null;

  if (input.daysSinceLastDonation !== null && input.daysSinceLastDonation < requiredCooldown) {
    const daysRemaining = requiredCooldown - input.daysSinceLastDonation;
    deferralReasons.push(
      `Cooldown active: ${daysRemaining} day(s) remaining before next ${input.component.replace(/_/g, ' ')} donation.`,
    );
    const nextDate = new Date(now.getTime() + daysRemaining * 24 * 60 * 60 * 1000);
    nextEligibleDate = nextDate.toISOString();
  }

  if (input.recentSurgeryDays !== null && input.recentSurgeryDays < 180) {
    deferralReasons.push('Major surgery within the past 6 months requires temporary deferral.');
  }

  if (input.recentTattooDays !== null && input.recentTattooDays < 90) {
    deferralReasons.push('Tattoo or piercing within the past 90 days requires temporary deferral.');
  }

  if (input.onAntibiotics) {
    deferralReasons.push('Active antibiotic course: complete therapy and wait 7 days symptom-free.');
  }

  if (input.pregnantOrRecentBirth) {
    deferralReasons.push('Pregnancy or delivery within past 6 months requires temporary deferral.');
  }

  if (input.feverOrInfection) {
    deferralReasons.push('Recent fever or acute infection reported.');
  }

  if (deferralReasons.length > 0) {
    readinessScore = Math.max(0, 45 - deferralReasons.length * 12);
  } else {
    if (input.hemoglobinGdl >= 14.0) readinessScore = Math.min(100, readinessScore);
    advisories.push('Hydrate with 500 mL water 30 minutes prior to phlebotomy.');
  }

  const eligible = deferralReasons.length === 0;
  const status = eligible
    ? 'ELIGIBLE'
    : input.daysSinceLastDonation !== null &&
        input.daysSinceLastDonation < requiredCooldown &&
        deferralReasons.length === 1
      ? 'COOLDOWN'
      : 'DEFERRED_TEMP';

  return {
    eligible,
    status,
    deferralReasons,
    advisories,
    nextEligibleDate,
    readinessScore,
  };
}
