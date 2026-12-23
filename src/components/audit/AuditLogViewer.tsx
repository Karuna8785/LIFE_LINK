import React, { useMemo } from 'react';
import { Download, ShieldCheck } from 'lucide-react';
import { useLifeLink } from '../../context/LifeLinkContext';
import { verifyAuditChain } from '../../engine';

export const AuditLogViewer: React.FC = () => {
  const { auditLog, pushToast } = useLifeLink();

  const integrity = useMemo(() => verifyAuditChain(auditLog), [auditLog]);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(auditLog, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lifelink-audit-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({
      title: 'Audit Ledger Exported',
      message: `Downloaded ${auditLog.length} hash-chained clinical records.`,
      type: 'success',
    });
  };

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">
            <ShieldCheck size={17} color="var(--accent-emerald)" />
            Immutable Hash-Chained Clinical Audit Trail
          </h3>
          <p className="card-subtitle">
            Every dispatch, FEFO allocation, organ match & cold-chain event is cryptographically chained
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span className={`badge ${integrity.valid ? 'badge-emerald' : 'badge-crimson'}`}>
            {integrity.valid ? 'CHAIN VERIFIED' : `TAMPER AT ${integrity.brokenAtId}`}
          </span>
          <button type="button" className="btn btn-sm" onClick={handleExport}>
            <Download size={14} />
            Export JSON
          </button>
        </div>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Seq</th>
              <th>Timestamp</th>
              <th>Actor</th>
              <th>Category</th>
              <th>Action</th>
              <th>Details</th>
              <th>Hash</th>
            </tr>
          </thead>
          <tbody>
            {auditLog.map((ev) => (
              <tr key={ev.id}>
                <td className="mono">#{ev.sequence}</td>
                <td className="mono" style={{ fontSize: 11.5 }}>
                  {new Date(ev.timestamp).toLocaleTimeString()}
                </td>
                <td>{ev.actorName}</td>
                <td><span className="badge badge-neutral">{ev.category}</span></td>
                <td className="mono" style={{ fontWeight: 600 }}>{ev.action}</td>
                <td style={{ fontSize: 12.5 }}>{ev.details}</td>
                <td className="mono" style={{ fontSize: 11.5, color: 'var(--accent-cyan)' }}>
                  {ev.hash}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
