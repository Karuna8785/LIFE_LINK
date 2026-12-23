export interface QcInspectionInput {
  bagSealIntact: boolean;
  noHemolysisObserved: boolean;
  noClotsOrParticulates: boolean;
  labelMatchesAboRh: boolean;
  swirlingPresentForPlatelets?: boolean;
  isPlateletUnit?: boolean;
}

export interface QcInspectionResult {
  passed: boolean;
  score: number;
  failedChecks: string[];
  disposition: 'RELEASE_TO_INVENTORY' | 'QUARANTINE_FOR_REVIEW';
}

export function evaluateUnitQualityControl(input: QcInspectionInput): QcInspectionResult {
  const failedChecks: string[] = [];

  if (!input.bagSealIntact) failedChecks.push('Container seal or sterile port integrity compromised.');
  if (!input.noHemolysisObserved) failedChecks.push('Visible hemolysis in supernatant plasma.');
  if (!input.noClotsOrParticulates) failedChecks.push('Visible fibrin clots, aggregates, or particulates.');
  if (!input.labelMatchesAboRh) failedChecks.push('ISBT-128 barcode / ABO-Rh label verification mismatch.');
  if (input.isPlateletUnit && input.swirlingPresentForPlatelets === false) {
    failedChecks.push('Absence of platelet swirling phenomenon (possible pH drop or loss of viability).');
  }

  const passed = failedChecks.length === 0;
  const score = Math.max(0, 100 - failedChecks.length * 25);

  return {
    passed,
    score,
    failedChecks,
    disposition: passed ? 'RELEASE_TO_INVENTORY' : 'QUARANTINE_FOR_REVIEW',
  };
}
