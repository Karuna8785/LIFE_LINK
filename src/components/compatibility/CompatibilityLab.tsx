import React from 'react';
import { FlaskConical } from 'lucide-react';
import { ALL_BLOOD_GROUPS, COMPONENT_SPECS } from '../../engine';
import { useCompatibility } from '../../hooks';
import type { BloodComponent, BloodGroup } from '../../types';
import { HemovigilancePanel } from './HemovigilancePanel';
import { SerologicCrossmatchPanel } from './SerologicCrossmatchPanel';

export const CompatibilityLab: React.FC = () => {
  const {
    recipientGroup,
    setRecipientGroup,
    donorGroup,
    setDonorGroup,
    component,
    setComponent,
    componentSpec,
    evaluation,
    compatibleDonors,
    matrix,
  } = useCompatibility();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                <FlaskConical size={17} color="var(--accent-cyan)" />
                Interactive Crossmatch & Rule Evaluator
              </h3>
              <p className="card-subtitle">Verify ABO/Rh compatibility across blood components</p>
            </div>
          </div>

          <div className="grid-3" style={{ marginBottom: 14 }}>
            <div>
              <label className="form-label">Donor Group</label>
              <select
                className="select"
                value={donorGroup}
                onChange={(e) => setDonorGroup(e.target.value as BloodGroup)}
              >
                {ALL_BLOOD_GROUPS.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Recipient Group</label>
              <select
                className="select"
                value={recipientGroup}
                onChange={(e) => setRecipientGroup(e.target.value as BloodGroup)}
              >
                {ALL_BLOOD_GROUPS.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Component</label>
              <select
                className="select"
                value={component}
                onChange={(e) => setComponent(e.target.value as BloodComponent)}
              >
                {Object.values(COMPONENT_SPECS).map((c) => (
                  <option key={c.component} value={c.component}>{c.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div
            style={{
              padding: 14,
              borderRadius: 'var(--radius-md)',
              background: 'var(--bg-elevated)',
              border: `1px solid ${evaluation.compatible ? 'rgba(16,185,129,0.4)' : 'rgba(239,68,68,0.4)'}`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span className={`badge ${evaluation.compatible ? 'badge-emerald' : 'badge-crimson'}`}>
                {evaluation.compatible ? 'COMPATIBLE' : 'INCOMPATIBLE'} • {evaluation.matchGrade}
              </span>
              <span className="mono" style={{ fontSize: 12.5 }}>
                Priority Score: {evaluation.priorityScore}/100
              </span>
            </div>
            {evaluation.clinicalNotes.map((n) => (
              <div key={n} style={{ fontSize: 12.5, marginBottom: 4 }}>{n}</div>
            ))}
            {evaluation.warnings.map((w) => (
              <div key={w} style={{ fontSize: 12.5, color: 'var(--accent-amber)', marginTop: 4 }}>
                ⚠ {w}
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Component Specification & Eligible Donors</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ fontSize: 13 }}>
              <strong>{componentSpec.label} ({componentSpec.shortCode})</strong> — {componentSpec.clinicalIndication}
            </div>
            <div className="grid-3" style={{ gap: 8 }}>
              <div style={{ padding: 10, background: 'var(--bg-elevated)', borderRadius: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Shelf Life</div>
                <div style={{ fontWeight: 700 }}>{componentSpec.shelfLifeDays} days</div>
              </div>
              <div style={{ padding: 10, background: 'var(--bg-elevated)', borderRadius: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Storage Band</div>
                <div style={{ fontWeight: 700 }}>
                  {componentSpec.targetTempMinC}°C to {componentSpec.targetTempMaxC}°C
                </div>
              </div>
              <div style={{ padding: 10, background: 'var(--bg-elevated)', borderRadius: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Std Volume</div>
                <div style={{ fontWeight: 700 }}>{componentSpec.standardVolumeMl} mL</div>
              </div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>
                Compatible donors for recipient <strong>{recipientGroup}</strong>:
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {compatibleDonors.map((g) => (
                  <span key={g} className="blood-pill">{g}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Full 8×8 Compatibility Matrix ({componentSpec.label})</h3>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Recipient \ Donor</th>
                {ALL_BLOOD_GROUPS.map((g) => (
                  <th key={g} className="mono">{g}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matrix.map((row) => (
                <tr key={row.recipient}>
                  <td className="mono" style={{ fontWeight: 700 }}>{row.recipient}</td>
                  {row.cells.map((cell) => (
                    <td key={`${row.recipient}-${cell.donorGroup}`}>
                      <span
                        className={`badge ${
                          cell.matchGrade === 'EXACT'
                            ? 'badge-emerald'
                            : cell.compatible
                              ? 'badge-cyan'
                              : 'badge-neutral'
                        }`}
                        style={{ opacity: cell.compatible ? 1 : 0.35 }}
                      >
                        {cell.matchGrade === 'EXACT' ? 'EXACT' : cell.compatible ? 'OK' : '—'}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <SerologicCrossmatchPanel />
      <HemovigilancePanel />
    </div>
  );
};
