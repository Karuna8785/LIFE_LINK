import { Router } from 'express';
import { evaluateEmergencyTriage, rankSourceFacilitiesForEmergency } from '../../src/engine';
import { createAuditEvent } from '../../src/engine/auditLogger';
import type { EmergencyRequest } from '../../src/types';
import { HttpError, requireFields } from '../middleware/validate';
import { store } from '../store';

export const emergenciesRouter = Router();

emergenciesRouter.get('/', (_req, res) => {
  const db = store.getState();
  res.json({
    emergencies: db.emergencies,
    ambulances: db.ambulances,
  });
});

emergenciesRouter.post('/', requireFields(['hospitalId', 'bloodGroup', 'component', 'unitsRequested']), (req, res, next) => {
  const db = store.getState();
  const hospital = db.hospitals.find((h) => h.id === req.body.hospitalId);
  if (!hospital) return next(new HttpError(404, `Hospital ${req.body.hospitalId} not found`));

  const vitals = req.body.vitals ?? {
    heartRateBpm: 118,
    systolicBp: 88,
    respiratoryRate: 24,
    spo2Pct: 92,
    estimatedBloodLossMl: 1400,
    glasgowComaScale: 14,
  };

  const triage = evaluateEmergencyTriage(vitals);
  const routes = rankSourceFacilitiesForEmergency(
    hospital,
    db.hospitals,
    db.batches,
    req.body.bloodGroup,
    req.body.component,
    Number(req.body.unitsRequested),
  );

  const bestRoute = routes[0] ?? null;
  const now = new Date().toISOString();
  const newEmergency: EmergencyRequest = {
    id: `EMG-${String(db.emergencies.length + 1).padStart(2, '0')}`,
    ticketCode: `SOS-${9401 + db.emergencies.length}`,
    hospitalId: hospital.id,
    hospitalName: hospital.name,
    patientRef: req.body.patientRef ?? `PT-STAT-${Math.floor(100 + Math.random() * 899)}`,
    bloodGroup: req.body.bloodGroup,
    component: req.body.component,
    unitsRequested: Number(req.body.unitsRequested),
    unitsFulfilled: 0,
    severity: triage.severity,
    status: 'OPEN',
    diagnosis: req.body.diagnosis ?? 'Acute hemorrhage / emergency resuscitation',
    vitals,
    triageScore: triage.urgencyScore,
    massiveTransfusion: triage.massiveTransfusionProtocol,
    assignedAmbulanceId: null,
    sourceHospitalId: bestRoute?.sourceHospitalId ?? null,
    etaMinutes: bestRoute?.estimatedEtaMin ?? null,
    createdAt: now,
    updatedAt: now,
    notes: req.body.notes ?? triage.clinicalSummary,
  };

  db.emergencies.unshift(newEmergency);
  db.auditLog.unshift(
    createAuditEvent({
      previousEvents: db.auditLog,
      actorId: 'DISP-API',
      actorName: 'Emergency Dispatch Desk',
      actorRole: 'DISPATCHER',
      category: 'EMERGENCY_DISPATCH',
      severity: triage.severity === 'P1_CRITICAL' ? 'CRITICAL' : 'WARNING',
      action: 'CREATE_SOS_REQUEST',
      targetId: newEmergency.ticketCode,
      details: `${newEmergency.severity} SOS for ${newEmergency.unitsRequested}u ${newEmergency.bloodGroup} at ${hospital.name}.`,
    }),
  );
  store.save();
  return res.status(201).json({ emergency: newEmergency, triage, recommendedRoutes: routes });
});

emergenciesRouter.post('/:id/dispatch', (req, res, next) => {
  const db = store.getState();
  const emergency = db.emergencies.find((e) => e.id === req.params.id);
  if (!emergency) return next(new HttpError(404, 'Emergency request not found'));

  const availableAmb = db.ambulances.find((a) => a.status === 'AVAILABLE') ?? db.ambulances[0];
  emergency.status = 'IN_TRANSIT';
  emergency.assignedAmbulanceId = availableAmb.id;
  emergency.etaMinutes = req.body.etaMinutes ?? emergency.etaMinutes ?? 12;
  emergency.updatedAt = new Date().toISOString();

  availableAmb.status = 'IN_TRANSIT_HOSPITAL';
  availableAmb.assignedRequestId = emergency.id;
  availableAmb.destinationHospitalId = emergency.hospitalId;
  availableAmb.etaMinutes = emergency.etaMinutes;

  store.save();
  return res.json({ emergency, ambulance: availableAmb });
});
