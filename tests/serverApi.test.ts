import { describe, expect, it } from 'vitest';
import { createInitialDatabase } from '../server/store';

describe('Server Database Store', () => {
  it('initializes all collections cleanly from clinical seeds', () => {
    const db = createInitialDatabase();
    expect(db.hospitals.length).toBeGreaterThanOrEqual(8);
    expect(db.batches.length).toBeGreaterThanOrEqual(48);
    expect(db.donors.length).toBeGreaterThanOrEqual(24);
    expect(db.emergencies.length).toBeGreaterThanOrEqual(4);
    expect(db.organOffers.length).toBeGreaterThanOrEqual(3);
    expect(db.auditLog.length).toBeGreaterThanOrEqual(4);
  });
});
