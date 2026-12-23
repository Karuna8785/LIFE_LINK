import type { BloodGroup } from './blood';

export type FacilityType = 'TRAUMA_CENTER' | 'BLOOD_BANK' | 'GENERAL_HOSPITAL' | 'MOBILE_UNIT' | 'TRANSPLANT_CENTER';

export type ColdChainStatus = 'NOMINAL' | 'WARNING' | 'EXCURSION';

export interface ColdChainSensor {
  id: string;
  unitName: string;
  targetMinC: number;
  targetMaxC: number;
  currentTempC: number;
  humidityPct: number;
  doorOpen: boolean;
  status: ColdChainStatus;
  lastReadingAt: string;
}

export interface HospitalDepartmentCapacity {
  icuBedsTotal: number;
  icuBedsAvailable: number;
  erBaysTotal: number;
  erBaysAvailable: number;
  operatingRoomsReady: number;
  apheresisChairsAvailable: number;
}

export interface HospitalFacility {
  id: string;
  code: string;
  name: string;
  type: FacilityType;
  traumaLevel: 1 | 2 | 3 | null;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  phone: string;
  active24x7: boolean;
  hasHelipad: boolean;
  hasOrganUnit: boolean;
  capacity: HospitalDepartmentCapacity;
  sensors: ColdChainSensor[];
  criticalShortages: BloodGroup[];
  responseTimeAvgMin: number;
}

export interface BloodDriveCampaign {
  id: string;
  title: string;
  organizer: string;
  hospitalId: string;
  locationName: string;
  city: string;
  startsAt: string;
  endsAt: string;
  targetUnits: number;
  collectedUnits: number;
  registeredDonors: number;
  priorityGroups: BloodGroup[];
  status: 'UPCOMING' | 'ACTIVE' | 'COMPLETED';
}
