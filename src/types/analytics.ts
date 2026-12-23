export type AuditCategory =
  | 'EMERGENCY_DISPATCH'
  | 'INVENTORY_ALLOCATION'
  | 'COLD_CHAIN_ALERT'
  | 'DONOR_SCREENING'
  | 'ORGAN_MATCHING'
  | 'SYSTEM_SECURITY';

export type AuditSeverity = 'INFO' | 'WARNING' | 'CRITICAL';

export interface AuditEvent {
  id: string;
  sequence: number;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  category: AuditCategory;
  severity: AuditSeverity;
  action: string;
  targetId: string;
  details: string;
  previousHash: string;
  hash: string;
}

export interface SupplyDemandPoint {
  label: string;
  supplyUnits: number;
  demandUnits: number;
  dispatchedUnits: number;
  wastageUnits: number;
}

export interface RegionalMetrics {
  totalAvailableUnits: number;
  criticalShortageCount: number;
  activeEmergencies: number;
  p1CriticalCount: number;
  avgDispatchEtaMin: number;
  coldChainCompliancePct: number;
  eligibleDonorsCount: number;
  activeOrganOffers: number;
  fulfillmentRatePct: number;
  wastageRatePct: number;
}

export interface ToastNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  createdAt: number;
}
