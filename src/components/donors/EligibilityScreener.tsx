import React, { useMemo, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { COMPONENT_SPECS, evaluateDonorEligibility } from '../../engine';
import type { BloodComponent } from '../../types';

export const EligibilityScreener: React.FC = () => {
  const [age, setAge] = useState(29);
  const [weightKg, setWeightKg] = useState(64);
  const [hemoglobinGdl, setHemoglobinGdl] = useState(13.8);
  const [daysSinceLast, setDaysSinceLast] = useState(62);
  const [component, setComponent] = useState<BloodComponent>('PACKED_RBC');
  const [onAntibiotics, setOnAntibiotics] = useState(false);
  const [feverOrInfection, setFeverOrInfection] = useState(false);

  const evaluation = useMemo(
    () =>
      evaluateDonorEligibility({
        age,
        weightKg,
        hemoglobinGdl,
        systolicBp: 120,
        diastolicBp: 78,
        temperatureC: 36.7,
        daysSinceLastDonation: daysSinceLast,
        component,
        recentSurgeryDays: null,
        recentTattooDays: null,
        onAntibiotics,
        pregnantOrRecentBirth: false,
        feverOrInfection,
      }),
    [age, weightKg, hemoglobinGdl, daysSinceLast, component, onAntibiotics, feverOrInfection],
  );

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">
            <ShieldCheck size={17} color="var(--accent-emerald)" />
            Clinical Donor Eligibility Screener
          </h3>
          <p className="card-subtitle">Automated deferral & cooldown checks before phlebotomy</p>
        </div>
        <span className={`badge ${evaluation.eligible ? 'badge-emerald' : 'badge-crimson'}`}>
          {evaluation.eligible ? 'ELIGIBLE' : evaluation.status} • {evaluation.readinessScore}/100
        </span>
      </div>

      <div className="grid-4" style={{ marginBottom: 12 }}>
        <div>
          <label className="form-label">Age (yrs)</label>
          <input type="number" className="input" value={age} onChange={(e) => setAge(Number(e.target.value))} />
        </div>
        <div>
          <label className="form-label">Weight (kg)</label>
          <input type="number" className="input" value={weightKg} onChange={(e) => setWeightKg(Number(e.target.value))} />
        </div>
        <div>
          <label className="form-label">Hemoglobin (g/dL)</label>
          <input
            type="number"
            step="0.1"
            className="input"
            value={hemoglobinGdl}
            onChange={(e) => setHemoglobinGdl(Number(e.target.value))}
          />
        </div>
        <div>
          <label className="form-label">Days Since Last</label>
          <input
            type="number"
            className="input"
            value={daysSinceLast}
            onChange={(e) => setDaysSinceLast(Number(e.target.value))}
          />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', alignItems: 'center', marginBottom: 12 }}>
        <select
          className="select"
          style={{ width: 220 }}
          value={component}
          onChange={(e) => setComponent(e.target.value as BloodComponent)}
        >
          {Object.values(COMPONENT_SPECS).map((c) => (
            <option key={c.component} value={c.component}>{c.label}</option>
          ))}
        </select>

        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
          <input
            type="checkbox"
            checked={onAntibiotics}
            onChange={(e) => setOnAntibiotics(e.target.checked)}
          />
          Active Antibiotics
        </label>

        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
          <input
            type="checkbox"
            checked={feverOrInfection}
            onChange={(e) => setFeverOrInfection(e.target.checked)}
          />
          Recent Fever / Infection
        </label>
      </div>

      <div style={{ background: 'var(--bg-elevated)', padding: 12, borderRadius: 8, fontSize: 12.5 }}>
        {evaluation.eligible ? (
          <span style={{ color: 'var(--accent-emerald)', fontWeight: 600 }}>
            Cleared for donation. {evaluation.advisories.join(' ')}
          </span>
        ) : (
          <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--accent-crimson)' }}>
            {evaluation.deferralReasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
