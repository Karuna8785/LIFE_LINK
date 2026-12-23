export type BloodGroup = 'O-' | 'O+' | 'A-' | 'A+' | 'B-' | 'B+' | 'AB-' | 'AB+';

export type BloodComponent =
  | 'WHOLE_BLOOD'
  | 'PACKED_RBC'
  | 'PLATELETS'
  | 'FRESH_FROZEN_PLASMA'
  | 'CRYOPRECIPITATE';

export type StorageTemperatureBand = '2_TO_6_C' | '20_TO_24_C' | 'MINUS_18_C' | 'MINUS_65_C';

export type BatchStatus =
  | 'AVAILABLE'
  | 'RESERVED'
  | 'IN_TRANSIT'
  | 'QUARANTINED'
  | 'EXPIRING_SOON'
  | 'EXPIRED'
  | 'TRANSFUSED';

export interface BloodComponentSpec {
  component: BloodComponent;
  label: string;
  shortCode: string;
  shelfLifeDays: number;
  storageBand: StorageTemperatureBand;
  targetTempMinC: number;
  targetTempMaxC: number;
  standardVolumeMl: number;
  clinicalIndication: string;
}

export interface BloodBatch {
  id: string;
  lotNumber: string;
  bloodGroup: BloodGroup;
  component: BloodComponent;
  units: number;
  volumeMl: number;
  hospitalId: string;
  donorId: string;
  collectedAt: string;
  expiresAt: string;
  status: BatchStatus;
  currentTempC: number;
  cmvNegative: boolean;
  irradiated: boolean;
  leukoreduced: boolean;
  crossmatchVerified: boolean;
}

export interface CompatibilityResult {
  compatible: boolean;
  matchGrade: 'EXACT' | 'UNIVERSAL' | 'COMPATIBLE_SUBSTITUTE' | 'INCOMPATIBLE';
  component: BloodComponent;
  donorGroup: BloodGroup;
  recipientGroup: BloodGroup;
  clinicalNotes: string[];
  warnings: string[];
  priorityScore: number;
}

export interface CrossmatchRequest {
  recipientGroup: BloodGroup;
  component: BloodComponent;
  unitsNeeded: number;
  requireCmvNegative?: boolean;
  requireIrradiated?: boolean;
  emergencyOverride?: boolean;
}

export interface InventorySummaryByGroup {
  bloodGroup: BloodGroup;
  availableUnits: number;
  reservedUnits: number;
  expiringWithin48h: number;
  demandScore: number;
  status: 'OPTIMAL' | 'ADEQUATE' | 'LOW' | 'CRITICAL';
}
