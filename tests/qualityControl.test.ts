import { describe, expect, it } from 'vitest';
import { evaluateUnitQualityControl } from '../src/engine/qualityControl';
import { formatComponentLabel, formatDurationMinutes } from '../src/utils/formatters';

describe('Unit Quality Control & Formatters', () => {
  it('passes QC when all checks are clean', () => {
    const res = evaluateUnitQualityControl({
      bagSealIntact: true,
      noHemolysisObserved: true,
      noClotsOrParticulates: true,
      labelMatchesAboRh: true,
    });
    expect(res.passed).toBe(true);
    expect(res.disposition).toBe('RELEASE_TO_INVENTORY');
  });

  it('quarantines platelet unit lacking swirling phenomenon', () => {
    const res = evaluateUnitQualityControl({
      bagSealIntact: true,
      noHemolysisObserved: true,
      noClotsOrParticulates: true,
      labelMatchesAboRh: true,
      isPlateletUnit: true,
      swirlingPresentForPlatelets: false,
    });
    expect(res.passed).toBe(false);
    expect(res.disposition).toBe('QUARANTINE_FOR_REVIEW');
  });

  it('formats durations and blood component labels', () => {
    expect(formatDurationMinutes(75)).toBe('1h 15m');
    expect(formatDurationMinutes(null)).toBe('—');
    expect(formatComponentLabel('PACKED_RBC')).toBe('Packed RBC');
  });
});
