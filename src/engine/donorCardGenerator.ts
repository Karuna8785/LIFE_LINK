import type { DonorProfile } from '../types';

export interface DigitalDonorCard {
  cardId: string;
  holderName: string;
  bloodGroup: DonorProfile['bloodGroup'];
  tier: DonorProfile['tier'];
  cmvNegative: boolean;
  organDonor: boolean;
  verificationCode: string;
  qrPayload: string;
}

export function generateDigitalDonorCard(donor: DonorProfile): DigitalDonorCard {
  const cardId = `CARD-${donor.id}`;
  const verificationCode = `${donor.id}-${donor.bloodGroup}-${donor.totalDonations}`;
  const qrPayload = JSON.stringify({
    v: 1,
    id: donor.id,
    bg: donor.bloodGroup,
    tier: donor.tier,
    cmv: donor.cmvNegative,
    org: donor.organDonorRegistered,
  });

  return {
    cardId,
    holderName: donor.fullName,
    bloodGroup: donor.bloodGroup,
    tier: donor.tier,
    cmvNegative: donor.cmvNegative,
    organDonor: donor.organDonorRegistered,
    verificationCode,
    qrPayload,
  };
}
