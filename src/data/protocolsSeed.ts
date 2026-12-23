export interface ClinicalSop {
  id: string;
  code: string;
  title: string;
  category: 'TRAUMA' | 'COLD_CHAIN' | 'TRANSPLANT' | 'DONOR_SAFETY';
  targetTimeMin: number;
  ownerRole: string;
  steps: string[];
  escalationTrigger: string;
}

export const CLINICAL_SOPS: ClinicalSop[] = [
  {
    id: 'SOP-01',
    code: 'LL-SOP-MTP-01',
    title: 'Massive Transfusion Protocol (MTP) Activation & 1:1:1 Resuscitation',
    category: 'TRAUMA',
    targetTimeMin: 8,
    ownerRole: 'Trauma Lead / Blood Bank',
    steps: [
      'Confirm ATLS Class III/IV hemorrhage or Shock Index >= 1.2.',
      'Release uncrossmatched low-titer O- PRBC (4u) + AB/A FFP (4u) in Cooler #1.',
      'Collect STAT Type & Screen sample prior to first unit if possible.',
      'Administer TXA 1g IV over 10 min within 3 hours of injury.',
      'Monitor ionized Ca2+ and administer 2g Calcium Gluconate per 4 units.',
    ],
    escalationTrigger: 'Ongoing blood loss >150 mL/min or Pack #3 requested without surgical control.',
  },
  {
    id: 'SOP-02',
    code: 'LL-SOP-CC-02',
    title: 'Cold-Chain Temperature Excursion Quarantine & MKT Review',
    category: 'COLD_CHAIN',
    targetTimeMin: 15,
    ownerRole: 'Cold-Chain QA Officer',
    steps: [
      'Verify physical digital probe vs IoT telemetry reading within 5 minutes.',
      'Inspect vault door seal, compressor power, and backup generator status.',
      'Quarantine affected lots if PRBC >6.0°C for >30 min or FFP >-18°C.',
      'Transfer viable units to calibrated backup refrigerator/freezer.',
      'Log Mean Kinetic Temperature (MKT) calculation in immutable audit trail.',
    ],
    escalationTrigger: 'Excursion exceeds 10.0°C for PRBC or >45 min cumulative out-of-band.',
  },
  {
    id: 'SOP-03',
    code: 'LL-SOP-TX-03',
    title: 'Organ Procurement Cold-Ischemia & Virtual Crossmatch Protocol',
    category: 'TRANSPLANT',
    targetTimeMin: 20,
    ownerRole: 'Transplant Coordinator',
    steps: [
      'Verify donor ABO/Rh and 6-locus HLA-A, B, DR molecular typing.',
      'Run waitlist ranking with PRA sensitization & MELD/LAS urgency weights.',
      'Dispatch virtual crossmatch results to accepting transplant surgeon.',
      'Lock dedicated air medevac or cold-chain courier with organ preservation cooler.',
      'Track cold-ischemia countdown continuously until aortic cross-clamp release.',
    ],
    escalationTrigger: 'Remaining cold-ischemia window drops below 3.0 hours prior to recipient OR.',
  },
  {
    id: 'SOP-04',
    code: 'LL-SOP-DS-04',
    title: 'Donor Vasovagal & Adverse Event Management',
    category: 'DONOR_SAFETY',
    targetTimeMin: 5,
    ownerRole: 'Phlebotomy Charge Nurse',
    steps: [
      'Clamp collection tubing immediately and remove needle safely.',
      'Place donor in Trendelenburg position (legs elevated 30 degrees).',
      'Apply cold compress to forehead/neck and loosen tight clothing.',
      'Monitor BP, HR, and consciousness every 2 minutes until stable.',
      'Provide oral fluids/electrolytes and observe for minimum 30 minutes.',
    ],
    escalationTrigger: 'Syncope lasting >60 seconds, seizure activity, or persistent SBP <85 mmHg.',
  },
];
