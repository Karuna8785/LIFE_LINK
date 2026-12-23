import { describe, expect, it } from 'vitest';
import { DONORS_SEED } from '../src/data/donorsSeed';
import { generateDigitalDonorCard } from '../src/engine/donorCardGenerator';

describe('Digital Donor Card Generator', () => {
  it('generates verifiable QR payload for donor profile', () => {
    const card = generateDigitalDonorCard(DONORS_SEED[0]);
    expect(card.cardId).toBe(`CARD-${DONORS_SEED[0].id}`);
    const parsed = JSON.parse(card.qrPayload);
    expect(parsed.bg).toBe(DONORS_SEED[0].bloodGroup);
  });
});
