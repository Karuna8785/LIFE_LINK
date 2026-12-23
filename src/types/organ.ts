import type { BloodGroup } from './blood';

export type OrganType = 'KIDNEY' | 'LIVER' | 'HEART' | 'LUNG' | 'PANCREAS' | 'CORNEA' | 'BONE_MARROW';

export type OrganOfferStatus =
  | 'OFFER_OPEN'
  | 'HLA_SCREENING'
  | 'CROSSMATCH_PENDING'
  | 'ACCEPTED'
  | 'IN_TRANSIT'
  | 'TRANSPLANTED'
  | 'DECLINED';

export interface HlaTyping {
  a1: string;
  a2: string;
  b1: string;
  b2: string;
  dr1: string;
  dr2: string;
}

export interface OrganOffer {
  id: string;
  organCode: string;
  organType: OrganType;
  bloodGroup: BloodGroup;
  donorAge: number;
  donorHospitalId: string;
  donorHospitalName: string;
  hla: HlaTyping;
  retrievedAt: string;
  maxColdIschemiaHours: number;
  kdpiScore: number;
  viabilityScore: number;
  status: OrganOfferStatus;
  matchedRecipientId: string | null;
}

export interface OrganWaitlistRecipient {
  id: string;
  recipientCode: string;
  initials: string;
  age: number;
  organNeeded: OrganType;
  bloodGroup: BloodGroup;
  hospitalId: string;
  hospitalName: string;
  hla: HlaTyping;
  praSensitizationPct: number;
  urgencyScore: number; // MELD / LAS / Status 1A normalized 0-100
  waitDays: number;
  pediatric: boolean;
}

export interface HlaMatchResult {
  recipient: OrganWaitlistRecipient;
  offer: OrganOffer;
  aboCompatible: boolean;
  hlaMismatchCount: number; // 0 to 6
  antigenMatches: number; // 0 to 6
  praPenalty: number;
  compatibilityScore: number; // 0 to 100
  allocationTier: 'TIER_1_PRIORITY' | 'TIER_2_STRONG' | 'TIER_3_STANDARD' | 'INCOMPATIBLE';
  reasons: string[];
}
