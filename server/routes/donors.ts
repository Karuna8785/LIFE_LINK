import { Router } from 'express';
import { evaluateDonorEligibility } from '../../src/engine';
import type { DonorProfile } from '../../src/types';
import { requireFields } from '../middleware/validate';
import { store } from '../store';

export const donorsRouter = Router();

donorsRouter.get('/', (_req, res) => {
  const db = store.getState();
  res.json({
    donors: db.donors,
    campaigns: db.campaigns,
  });
});

donorsRouter.post('/screen', (req, res) => {
  const evaluation = evaluateDonorEligibility(req.body);
  res.json(evaluation);
});

donorsRouter.post('/', requireFields(['fullName', 'bloodGroup', 'city', 'phone']), (req, res) => {
  const db = store.getState();
  const newDonor: DonorProfile = {
    id: `DNR-${101 + db.donors.length}`,
    fullName: req.body.fullName,
    bloodGroup: req.body.bloodGroup,
    age: Number(req.body.age ?? 26),
    gender: req.body.gender ?? 'OTHER',
    phone: req.body.phone,
    email: req.body.email ?? 'donor@lifelink-donor.org',
    city: req.body.city,
    latitude: Number(req.body.latitude ?? 17.43),
    longitude: Number(req.body.longitude ?? 78.42),
    status: 'ELIGIBLE',
    tier: 'BRONZE',
    totalDonations: 0,
    lastDonationAt: null,
    nextEligibleAt: null,
    cmvNegative: Boolean(req.body.cmvNegative),
    hlaTyped: Boolean(req.body.hlaTyped),
    organDonorRegistered: Boolean(req.body.organDonorRegistered),
    vitals: {
      hemoglobinGdl: Number(req.body.hemoglobinGdl ?? 14.2),
      systolicBp: Number(req.body.systolicBp ?? 120),
      diastolicBp: Number(req.body.diastolicBp ?? 78),
      pulseBpm: 72,
      weightKg: Number(req.body.weightKg ?? 68),
      temperatureC: 36.6,
    },
    verifiedIdentity: true,
    emergencyOptIn: true,
  };

  db.donors.unshift(newDonor);
  store.save();
  res.status(201).json(newDonor);
});
