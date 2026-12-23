import type { BloodComponent, BloodGroup } from './blood';

export type EmergencySeverity = 'P1_CRITICAL' | 'P2_URGENT' | 'P3_STANDARD';

export type EmergencyStatus =
  | 'OPEN'
  | 'MATCHING'
  | 'DISPATCHED'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'RESOLVED'
  | 'CANCELLED';

export type AmbulanceStatus = 'AVAILABLE' | 'EN_ROUTE_PICKUP' | 'IN_TRANSIT_HOSPITAL' | 'ON_SCENE' | 'MAINTENANCE';

export interface PatientVitalsInput {
  heartRateBpm: number;
  systolicBp: number;
  respiratoryRate: number;
  spo2Pct: number;
  estimatedBloodLossMl: number;
  glasgowComaScale: number;
  lactateMmolL?: number;
}

export interface TriageEvaluation {
  severity: EmergencySeverity;
  shockIndex: number;
  hemorrhageClass: 1 | 2 | 3 | 4;
  urgencyScore: number;
  recommendedUnits: number;
  massiveTransfusionProtocol: boolean;
  clinicalSummary: string;
  actionChecklist: string[];
}

export interface EmergencyRequest {
  id: string;
  ticketCode: string;
  hospitalId: string;
  hospitalName: string;
  patientRef: string;
  bloodGroup: BloodGroup;
  component: BloodComponent;
  unitsRequested: number;
  unitsFulfilled: number;
  severity: EmergencySeverity;
  status: EmergencyStatus;
  diagnosis: string;
  vitals: PatientVitalsInput;
  triageScore: number;
  massiveTransfusion: boolean;
  assignedAmbulanceId: string | null;
  sourceHospitalId: string | null;
  etaMinutes: number | null;
  createdAt: string;
  updatedAt: string;
  notes: string;
}

export interface AmbulanceUnit {
  id: string;
  callSign: string;
  vehicleType: 'ALS_AMBULANCE' | 'COLD_CHAIN_COURIER' | 'AIR_MEDEVAC';
  status: AmbulanceStatus;
  latitude: number;
  longitude: number;
  speedKmh: number;
  hasColdStorage: boolean;
  compartmentTempC: number;
  assignedRequestId: string | null;
  originHospitalId: string;
  destinationHospitalId: string | null;
  etaMinutes: number | null;
}

export interface RouteCandidate {
  sourceHospitalId: string;
  sourceHospitalName: string;
  availableUnits: number;
  distanceKm: number;
  trafficFactor: number;
  estimatedEtaMin: number;
  coldChainViable: boolean;
  compositeScore: number;
  recommendedVehicle: AmbulanceUnit['vehicleType'];
}
