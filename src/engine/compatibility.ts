import type {
  BloodBatch,
  BloodComponent,
  BloodComponentSpec,
  BloodGroup,
  CompatibilityResult,
  CrossmatchRequest,
} from '../types';

export const ALL_BLOOD_GROUPS: BloodGroup[] = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

export const COMPONENT_SPECS: Record<BloodComponent, BloodComponentSpec> = {
  WHOLE_BLOOD: {
    component: 'WHOLE_BLOOD',
    label: 'Whole Blood',
    shortCode: 'WB',
    shelfLifeDays: 35,
    storageBand: '2_TO_6_C',
    targetTempMinC: 2,
    targetTempMaxC: 6,
    standardVolumeMl: 450,
    clinicalIndication: 'Massive acute hemorrhage & trauma resuscitation',
  },
  PACKED_RBC: {
    component: 'PACKED_RBC',
    label: 'Packed Red Blood Cells',
    shortCode: 'PRBC',
    shelfLifeDays: 42,
    storageBand: '2_TO_6_C',
    targetTempMinC: 2,
    targetTempMaxC: 6,
    standardVolumeMl: 300,
    clinicalIndication: 'Symptomatic anemia, acute blood loss, surgical support',
  },
  PLATELETS: {
    component: 'PLATELETS',
    label: 'Apheresis Platelets',
    shortCode: 'PLT',
    shelfLifeDays: 5,
    storageBand: '20_TO_24_C',
    targetTempMinC: 20,
    targetTempMaxC: 24,
    standardVolumeMl: 250,
    clinicalIndication: 'Severe thrombocytopenia, active bleeding with platelet dysfunction',
  },
  FRESH_FROZEN_PLASMA: {
    component: 'FRESH_FROZEN_PLASMA',
    label: 'Fresh Frozen Plasma',
    shortCode: 'FFP',
    shelfLifeDays: 365,
    storageBand: 'MINUS_18_C',
    targetTempMinC: -30,
    targetTempMaxC: -18,
    standardVolumeMl: 220,
    clinicalIndication: 'Coagulopathy, DIC, warfarin reversal, massive transfusion',
  },
  CRYOPRECIPITATE: {
    component: 'CRYOPRECIPITATE',
    label: 'Cryoprecipitate AHF',
    shortCode: 'CRYO',
    shelfLifeDays: 365,
    storageBand: 'MINUS_18_C',
    targetTempMinC: -30,
    targetTempMaxC: -18,
    standardVolumeMl: 15,
    clinicalIndication: 'Hypofibrinogenemia, von Willebrand disease, Factor XIII deficiency',
  },
};

/**
 * RBC & Whole Blood recipient <- allowed donor blood groups.
 * O- is universal RBC donor; AB+ is universal RBC recipient.
 */
const RBC_COMPATIBLE_DONORS: Record<BloodGroup, BloodGroup[]> = {
  'O-': ['O-'],
  'O+': ['O-', 'O+'],
  'A-': ['O-', 'A-'],
  'A+': ['O-', 'O+', 'A-', 'A+'],
  'B-': ['O-', 'B-'],
  'B+': ['O-', 'O+', 'B-', 'B+'],
  'AB-': ['O-', 'A-', 'B-', 'AB-'],
  'AB+': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
};

/**
 * Plasma compatibility is inverted relative to RBC:
 * AB plasma lacks anti-A and anti-B antibodies -> universal plasma donor.
 * O plasma contains both anti-A and anti-B -> restricted to O recipients.
 */
const PLASMA_COMPATIBLE_DONORS: Record<BloodGroup, BloodGroup[]> = {
  'O-': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
  'O+': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
  'A-': ['A-', 'A+', 'AB-', 'AB+'],
  'A+': ['A-', 'A+', 'AB-', 'AB+'],
  'B-': ['B-', 'B+', 'AB-', 'AB+'],
  'B+': ['B-', 'B+', 'AB-', 'AB+'],
  'AB-': ['AB-', 'AB+'],
  'AB+': ['AB-', 'AB+'],
};

export function parseAboRh(group: BloodGroup): { abo: 'O' | 'A' | 'B' | 'AB'; rhPositive: boolean } {
  const rhPositive = group.endsWith('+');
  const abo = group.slice(0, -1) as 'O' | 'A' | 'B' | 'AB';
  return { abo, rhPositive };
}

