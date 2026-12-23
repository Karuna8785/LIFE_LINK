export type RarePhenotype = 'BOMBAY_OH' | 'RH_NULL' | 'DUFFY_NULL' | 'KIDD_NULL' | 'KELL_NULL';

export interface RareUnitRecord {
  id: string;
  phenotype: RarePhenotype;
  cryoBankCity: string;
  unitsFrozen: number;
  deglycerolizationHours: number;
  contactHotLine: string;
}

export const RARE_BLOOD_BANK: RareUnitRecord[] = [
  {
    id: 'RARE-01',
    phenotype: 'BOMBAY_OH',
    cryoBankCity: 'Mumbai National Cryo Hub',
    unitsFrozen: 6,
    deglycerolizationHours: 3.5,
    contactHotLine: '+91-22-2413-9900',
  },
  {
    id: 'RARE-02',
    phenotype: 'RH_NULL',
    cryoBankCity: 'Bengaluru Rare Donor Registry',
    unitsFrozen: 2,
    deglycerolizationHours: 4.0,
    contactHotLine: '+91-80-2225-7711',
  },
  {
    id: 'RARE-03',
    phenotype: 'DUFFY_NULL',
    cryoBankCity: 'Hyderabad Central Blood Bank',
    unitsFrozen: 9,
    deglycerolizationHours: 2.5,
    contactHotLine: '+91-40-2331-4400',
  },
  {
    id: 'RARE-04',
    phenotype: 'KIDD_NULL',
    cryoBankCity: 'Chennai Regional Cryo Vault',
    unitsFrozen: 4,
    deglycerolizationHours: 3.0,
    contactHotLine: '+91-44-2815-6200',
  },
  {
    id: 'RARE-05',
    phenotype: 'KELL_NULL',
    cryoBankCity: 'Delhi AIIMS Rare Bank',
    unitsFrozen: 5,
    deglycerolizationHours: 3.5,
    contactHotLine: '+91-11-2658-8500',
  },
];

export function locateRarePhenotypeUnits(phenotype: RarePhenotype): RareUnitRecord[] {
  return RARE_BLOOD_BANK.filter((r) => r.phenotype === phenotype && r.unitsFrozen > 0).sort(
    (a, b) => b.unitsFrozen - a.unitsFrozen,
  );
}
