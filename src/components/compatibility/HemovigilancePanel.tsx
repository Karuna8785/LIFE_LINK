import React, { useMemo, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { classifyTransfusionReaction } from '../../engine/hemovigilance';

export const HemovigilancePanel: React.FC = () => {
  const [feverDeltaC, setFeverDeltaC] = useState(1.2);
  const [hypotension, setHypotension] = useState(false);
  const [dyspnea, setDyspnea] = useState(false);
  const [urticaria, setUrticaria] = useState(false);
  const [flankPain, setFlankPain] = useState(false);
  const [jvd, setJvd] = useState(false);

  const assessment = useMemo(
    () =>
      classifyTransfusionReaction({
        feverDeltaC,
        hypotension,
        dyspneaOrHypoxia: dyspnea,
        urticariaOrWheeze: urticaria,
        flankPainOrHemoglobinuria: flankPain,
        jvdOrPulmonaryEdema: jvd,
        onsetMinutesFromStart: 25,
      }),
    [feverDeltaC, hypotension, dyspnea, urticaria, flankPain, jvd],
  );

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">
            <AlertTriangle size={17} color="var(--accent-amber)" />
            Hemovigilance & Transfusion Reaction Classifier
          </h3>
          <p className="card-subtitle">Bedside differential for Acute Hemolytic, TRALI, TACO, Allergic & FNHTR</p>
        </div>
        <span
          className={`badge ${
            assessment.severity === 'LIFE_THREATENING' ? 'badge-crimson' : 'badge-amber'
          }`}
        >
          {assessment.suspectedReaction} ({assessment.severity})
        </span>
      </div>

      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 12, alignItems: 'center' }}>
        <div style={{ width: 140 }}>
          <label className="form-label">Temp Rise (°C)</label>
          <input
            type="number"
            step="0.1"
            className="input"
            value={feverDeltaC}
            onChange={(e) => setFeverDeltaC(Number(e.target.value))}
          />
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
          <input type="checkbox" checked={hypotension} onChange={(e) => setHypotension(e.target.checked)} />
          Hypotension
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
          <input type="checkbox" checked={dyspnea} onChange={(e) => setDyspnea(e.target.checked)} />
          Dyspnea / Hypoxia
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
          <input type="checkbox" checked={jvd} onChange={(e) => setJvd(e.target.checked)} />
          JVD / Pulmonary Edema
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
          <input type="checkbox" checked={urticaria} onChange={(e) => setUrticaria(e.target.checked)} />
          Urticaria / Wheeze
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
          <input type="checkbox" checked={flankPain} onChange={(e) => setFlankPain(e.target.checked)} />
          Flank Pain / Hemoglobinuria
        </label>
      </div>

      <div className="grid-2">
        <div style={{ background: 'var(--bg-elevated)', padding: 12, borderRadius: 8 }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>Immediate Bedside Actions</div>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: 'var(--text-secondary)' }}>
            {assessment.immediateActions.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
        <div style={{ background: 'var(--bg-elevated)', padding: 12, borderRadius: 8 }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>Required Lab & Blood Bank Workup</div>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: 'var(--text-secondary)' }}>
            {assessment.workupOrders.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
