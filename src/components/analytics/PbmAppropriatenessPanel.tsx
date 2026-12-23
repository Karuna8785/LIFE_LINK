import React, { useMemo, useState } from 'react';
import { ClipboardCheck } from 'lucide-react';
import { COMPONENT_SPECS } from '../../engine';
import { evaluatePbmAppropriateness } from '../../engine/transfusionAuditRules';
import type { BloodComponent } from '../../types';

export const PbmAppropriatenessPanel: React.FC = () => {
  const [component, setComponent] = useState<BloodComponent>('PACKED_RBC');
  const [hb, setHb] = useState(6.8);
  const [plt, setPlt] = useState(14);
  const [inr, setInr] = useState(1.3);
  const [activeBleeding, setActiveBleeding] = useState(false);
  const [acs, setAcs] = useState(false);

  const evalResult = useMemo(
    () =>
      evaluatePbmAppropriateness({
        component,
        hemoglobinGdl: hb,
        plateletCountK: plt,
        inr,
        fibrinogenMgDl: 95,
        activeBleeding,
        acuteCoronarySyndrome: acs,
      }),
    [component, hb, plt, inr, activeBleeding, acs],
  );

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">
            <ClipboardCheck size={17} color="var(--accent-emerald)" />
            Patient Blood Management (PBM) Order Validator
          </h3>
          <p className="card-subtitle">Evidence-based restrictive transfusion stewardship & single-unit policy</p>
        </div>
        <span className={`badge ${evalResult.appropriate ? 'badge-emerald' : 'badge-amber'}`}>
          {evalResult.appropriate ? 'GUIDELINE ALIGNED' : 'STEWARDSHIP REVIEW'}
        </span>
      </div>

      <div className="grid-4" style={{ marginBottom: 12 }}>
        <div>
          <label className="form-label">Component</label>
          <select className="select" value={component} onChange={(e) => setComponent(e.target.value as BloodComponent)}>
            {Object.values(COMPONENT_SPECS).map((c) => (
              <option key={c.component} value={c.component}>{c.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="form-label">Hemoglobin (g/dL)</label>
          <input type="number" step="0.1" className="input" value={hb} onChange={(e) => setHb(Number(e.target.value))} />
        </div>
        <div>
          <label className="form-label">Platelets (k/uL)</label>
          <input type="number" className="input" value={plt} onChange={(e) => setPlt(Number(e.target.value))} />
        </div>
        <div>
          <label className="form-label">INR</label>
          <input type="number" step="0.1" className="input" value={inr} onChange={(e) => setInr(Number(e.target.value))} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 16, marginBottom: 12 }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
          <input type="checkbox" checked={activeBleeding} onChange={(e) => setActiveBleeding(e.target.checked)} />
          Active Bleeding
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
          <input type="checkbox" checked={acs} onChange={(e) => setAcs(e.target.checked)} />
          Acute Coronary Syndrome
        </label>
      </div>

      <div style={{ background: 'var(--bg-elevated)', padding: 12, borderRadius: 8, fontSize: 12.5 }}>
        <div style={{ fontWeight: 700, marginBottom: 4 }}>{evalResult.guidelineReference}</div>
        <div>{evalResult.rationale}</div>
        {evalResult.recommendedSingleUnitFirst && (
          <div style={{ color: 'var(--accent-cyan)', marginTop: 4 }}>
            Policy: Transfuse 1 unit first, then reassess hemoglobin/clinical status before ordering a second unit.
          </div>
        )}
      </div>
    </div>
  );
};
