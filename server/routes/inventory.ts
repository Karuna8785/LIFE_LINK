import { Router } from 'express';
import { selectFefoBatchesForRequest, summarizeInventoryByGroup } from '../../src/engine';
import { createAuditEvent } from '../../src/engine/auditLogger';
import type { BloodBatch } from '../../src/types';
import { HttpError, requireFields } from '../middleware/validate';
import { store } from '../store';

export const inventoryRouter = Router();

inventoryRouter.get('/', (_req, res) => {
  const db = store.getState();
  res.json({
    batches: db.batches,
    summary: summarizeInventoryByGroup(db.batches, db.emergencies),
  });
});

inventoryRouter.post('/', requireFields(['bloodGroup', 'component', 'units', 'hospitalId']), (req, res) => {
  const db = store.getState();
  const now = Date.now();
  const shelfDays = req.body.component === 'PLATELETS' ? 5 : req.body.component === 'PACKED_RBC' ? 42 : 35;

  const newBatch: BloodBatch = {
    id: `BAT-${1001 + db.batches.length}`,
    lotNumber: `LL-2026-${4100 + db.batches.length}`,
    bloodGroup: req.body.bloodGroup,
    component: req.body.component,
    units: Number(req.body.units),
    volumeMl: Number(req.body.volumeMl ?? 300),
    hospitalId: req.body.hospitalId,
    donorId: req.body.donorId ?? 'DNR-101',
    collectedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + shelfDays * 86400000).toISOString(),
    status: 'AVAILABLE',
    currentTempC: req.body.component === 'PLATELETS' ? 22.0 : 3.8,
    cmvNegative: Boolean(req.body.cmvNegative),
    irradiated: Boolean(req.body.irradiated),
    leukoreduced: true,
    crossmatchVerified: true,
  };

  db.batches.unshift(newBatch);
  db.auditLog.unshift(
    createAuditEvent({
      previousEvents: db.auditLog,
      actorId: 'API-USR',
      actorName: 'Blood Bank Operator',
      actorRole: 'HOSPITAL_ADMIN',
      category: 'INVENTORY_ALLOCATION',
      severity: 'INFO',
      action: 'REGISTER_BATCH',
      targetId: newBatch.lotNumber,
      details: `Added ${newBatch.units}u ${newBatch.bloodGroup} ${newBatch.component} to ${newBatch.hospitalId}.`,
    }),
  );
  store.save();
  res.status(201).json(newBatch);
});

inventoryRouter.post('/allocate', requireFields(['recipientGroup', 'component', 'unitsNeeded']), (req, res, next) => {
  const db = store.getState();
  const allocation = selectFefoBatchesForRequest(db.batches, {
    recipientGroup: req.body.recipientGroup,
    component: req.body.component,
    unitsNeeded: Number(req.body.unitsNeeded),
    requireCmvNegative: Boolean(req.body.requireCmvNegative),
    requireIrradiated: Boolean(req.body.requireIrradiated),
  });

  if (allocation.selectedBatches.length === 0) {
    return next(new HttpError(409, 'No compatible inventory batches available for requested criteria.'));
  }

  for (const selected of allocation.selectedBatches) {
    const target = db.batches.find((b) => b.id === selected.id);
    if (target) target.status = 'RESERVED';
  }

  store.save();
  return res.json(allocation);
});
