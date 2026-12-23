import type { EmergencySeverity, PatientVitalsInput, TriageEvaluation } from '../types';

/**
 * Computes ATLS Hemorrhage Class (I-IV), Shock Index (HR / SBP),
 * Massive Transfusion Protocol (MTP) trigger, and composite urgency score (0-100).
 */
export function evaluateEmergencyTriage(vitals: PatientVitalsInput): TriageEvaluation {
  const safeSbp = Math.max(40, vitals.systolicBp);
  const shockIndex = Number((vitals.heartRateBpm / safeSbp).toFixed(2));

  let hemorrhageClass: 1 | 2 | 3 | 4 = 1;
  if (vitals.estimatedBloodLossMl >= 2000 || shockIndex >= 1.4 || safeSbp < 75) {
    hemorrhageClass = 4;
  } else if (vitals.estimatedBloodLossMl >= 1500 || shockIndex >= 1.0 || safeSbp < 90) {
    hemorrhageClass = 3;
  } else if (vitals.estimatedBloodLossMl >= 750 || vitals.heartRateBpm >= 100) {
    hemorrhageClass = 2;
  }

  let score = 20;
  if (shockIndex >= 1.3) score += 30;
  else if (shockIndex >= 1.0) score += 20;
  else if (shockIndex >= 0.8) score += 10;

  if (hemorrhageClass === 4) score += 30;
  else if (hemorrhageClass === 3) score += 22;
  else if (hemorrhageClass === 2) score += 12;

  if (vitals.spo2Pct < 90) score += 12;
  else if (vitals.spo2Pct < 94) score += 6;

  if (vitals.glasgowComaScale <= 8) score += 12;
  else if (vitals.glasgowComaScale <= 12) score += 6;

  if (vitals.lactateMmolL !== undefined && vitals.lactateMmolL >= 4.0) {
    score += 10;
  }

  const urgencyScore = Math.min(100, Math.max(10, Math.round(score)));

  let severity: EmergencySeverity = 'P3_STANDARD';
  if (urgencyScore >= 72 || hemorrhageClass >= 3 || shockIndex >= 1.1) {
    severity = 'P1_CRITICAL';
  } else if (urgencyScore >= 45 || hemorrhageClass === 2) {
    severity = 'P2_URGENT';
  }

  const massiveTransfusionProtocol =
    hemorrhageClass >= 3 || shockIndex >= 1.2 || vitals.estimatedBloodLossMl >= 1500;

  const recommendedUnits =
    hemorrhageClass === 4 ? 8 : hemorrhageClass === 3 ? 6 : hemorrhageClass === 2 ? 3 : 2;

  const actionChecklist: string[] = [];
  if (massiveTransfusionProtocol) {
    actionChecklist.push('Activate Massive Transfusion Protocol (1:1:1 PRBC:FFP:PLT ratio).');
    actionChecklist.push('Release uncrossmatched O- / low-titer O+ units immediately if type & screen pending.');
  } else {
    actionChecklist.push('Perform STAT type & electronic crossmatch.');
  }
  if (shockIndex >= 1.0) {
    actionChecklist.push(`Elevated Shock Index (${shockIndex}): secure dual large-bore IV/IO access.`);
  }
  if (vitals.spo2Pct < 92) {
    actionChecklist.push(`Hypoxemia (SpO2 ${vitals.spo2Pct}%): high-flow O2 / airway readiness.`);
  }
  if (vitals.glasgowComaScale <= 10) {
    actionChecklist.push(`Depressed GCS (${vitals.glasgowComaScale}): neuro-trauma & airway protection protocol.`);
  }

  const clinicalSummary = `ATLS Class ${hemorrhageClass} hemorrhage | Shock Index ${shockIndex} | ${
    massiveTransfusionProtocol ? 'MTP ACTIVATED' : 'Standard Crossmatch'
  } (${recommendedUnits} units recommended)`;

  return {
    severity,
    shockIndex,
    hemorrhageClass,
    urgencyScore,
    recommendedUnits,
    massiveTransfusionProtocol,
    clinicalSummary,
    actionChecklist,
  };
}
