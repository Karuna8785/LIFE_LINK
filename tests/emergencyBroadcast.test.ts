import { describe, expect, it } from 'vitest';
import { EMERGENCIES_SEED, HOSPITALS_SEED } from '../src/data';
import { generateRegionalBroadcasts } from '../src/engine/emergencyBroadcast';

describe('Emergency Broadcast Generator', () => {
  it('generates RED_ALERT bulletins for open P1 emergencies', () => {
    const bulletins = generateRegionalBroadcasts(EMERGENCIES_SEED, HOSPITALS_SEED);
    expect(bulletins.some((b) => b.severity === 'RED_ALERT')).toBe(true);
    expect(bulletins.some((b) => b.severity === 'AMBER_ADVISORY')).toBe(true);
  });
});
