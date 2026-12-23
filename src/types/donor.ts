import type { BloodComponent, BloodGroup } from './blood';

export type DonorStatus = 'ELIGIBLE' | 'COOLDOWN' | 'DEFERRED_TEMP' | 'DEFERRED_PERM' | 'ACTIVE_RESPONDING';

export type DonorTier = 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM' | 'SENTINEL';

export interface DonorVitals {
  hemoglobinGdl: number;
  systolicBp: number;
  diastolicBp: number;
  pulseBpm: number;
  weightKg: number;
  temperatureC: number;
}

export interface DonationRecord {
  id: string;
  donorId: string;
  hospitalId: string;
  component: BloodComponent;
  volumeMl: number;
  donatedAt: string;
  batchLotNumber: string;
  notes?: string;
}

export interface DonorProfile {
  id: string;
  fullName: string;
  bloodGroup: BloodGroup;
  age: number;
  gender: 'F' | 'M' | 'OTHER';
  phone: string;
  email: string;
  city: string;
  latitude: number;
  longitude: number;
  status: DonorStatus;
  tier: DonorTier;
  totalDonations: number;
  lastDonationAt: string | null;
  nextEligibleAt: string | null;
  cmvNegative: boolean;
  hlaTyped: boolean;
  hlaAlleles?: string[];
  organDonorRegistered: boolean;
  vitals: DonorVitals;
  verifiedIdentity: boolean;
  emergencyOptIn: boolean;
}

export interface EligibilityInput {
  age: number;
  weightKg: number;
  hemoglobinGdl: number;
  systolicBp: number;
  diastolicBp: number;
  temperatureC: number;
  daysSinceLastDonation: number | null;
  component: BloodComponent;
  recentSurgeryDays: number | null;
  recentTattooDays: number | null;
  onAntibiotics: boolean;
  pregnantOrRecentBirth: boolean;
  feverOrInfection: boolean;
}

export interface EligibilityEvaluation {
  eligible: boolean;
  status: DonorStatus;
  deferralReasons: string[];
  advisories: string[];
  nextEligibleDate: string | null;
  readinessScore: number;
}

export interface DonorMatchCandidate {
  donor: DonorProfile;
  distanceKm: number;
  estimatedArrivalMin: number;
  matchScore: number;
  compatibilityGrade: 'EXACT' | 'COMPATIBLE';
}
