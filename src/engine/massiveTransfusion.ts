import type { BloodGroup } from '../types';

export interface MtpPack {
  packNumber: number;
  prbcUnits: number;
  ffpUnits: number;
  plateletApheresisUnits: number;
  cryoPools: number;
  txaRecommended: boolean;
  calciumGluconateGrams: number;
}

export function buildMtpCoolerPack(packNumber: number, patientBloodGroup: BloodGroup): {
  pack: MtpPack;
  releaseGroup: BloodGroup;
  checkpoints: string[];
} {
  const pack: MtpPack = {
    packNumber,
    prbcUnits: 4,
    ffpUnits: 4,
    plateletApheresisUnits: 1,
    cryoPools: packNumber >= 2 ? 2 : 0,
    txaRecommended: packNumber === 1,
    calciumGluconateGrams: 2,
  };

  const releaseGroup: BloodGroup = packNumber === 1 ? 'O-' : patientBloodGroup;

  const checkpoints = [
    `Maintain 1:1:1 ratio (${pack.prbcUnits}u PRBC : ${pack.ffpUnits}u FFP : ${pack.plateletApheresisUnits} apheresis PLT).`,
    `Administer ${pack.calciumGluconateGrams}g IV Calcium Gluconate after every 4 units to prevent citrate hypocalcemia.`,
    pack.txaRecommended
      ? 'Administer Tranexamic Acid (TXA) 1g IV over 10 min if <3h from injury onset.'
      : 'Check fibrinogen, ionized Ca2+, INR, and lactate prior to releasing next pack.',
  ];

  return { pack, releaseGroup, checkpoints };
}
