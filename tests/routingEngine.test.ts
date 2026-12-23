import { describe, expect, it } from 'vitest';
import { HOSPITALS_SEED, INVENTORY_SEED } from '../src/data';
import { estimateEtaMinutes, haversineDistanceKm, rankSourceFacilitiesForEmergency } from '../src/engine/routingEngine';

describe('Geospatial Routing Engine', () => {
  it('computes zero distance for identical coordinates', () => {
    expect(haversineDistanceKm(17.4326, 78.4071, 17.4326, 78.4071)).toBe(0);
  });

  it('estimates faster ETA for AIR_MEDEVAC than ground courier over long distance', () => {
    const ground = estimateEtaMinutes(120, 'COLD_CHAIN_COURIER', 1.1);
    const air = estimateEtaMinutes(120, 'AIR_MEDEVAC', 1.0);
    expect(air).toBeLessThan(ground);
  });

  it('ranks external source hospitals excluding target hospital', () => {
    const target = HOSPITALS_SEED[0];
    const routes = rankSourceFacilitiesForEmergency(
      target,
      HOSPITALS_SEED,
      INVENTORY_SEED,
      'O-',
      'PACKED_RBC',
      4,
    );
    expect(routes.every((r) => r.sourceHospitalId !== target.id)).toBe(true);
    for (let i = 1; i < routes.length; i++) {
      expect(routes[i - 1].compositeScore).toBeGreaterThanOrEqual(routes[i].compositeScore);
    }
  });
});
