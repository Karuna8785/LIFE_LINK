import React, { useMemo, useState } from 'react';
import { Calculator } from 'lucide-react';
import { evaluateEmergencyTriage } from '../../engine';

export const TriageCalculator: React.FC = () => {
  const [hr, setHr] = useState(118);
  const [sbp, setSbp] = useState(86);
  const [ebl, setEbl] = useState(1500);
  const [spo2, setSpo2] = useState(93);
  const [gcs, setGcs] = useState(14);
  const [lactate, setLactate] = useState(3.8);

  const result = useMemo(
    () =>
      evaluateEmergencyTriage({
        heartRateBpm: hr,
        systolicBp: sbp,
        respiratoryRate: 22,
        spo2Pct: spo2,
        estimatedBloodLossMl: ebl,
        glasgowComaScale: gcs,
        lactateMmolL: lactate,
      }),
    [hr, sbp, ebl, spo2, gcs, lactate],
  );

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">
            <Calculator size={17} color="var(--accent-amber)" />
            ATLS Hemorrhage & Triage Sandbox
          </h3>
          <p className="card-subtitle">Real-time shock index, MTP trigger & unit estimation</p>
        </div>
        <span
          className={`badge ${
            result.severity === 'P1_CRITICAL'
              ? 'badge-crimson'
              : result.severity === 'P2_URGENT'
                ? 'badge-amber'
                : 'badge-emerald'
          }`}
        >
          {result.severity}
        </span>
      </div>

      <div className="grid-3" style={{ gap: 10, marginBottom: 14 }}>
        <div>
          <label className="form-label">Heart Rate (bpm)</label>
          <input type="number" className="input" value={hr} onChange={(e) => setHr(Number(e.target.value))} />
        </div>
        <div>
          <label className="form-label">Systolic BP (mmHg)</label>
          <input type="number" className="input" value={sbp} onChange={(e) => setSbp(Number(e.target.value))} />
        </div>
        <div>
          <label className="form-label">Est. Blood Loss (mL)</label>
          <input type="number" className="input" value={ebl} onChange={(e) => setEbl(Number(e.target.value))} />
        </div>
        <div>
          <label className="form-label">SpO2 (%)</label>
          <input type="number" className="input" value={spo2} onChange={(e) => setSpo2(Number(e.target.value))} />
        </div>
        <div>
          <label className="form-label">GCS (3–15)</label>
          <input type="number" min={3} max={15} className="input" value={gcs} onChange={(e) => setGcs(Number(e.target.value))} />
        </div>
        <div>
          <label className="form-label">Lactate (mmol/L)</label>
          <input type="number" step="0.1" className="input" value={lactate} onChange={(e) => setLactate(Number(e.target.value))} />
        </div>
      </div>

      <div style={{ background: 'var(--bg-elevated)', padding: 12, borderRadius: 'var(--radius-md)' }}>
        <div style={{ fontWeight: 700, marginBottom: 6 }}>{result.clinicalSummary}</div>
        <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: 'var(--text-secondary)' }}>
          {result.actionChecklist.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};