export function evaluateCompatibility(
  donorGroup: BloodGroup,
  recipientGroup: BloodGroup,
  component: BloodComponent = 'PACKED_RBC',
): CompatibilityResult {
  const clinicalNotes: string[] = [];
  const warnings: string[] = [];

  if (component === 'CRYOPRECIPITATE') {
    const exact = donorGroup === recipientGroup;
    clinicalNotes.push('Cryoprecipitate contains minimal plasma volume; ABO compatibility is preferred but not strictly required in emergencies.');
    if (!exact) {
      warnings.push(`Non-identical ABO cryoprecipitate (${donorGroup} -> ${recipientGroup}): monitor for minor hemolysis in pediatric/high-volume dosing.`);
    }
    return {
      compatible: true,
      matchGrade: exact ? 'EXACT' : 'COMPATIBLE_SUBSTITUTE',
      component,
      donorGroup,
      recipientGroup,
      clinicalNotes,
      warnings,
      priorityScore: exact ? 100 : 75,
    };
  }

  if (component === 'FRESH_FROZEN_PLASMA') {
    const allowed = PLASMA_COMPATIBLE_DONORS[recipientGroup];
    const compatible = allowed.includes(donorGroup);
    const exact = donorGroup === recipientGroup;
    const isUniversal = donorGroup === 'AB-' || donorGroup === 'AB+';

    if (!compatible) {
      warnings.push(`Plasma incompatibility: ${donorGroup} plasma carries antibodies against ${recipientGroup} red cells.`);
      return {
        compatible: false,
        matchGrade: 'INCOMPATIBLE',
        component,
        donorGroup,
        recipientGroup,
        clinicalNotes,
        warnings,
        priorityScore: 0,
      };
    }

    const matchGrade = exact ? 'EXACT' : isUniversal ? 'UNIVERSAL' : 'COMPATIBLE_SUBSTITUTE';
    clinicalNotes.push(
      exact
        ? 'ABO-identical plasma match.'
        : isUniversal
          ? 'Group AB plasma lacks anti-A/anti-B antibodies (universal plasma donor).'
          : 'ABO-compatible plasma substitution.',
    );

    return {
      compatible: true,
      matchGrade,
      component,
      donorGroup,
      recipientGroup,
      clinicalNotes,
      warnings,
      priorityScore: exact ? 100 : isUniversal ? 90 : 80,
    };
  }

  if (component === 'PLATELETS') {
    const rbcCompatible = RBC_COMPATIBLE_DONORS[recipientGroup].includes(donorGroup);
    const plasmaCompatible = PLASMA_COMPATIBLE_DONORS[recipientGroup].includes(donorGroup);
    const exact = donorGroup === recipientGroup;

    if (exact) {
      clinicalNotes.push('ABO/Rh-identical plateletpheresis unit (optimal post-transfusion increment).');
      return {
        compatible: true,
        matchGrade: 'EXACT',
        component,
        donorGroup,
        recipientGroup,
        clinicalNotes,
        warnings,
        priorityScore: 100,
      };
    }

    if (rbcCompatible || plasmaCompatible) {
      const donorRh = parseAboRh(donorGroup).rhPositive;
      const recipRh = parseAboRh(recipientGroup).rhPositive;
      if (donorRh && !recipRh) {
        warnings.push('RhD+ platelets given to RhD- recipient: consider RhIG prophylaxis in females of childbearing potential.');
      }
      if (!plasmaCompatible) {
        warnings.push('Minor ABO plasma incompatibility: monitor anti-A/anti-B titer for high-volume transfusions.');
      }
      clinicalNotes.push('ABO-mismatched platelets remain clinically acceptable when identical units are unavailable.');
      return {
        compatible: true,
        matchGrade: 'COMPATIBLE_SUBSTITUTE',
        component,
        donorGroup,
        recipientGroup,
        clinicalNotes,
        warnings,
        priorityScore: rbcCompatible && plasmaCompatible ? 88 : 70,
      };
    }

    warnings.push('Out-of-group platelets: use only under acute shortage with low-titer plasma verification.');
    return {
      compatible: false,
      matchGrade: 'INCOMPATIBLE',
      component,
      donorGroup,
      recipientGroup,
      clinicalNotes,
      warnings,
      priorityScore: 0,
    };
  }

  // WHOLE_BLOOD or PACKED_RBC
  const allowed = RBC_COMPATIBLE_DONORS[recipientGroup];
  const compatible = allowed.includes(donorGroup);
  const exact = donorGroup === recipientGroup;

  if (!compatible) {
    warnings.push(`CRITICAL: ${donorGroup} ${COMPONENT_SPECS[component].shortCode} is incompatible with ${recipientGroup} recipient (risk of acute hemolytic transfusion reaction).`);
    return {
      compatible: false,
      matchGrade: 'INCOMPATIBLE',
      component,
      donorGroup,
      recipientGroup,
      clinicalNotes,
      warnings,
      priorityScore: 0,
    };
  }

  if (component === 'WHOLE_BLOOD' && !exact) {
    if (donorGroup === 'O-') {
      warnings.push('Low-titer Group O- Whole Blood emergency use: verify anti-A/anti-B titer < 1:256.');
    } else {
      warnings.push('Non-identical Whole Blood carries donor plasma antibodies; Packed RBCs preferred for non-identical transfusions.');
    }
  }

  const isUniversal = donorGroup === 'O-';
  const matchGrade = exact ? 'EXACT' : isUniversal ? 'UNIVERSAL' : 'COMPATIBLE_SUBSTITUTE';
  clinicalNotes.push(
    exact
      ? `Exact ABO/Rh match for ${COMPONENT_SPECS[component].label}.`
      : isUniversal
        ? 'Universal O- red cell compatibility.'
        : `Compatible ${donorGroup} -> ${recipientGroup} substitution.`,
  );

  const priorityScore = exact ? 100 : isUniversal ? 85 : 92;

  return {
    compatible: true,
    matchGrade,
    component,
    donorGroup,
    recipientGroup,
    clinicalNotes,
    warnings,
    priorityScore,
  };
}

