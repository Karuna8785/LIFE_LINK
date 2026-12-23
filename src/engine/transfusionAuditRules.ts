import type { BloodComponent } from '../types';

export interface PbmOrderInput {
  component: BloodComponent;
  hemoglobinGdl?: number;
  plateletCountK?: number;
  inr?: number;
  fibrinogenMgDl?: number;
  activeBleeding: boolean;
  acuteCoronarySyndrome: boolean;
}

export interface PbmEvaluation {
  appropriate: boolean;
  guidelineReference: string;
  rationale: string;
  recommendedSingleUnitFirst: boolean;
}

export function evaluatePbmAppropriateness(input: PbmOrderInput): PbmEvaluation {
  if (input.activeBleeding) {
    return {
      appropriate: true,
      guidelineReference: 'AABB / PBM Acute Hemorrhage Exception',
      rationale: 'Active hemorrhage overrides static laboratory thresholds; resuscitate to clinical perfusion.',
      recommendedSingleUnitFirst: false,
    };
  }

  if (input.component === 'PACKED_RBC') {
    const hb = input.hemoglobinGdl ?? 8.0;
    const threshold = input.acuteCoronarySyndrome ? 8.0 : 7.0;
    const appropriate = hb < threshold;
    return {
      appropriate,
      guidelineReference: 'AABB Restrictive RBC Transfusion Guideline',
      rationale: appropriate
        ? `Hemoglobin ${hb} g/dL is below restrictive threshold (${threshold} g/dL).`
        : `Hemoglobin ${hb} g/dL meets or exceeds ${threshold} g/dL threshold; consider iron/EPO or clinical re-evaluation.`,
      recommendedSingleUnitFirst: appropriate,
    };
  }

  if (input.component === 'PLATELETS') {
    const plt = input.plateletCountK ?? 15;
    const appropriate = plt <= 10;
    return {
      appropriate,
      guidelineReference: 'ASCO / AABB Prophylactic Platelet Threshold',
      rationale: appropriate
        ? `Platelet count ${plt}k/uL <= 10k/uL prophylactic threshold.`
        : `Platelet count ${plt}k/uL > 10k/uL without active bleeding or invasive procedure.`,
      recommendedSingleUnitFirst: true,
    };
  }

  if (input.component === 'FRESH_FROZEN_PLASMA') {
    const inr = input.inr ?? 1.2;
    const appropriate = inr >= 1.6;
    return {
      appropriate,
      guidelineReference: 'PBM Coagulopathy Threshold',
      rationale: appropriate
        ? `INR ${inr} >= 1.6 indicates clinically significant factor deficiency.`
        : `INR ${inr} < 1.6: FFP is rarely effective for mild INR elevations without bleeding.`,
      recommendedSingleUnitFirst: false,
    };
  }

  if (input.component === 'CRYOPRECIPITATE') {
    const fib = input.fibrinogenMgDl ?? 180;
    const appropriate = fib < 100;
    return {
      appropriate,
      guidelineReference: 'Hypofibrinogenemia Replacement Guideline',
      rationale: appropriate
        ? `Fibrinogen ${fib} mg/dL < 100 mg/dL warrants cryoprecipitate replacement.`
        : `Fibrinogen ${fib} mg/dL >= 100 mg/dL without active bleeding.`,
      recommendedSingleUnitFirst: false,
    };
  }

  return {
    appropriate: false,
    guidelineReference: 'Whole Blood Stewardship',
    rationale: 'Whole blood is reserved for active hemorrhagic shock or massive transfusion.',
    recommendedSingleUnitFirst: false,
  };
}
