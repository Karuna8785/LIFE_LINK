import type { AuditCategory, AuditEvent, AuditSeverity } from '../types';

export function computeSimpleAuditHash(payload: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < payload.length; i++) {
    const ch = payload.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const combined = 4294967296 * (2097151 & h2) + (h1 >>> 0);
  return combined.toString(16).padStart(12, '0');
}

export function createAuditEvent(params: {
  previousEvents: AuditEvent[];
  actorId: string;
  actorName: string;
  actorRole: string;
  category: AuditCategory;
  severity: AuditSeverity;
  action: string;
  targetId: string;
  details: string;
}): AuditEvent {
  const last = params.previousEvents[0];
  const sequence = last ? last.sequence + 1 : 1;
  const previousHash = last ? last.hash : '000000000000';
  const timestamp = new Date().toISOString();
  const raw = `${sequence}|${timestamp}|${params.actorId}|${params.category}|${params.action}|${params.targetId}|${previousHash}`;
  const hash = computeSimpleAuditHash(raw);

  return {
    id: `AUD-${String(sequence).padStart(5, '0')}`,
    sequence,
    timestamp,
    actorId: params.actorId,
    actorName: params.actorName,
    actorRole: params.actorRole,
    category: params.category,
    severity: params.severity,
    action: params.action,
    targetId: params.targetId,
    details: params.details,
    previousHash,
    hash,
  };
}

export function verifyAuditChain(eventsDesc: AuditEvent[]): { valid: boolean; brokenAtId: string | null } {
  const asc = [...eventsDesc].sort((a, b) => a.sequence - b.sequence);
  for (let i = 0; i < asc.length; i++) {
    const ev = asc[i];
    const expectedPrev = i === 0 ? '000000000000' : asc[i - 1].hash;
    if (ev.previousHash !== expectedPrev) {
      return { valid: false, brokenAtId: ev.id };
    }
    const raw = `${ev.sequence}|${ev.timestamp}|${ev.actorId}|${ev.category}|${ev.action}|${ev.targetId}|${ev.previousHash}`;
    if (computeSimpleAuditHash(raw) !== ev.hash) {
      return { valid: false, brokenAtId: ev.id };
    }
  }
  return { valid: true, brokenAtId: null };
}
