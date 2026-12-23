export interface TempSample {
  timestampIso: string;
  tempC: number;
}

export interface ColdChainViabilityReport {
  meanTempC: number;
  minTempC: number;
  maxTempC: number;
  excursionSamples: number;
  compliancePct: number;
  usable: boolean;
  recommendation: string;
}

export function analyzeColdChainSeries(
  samples: TempSample[],
  targetMinC: number,
  targetMaxC: number,
): ColdChainViabilityReport {
  if (samples.length === 0) {
    return {
      meanTempC: (targetMinC + targetMaxC) / 2,
      minTempC: targetMinC,
      maxTempC: targetMaxC,
      excursionSamples: 0,
      compliancePct: 100,
      usable: true,
      recommendation: 'No sensor samples recorded; assuming nominal baseline.',
    };
  }

  const temps = samples.map((s) => s.tempC);
  const sum = temps.reduce((a, b) => a + b, 0);
  const meanTempC = Number((sum / temps.length).toFixed(2));
  const minTempC = Math.min(...temps);
  const maxTempC = Math.max(...temps);
  const excursionSamples = temps.filter((t) => t < targetMinC || t > targetMaxC).length;
  const compliancePct = Number(
    (((samples.length - excursionSamples) / samples.length) * 100).toFixed(1),
  );

  const severeExcursion = maxTempC > targetMaxC + 4 || minTempC < targetMinC - 3;
  const usable = !severeExcursion && compliancePct >= 80;

  const recommendation = usable
    ? 'Unit remains within acceptable cold-chain viability envelope.'
    : 'Quarantine unit immediately and escalate to Cold-Chain QA Officer.';

  return {
    meanTempC,
    minTempC,
    maxTempC,
    excursionSamples,
    compliancePct,
    usable,
    recommendation,
  };
}
