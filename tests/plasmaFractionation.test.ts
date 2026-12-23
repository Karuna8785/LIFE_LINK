import { describe, expect, it } from 'vitest';
import { estimatePlasmaFractionationYield } from '../src/engine/plasmaFractionation';

describe('Plasma Fractionation Yield Estimator', () => {
  it('computes albumin, IVIG, and clotting factor yields proportionally', () => {
    const res = estimatePlasmaFractionationYield(100);
    expect(res.recoveredPlasmaLiters).toBe(22);
    expect(res.albuminGrams).toBe(572);
    expect(res.ivigGrams).toBe(99);
    expect(res.factorViiiIu).toBe(3960);
    expect(res.estimatedPatientsHelped).toBe(140);
  });
});
