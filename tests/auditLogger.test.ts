import { describe, expect, it } from 'vitest';
import { createAuditEvent, verifyAuditChain } from '../src/engine/auditLogger';
import { buildInitialAuditLog } from '../src/data/analyticsSeed';

describe('Hash-Chained Audit Logger', () => {
  it('verifies intact initial audit chain', () => {
    const log = buildInitialAuditLog();
    const result = verifyAuditChain(log);
    expect(result.valid).toBe(true);
    expect(result.brokenAtId).toBeNull();
  });

  it('detects tampering when an event details/action is modified', () => {
    const log = buildInitialAuditLog();
    const next = createAuditEvent({
      previousEvents: log,
      actorId: 'USR-1',
      actorName: 'Tester',
      actorRole: 'ADMIN',
      category: 'SYSTEM_SECURITY',
      severity: 'INFO',
      action: 'TEST_ACTION',
      targetId: 'TGT-1',
      details: 'Original detail',
    });
    const combined = [next, ...log];
    combined[1] = { ...combined[1], action: 'TAMPERED_ACTION' };
    const result = verifyAuditChain(combined);
    expect(result.valid).toBe(false);
    expect(result.brokenAtId).toBe(combined[1].id);
  });
});
