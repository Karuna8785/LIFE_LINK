import type { AuditEvent, SupplyDemandPoint } from '../types';
import { createAuditEvent } from '../engine/auditLogger';

export const SUPPLY_DEMAND_HISTORY: SupplyDemandPoint[] = [
  { label: '00:00', supplyUnits: 218, demandUnits: 142, dispatchedUnits: 138, wastageUnits: 2 },
  { label: '04:00', supplyUnits: 214, demandUnits: 136, dispatchedUnits: 134, wastageUnits: 1 },
  { label: '08:00', supplyUnits: 235, demandUnits: 168, dispatchedUnits: 162, wastageUnits: 2 },
  { label: '12:00', supplyUnits: 256, demandUnits: 194, dispatchedUnits: 189, wastageUnits: 3 },
  { label: '16:00', supplyUnits: 248, demandUnits: 205, dispatchedUnits: 198, wastageUnits: 2 },
  { label: '20:00', supplyUnits: 262, demandUnits: 182, dispatchedUnits: 179, wastageUnits: 1 },
  { label: 'Now', supplyUnits: 274, demandUnits: 176, dispatchedUnits: 173, wastageUnits: 1 },
];

export function buildInitialAuditLog(): AuditEvent[] {
  let events: AuditEvent[] = [];
  const seeds = [
    {
      actorId: 'SYS-AUTO',
      actorName: 'LifeLink Core Engine',
      actorRole: 'SYSTEM',
      category: 'SYSTEM_SECURITY' as const,
      severity: 'INFO' as const,
      action: 'INIT_NETWORK_SYNC',
      targetId: 'NET-HYD-01',
      details: 'Regional telemetry & cold-chain sensor mesh initialized across 8 facilities.',
    },
    {
      actorId: 'USR-102',
      actorName: 'Dr. Kavita Rao',
      actorRole: 'COMMAND_COORDINATOR',
      category: 'EMERGENCY_DISPATCH' as const,
      severity: 'CRITICAL' as const,
      action: 'DISPATCH_MTP_COURIER',
      targetId: 'SOS-9401',
      details: 'Dispatched LIFELINK-BRAVO-2 with 2u O- PRBC from Central Regional Blood Bank to Metro General.',
    },
    {
      actorId: 'SEN-07A',
      actorName: 'Cold-Chain Telemetry',
      actorRole: 'IOT_SENSOR',
      category: 'COLD_CHAIN_ALERT' as const,
      severity: 'WARNING' as const,
      action: 'TEMP_EXCURSION_DETECTED',
      targetId: 'HOSP-07',
      details: 'OB Trauma Fridge M1 reported 6.8°C (>6.0°C threshold); automated inspection triggered.',
    },
    {
      actorId: 'USR-208',
      actorName: 'Dr. Arvind Menon',
      actorRole: 'TRANSPLANT_SPECIALIST',
      category: 'ORGAN_MATCHING' as const,
      severity: 'INFO' as const,
      action: 'HLA_RANKING_RUN',
      targetId: 'UNOS-HYD-771',
      details: 'Executed 6-locus HLA matching for Kidney offer; top candidate WL-8841 scored 89/100.',
    },
  ];

  for (const s of seeds) {
    const ev = createAuditEvent({ previousEvents: events, ...s });
    events = [ev, ...events];
  }
  return events;
}
