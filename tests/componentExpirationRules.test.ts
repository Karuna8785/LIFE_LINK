import { describe, expect, it } from 'vitest';
import { EXPIRATION_POLICIES, getEffectivePostThawExpiryHours } from '../src/engine/componentExpirationRules';

describe('Component Expiration Policies', () => {
  it('enforces 24h post-thaw expiry for FFP and 6h for Cryoprecipitate', () => {
    expect(getEffectivePostThawExpiryHours('FRESH_FROZEN_PLASMA')).toBe(24);
    expect(getEffectivePostThawExpiryHours('CRYOPRECIPITATE')).toBe(6);
    expect(EXPIRATION_POLICIES.PLATELETS.agitationRequired).toBe(true);
  });
});
