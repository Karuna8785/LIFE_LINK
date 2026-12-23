import type { BloodComponent } from '../types';

export interface PediatricDosingInput {
  weightKg: number;
  component: BloodComponent;
  targetHbRiseGdl?: number;
  activeBleeding?: boolean;
}

export interface PediatricDosingResult {
  recommendedVolumeMl: number;
  minVolumeMl: number;
  maxVolumeMl: number;
  infusionRateMlPerHr: number;
  maxInfusionHours: number;
  clinicalGuidance: string[];
}

export function calculatePediatricTransfusionDose(
  input: PediatricDosingInput,
): PediatricDosingResult {
  const safeWeight = Math.max(1, Math.min(100, input.weightKg));
  const guidance: string[] = [];

  if (input.component === 'PACKED_RBC') {
    const targetRise = input.targetHbRiseGdl ?? 3;
    const formulaVol = Math.round(safeWeight * targetRise * 4);
    const minVol = Math.round(safeWeight * 10);
    const maxVol = Math.round(safeWeight * 20);
    const recommendedVolumeMl = Math.max(minVol, Math.min(maxVol, formulaVol));
    const maxInfusionHours = 4;
    const infusionRateMlPerHr = Math.round(recommendedVolumeMl / (input.activeBleeding ? 1.5 : 3));

    guidance.push('Standard PRBC dose: 10–15 mL/kg (4 mL/kg raises Hb by ~1 g/dL).');
    guidance.push('Infuse slowly (2–5 mL/kg/hr) unless acute hemorrhagic shock is present.');
    if (safeWeight < 15) {
      guidance.push('Use pediatric aliquot / pedi-pack to minimize donor exposure and volume overload.');
    }

    return {
      recommendedVolumeMl,
      minVolumeMl: minVol,
      maxVolumeMl: maxVol,
      infusionRateMlPerHr,
      maxInfusionHours,
      clinicalGuidance: guidance,
    };
  }

  if (input.component === 'PLATELETS') {
    const minVol = Math.round(safeWeight * 10);
    const maxVol = Math.round(safeWeight * 15);
    const recommendedVolumeMl = Math.min(300, Math.round(safeWeight * 12));
    guidance.push('Standard pediatric platelet dose: 10–15 mL/kg (expected increment +50,000/uL).');
    guidance.push('Infuse over 30–60 minutes through a 170–260 micron blood filter.');
    return {
      recommendedVolumeMl,
      minVolumeMl: minVol,
      maxVolumeMl: maxVol,
      infusionRateMlPerHr: Math.round(recommendedVolumeMl * 1.5),
      maxInfusionHours: 1,
      clinicalGuidance: guidance,
    };
  }

  if (input.component === 'FRESH_FROZEN_PLASMA') {
    const minVol = Math.round(safeWeight * 10);
    const maxVol = Math.round(safeWeight * 20);
    const recommendedVolumeMl = Math.round(safeWeight * 15);
    guidance.push('Standard FFP dose: 10–20 mL/kg for coagulopathy or massive transfusion.');
    return {
      recommendedVolumeMl,
      minVolumeMl: minVol,
      maxVolumeMl: maxVol,
      infusionRateMlPerHr: Math.round(recommendedVolumeMl / 1.5),
      maxInfusionHours: 2,
      clinicalGuidance: guidance,
    };
  }

  if (input.component === 'CRYOPRECIPITATE') {
    const recommendedVolumeMl = Math.max(15, Math.round((safeWeight / 10) * 15));
    guidance.push('Cryoprecipitate dose: 1–2 units per 10 kg body weight (raises fibrinogen ~50–100 mg/dL).');
    return {
      recommendedVolumeMl,
      minVolumeMl: Math.round(recommendedVolumeMl * 0.8),
      maxInfusionHours: 1,
      maxVolumeMl: Math.round(recommendedVolumeMl * 1.5),
      infusionRateMlPerHr: recommendedVolumeMl * 2,
      clinicalGuidance: guidance,
    };
  }

  // WHOLE_BLOOD
  const recommendedVolumeMl = Math.round(safeWeight * 20);
  guidance.push('Low-titer Group O Whole Blood resuscitation: 20 mL/kg bolus in hemorrhagic shock.');
  return {
    recommendedVolumeMl,
    minVolumeMl: Math.round(safeWeight * 10),
    maxVolumeMl: Math.round(safeWeight * 30),
    infusionRateMlPerHr: recommendedVolumeMl,
    maxInfusionHours: 2,
    clinicalGuidance: guidance,
  };
}
