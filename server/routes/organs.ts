import { Router } from 'express';
import { rankRecipientsForOrgan } from '../../src/engine';
import { HttpError } from '../middleware/validate';
import { store } from '../store';

export const organsRouter = Router();

organsRouter.get('/', (_req, res) => {
  const db = store.getState();
  res.json({
    offers: db.organOffers,
    waitlist: db.organWaitlist,
  });
});

organsRouter.get('/:id/matches', (req, res, next) => {
  const db = store.getState();
  const offer = db.organOffers.find((o) => o.id === req.params.id);
  if (!offer) return next(new HttpError(404, 'Organ offer not found'));
  const ranked = rankRecipientsForOrgan(offer, db.organWaitlist);
  return res.json({ offer, matches: ranked });
});

organsRouter.post('/:id/accept', (req, res, next) => {
  const db = store.getState();
  const offer = db.organOffers.find((o) => o.id === req.params.id);
  if (!offer) return next(new HttpError(404, 'Organ offer not found'));
  offer.status = 'ACCEPTED';
  offer.matchedRecipientId = req.body.recipientId ?? offer.matchedRecipientId;
  store.save();
  return res.json(offer);
});
