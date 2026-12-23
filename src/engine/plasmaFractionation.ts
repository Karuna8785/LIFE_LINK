export interface FractionationYield {
  recoveredPlasmaLiters: number;
  albuminGrams: number;
  ivigGrams: number;
  factorViiiIu: number;
  factorIxIu: number;
  estimatedPatientsHelped: number;
}

export function estimatePlasmaFractionationYield(ffpUnitsPooled: number): FractionationYield {
  const safeUnits = Math.max(0, ffpUnitsPooled);
  const recoveredPlasmaLiters = Number((safeUnits * 0.22).toFixed(2));
  const albuminGrams = Math.round(recoveredPlasmaLiters * 26);
  const ivigGrams = Math.round(recoveredPlasmaLiters * 4.5);
  const factorViiiIu = Math.round(recoveredPlasmaLiters * 180);
  const factorIxIu = Math.round(recoveredPlasmaLiters * 220);
  const estimatedPatientsHelped = Math.max(0, Math.round(safeUnits * 1.4));

  return {
    recoveredPlasmaLiters,
    albuminGrams,
    ivigGrams,
    factorViiiIu,
    factorIxIu,
    estimatedPatientsHelped,
  };
}
