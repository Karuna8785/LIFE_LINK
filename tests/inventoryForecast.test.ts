import { describe, expect, it } from 'vitest';
import { EMERGENCIES_SEED, INVENTORY_SEED } from '../src/data';
import { forecastDaysOfSupply, summarizeInventoryByGroup } from '../src/engine/inventoryForecast';

describe('Inventory Forecast Engine', () => {
  it('summarizes all 8 ABO/Rh blood groups', () => {
    const summary = summarizeInventoryByGroup(INVENTORY_SEED, EMERGENCIES_SEED);
    expect(summary).toHaveLength(8);
  });

  it('flags immediate reorder when days remaining < 2', () => {
    const f = forecastDaysOfSupply(4, 3);
    expect(f.daysRemaining).toBeLessThan(2);
    expect(f.reorderUrgency).toBe('IMMEDIATE');
  });

  it('marks healthy supply when days remaining >= 5', () => {
    const f = forecastDaysOfSupply(30, 3);
    expect(f.daysRemaining).toBe(10);
    expect(f.reorderUrgency).toBe('HEALTHY');
  });
});
