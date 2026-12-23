export type TransfusionReactionType =
  | 'ACUTE_HEMOLYTIC'
  | 'TRALI'
  | 'TACO'
  | 'FNHTR'
  | 'ALLERGIC_ANAPHYLACTIC';

export interface ReactionAssessmentInput {
  feverDeltaC: number;
  hypotension: boolean;
  dyspneaOrHypoxia: boolean;
  urticariaOrWheeze: boolean;
  flankPainOrHemoglobinuria: boolean;
  jvdOrPulmonaryEdema: boolean;
  onsetMinutesFromStart: number;
}

export interface ReactionAssessmentResult {
  suspectedReaction: TransfusionReactionType;
  severity: 'LIFE_THREATENING' | 'MODERATE' | 'MILD';
  stopTransfusionImmediately: boolean;
  immediateActions: string[];
  workupOrders: string[];
}

export function classifyTransfusionReaction(
  input: ReactionAssessmentInput,
): ReactionAssessmentResult {
  if (input.flankPainOrHemoglobinuria || (input.hypotension && input.feverDeltaC >= 1.0 && input.onsetMinutesFromStart <= 60)) {
    return {
      suspectedReaction: 'ACUTE_HEMOLYTIC',
      severity: 'LIFE_THREATENING',
      stopTransfusionImmediately: true,
      immediateActions: [
        'STOP transfusion immediately; keep IV line open with 0.9% Normal Saline.',
        'Verify patient wristband & blood unit tag for clerical mismatch.',
        'Maintain renal perfusion (target urine output >1 mL/kg/hr); ICU transfer.',
      ],
      workupOrders: ['Direct Antiglobulin Test (DAT)', 'Repeat ABO/Rh crossmatch', 'Plasma free Hb, LDH, haptoglobin, DIC panel'],
    };
  }

  if (input.dyspneaOrHypoxia && input.jvdOrPulmonaryEdema) {
    return {
      suspectedReaction: 'TACO',
      severity: 'LIFE_THREATENING',
      stopTransfusionImmediately: true,
      immediateActions: [
        'STOP or pause transfusion; sit patient upright and administer supplemental O2.',
        'Administer IV loop diuretic (e.g., Furosemide) per fluid overload protocol.',
      ],
      workupOrders: ['Chest X-ray', 'BNP / NT-proBNP', 'Strict I&O fluid balance review'],
    };
  }

  if (input.dyspneaOrHypoxia && !input.jvdOrPulmonaryEdema) {
    return {
      suspectedReaction: 'TRALI',
      severity: 'LIFE_THREATENING',
      stopTransfusionImmediately: true,
      immediateActions: [
        'STOP transfusion immediately; provide high-flow O2 or non-invasive/mechanical ventilation.',
        'Avoid diuretics (TRALI is non-cardiogenic permeability edema); support BP with fluids/pressors.',
      ],
      workupOrders: ['Portable Chest X-ray (bilateral infiltrates)', 'ABG', 'Notify blood bank for donor HLA/HNA antibody quarantine'],
    };
  }

  if (input.urticariaOrWheeze) {
    const severe = input.hypotension || input.dyspneaOrHypoxia;
    return {
      suspectedReaction: 'ALLERGIC_ANAPHYLACTIC',
      severity: severe ? 'LIFE_THREATENING' : 'MILD',
      stopTransfusionImmediately: true,
      immediateActions: severe
        ? [
            'STOP transfusion immediately; administer IM Epinephrine 0.3–0.5 mg.',
            'Administer H1/H2 antihistamines, corticosteroids, and bronchodilators.',
          ]
        : [
            'Pause transfusion; administer diphenhydramine 25–50 mg IV/PO.',
            'If urticaria resolves without systemic symptoms, may resume slowly per physician order.',
          ],
      workupOrders: ['Serum tryptase (if anaphylactic)', 'IgA deficiency screen for recurrent reactions'],
    };
  }

  return {
    suspectedReaction: 'FNHTR',
    severity: 'MILD',
    stopTransfusionImmediately: true,
    immediateActions: [
      'Pause transfusion to rule out early hemolytic reaction or bacterial contamination.',
      'Administer antipyretic (acetaminophen); use leukoreduced products for future transfusions.',
    ],
    workupOrders: ['Blood cultures of recipient & unit bag if temp >39°C or rigors'],
  };
}
