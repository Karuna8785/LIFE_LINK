import { Router } from 'express';
import { SUPPLY_DEMAND_HISTORY } from '../../src/data';
import { verifyAuditChain } from '../../src/engine';
import { store } from '../store';

export const analyticsRouter = Router();

analyticsRouter.get('/overview', (_req, res) => {
  const db = store.getState();
  const totalAvailableUnits = db.batches
    .filter((b) => b.status === 'AVAILABLE' || b.status === 'EXPIRING_SOON')
    .reduce((sum, b) => sum + b.units, 0);

  const activeEmergencies = db.emergencies.filter(
    (e) => e.status !== 'RESOLVED' && e.status !== 'CANCELLED' && e.status !== 'DELIVERED',
  );

  const allSensors = db.hospitals.flatMap((h) => h.sensors);
  const nominalSensors = allSensors.filter((s) => s.status === 'NOMINAL').length;

  res.json({
    metrics: {
      totalAvailableUnits,
      criticalShortageCount: db.hospitals.reduce((s, h) => s + h.criticalShortages.length, 0),
      activeEmergencies: activeEmergencies.length,
      p1CriticalCount: activeEmergencies.filter((e) => e.severity === 'P1_CRITICAL').length,
      avgDispatchEtaMin: 12.4,
      coldChainCompliancePct: Number(((nominalSensors / Math.max(1, allSensors.length)) * 100).toFixed(1)),
      eligibleDonorsCount: db.donors.filter((d) => d.status === 'ELIGIBLE').length,
      activeOrganOffers: db.organOffers.filter((o) => o.status !== 'TRANSPLANTED' && o.status !== 'DECLINED').length,
      fulfillmentRatePct: 96.4,
      wastageRatePct: 1.3,
    },
    history: SUPPLY_DEMAND_HISTORY,
    hospitals: db.hospitals,
  });
});

analyticsRouter.get('/audit', (_req, res) => {
  const db = store.getState();
  const integrity = verifyAuditChain(db.auditLog);
  res.json({
    events: db.auditLog,
    integrity,
  });
});