export function getCompatibleDonorGroups(
  recipientGroup: BloodGroup,
  component: BloodComponent = 'PACKED_RBC',
): BloodGroup[] {
  return ALL_BLOOD_GROUPS.filter((donor) => evaluateCompatibility(donor, recipientGroup, component).compatible).sort(
    (a, b) =>
      evaluateCompatibility(b, recipientGroup, component).priorityScore -
      evaluateCompatibility(a, recipientGroup, component).priorityScore,
  );
}

export function selectFefoBatchesForRequest(
  batches: BloodBatch[],
  request: CrossmatchRequest,
): { selectedBatches: BloodBatch[]; totalUnitsAllocated: number; shortfallUnits: number } {
  const candidates = batches
    .filter((b) => {
      if (b.status !== 'AVAILABLE' && b.status !== 'EXPIRING_SOON') return false;
      if (b.component !== request.component) return false;
      if (request.requireCmvNegative && !b.cmvNegative) return false;
      if (request.requireIrradiated && !b.irradiated) return false;
      const comp = evaluateCompatibility(b.bloodGroup, request.recipientGroup, request.component);
      return comp.compatible;
    })
    .sort((a, b) => {
      // Exact match first, then earliest expiry (FEFO), then compatibility priority
      const compA = evaluateCompatibility(a.bloodGroup, request.recipientGroup, request.component);
      const compB = evaluateCompatibility(b.bloodGroup, request.recipientGroup, request.component);
      if (compA.matchGrade === 'EXACT' && compB.matchGrade !== 'EXACT') return -1;
      if (compB.matchGrade === 'EXACT' && compA.matchGrade !== 'EXACT') return 1;
      const expDiff = new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime();
      if (expDiff !== 0) return expDiff;
      return compB.priorityScore - compA.priorityScore;
    });

  const selectedBatches: BloodBatch[] = [];
  let allocated = 0;

  for (const batch of candidates) {
    if (allocated >= request.unitsNeeded) break;
    selectedBatches.push(batch);
    allocated += batch.units;
  }

  return {
    selectedBatches,
    totalUnitsAllocated: Math.min(allocated, request.unitsNeeded),
    shortfallUnits: Math.max(0, request.unitsNeeded - allocated),
  };
}
