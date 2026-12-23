import React, { useMemo, useState } from 'react';
import { Siren, X } from 'lucide-react';
import { useLifeLink } from '../../context/LifeLinkContext';
import { ALL_BLOOD_GROUPS, COMPONENT_SPECS, evaluateEmergencyTriage } from '../../engine';
import type { BloodComponent, BloodGroup } from '../../types';

export const SosModal: React.FC = () => {
  const { sosModalOpen, setSosModalOpen, hospitals, createEmergencyRequest, setActiveView } =
    useLifeLink();

  const [hospitalId, setHospitalId] = useState(hospitals[0]?.id ?? 'HOSP-01');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O-');
  const [component, setComponent] = useState<BloodComponent>('PACKED_RBC');
  const [unitsRequested, setUnitsRequested] = useState(4);
  const [patientRef, setPatientRef] = useState('PT-STAT-901');
  const [diagnosis, setDiagnosis] = useState('Acute hemorrhagic trauma');
  const [heartRateBpm, setHeartRateBpm] = useState(124);
  const [systolicBp, setSystolicBp] = useState(84);
  const [spo2Pct, setSpo2Pct] = useState(92);
  const [estimatedBloodLossMl, setEstimatedBloodLossMl] = useState(1550);
  const [glasgowComaScale, setGlasgowComaScale] = useState(13);

  const liveTriage = useMemo(
    () =>
      evaluateEmergencyTriage({
        heartRateBpm,
        systolicBp,
        respiratoryRate: 24,
        spo2Pct,
        estimatedBloodLossMl,
        glasgowComaScale,
      }),
    [heartRateBpm, systolicBp, spo2Pct, estimatedBloodLossMl, glasgowComaScale],
  );

  if (!sosModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createEmergencyRequest({
      hospitalId,
      bloodGroup,
      component,
      unitsRequested,
      patientRef,
      diagnosis,
      vitals: {
        heartRateBpm,
        systolicBp,
        respiratoryRate: 24,
        spo2Pct,
        estimatedBloodLossMl,
        glasgowComaScale,
      },
    });
    setSosModalOpen(false);
    setActiveView('dispatch');
  };

  return (
    <div className="modal-backdrop" onClick={() => setSosModalOpen(false)}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="card-header">
          <h2 className="card-title" style={{ color: 'var(--accent-crimson)' }}>
            <Siren size={19} />
            Raise Emergency SOS Request
          </h2>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setSosModalOpen(false)}
            aria-label="Close SOS modal"
          >
            <X size={15} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="grid-2">
            <div>
              <label className="form-label">Requesting Facility</label>
              <select
                className="select"
                value={hospitalId}
                onChange={(e) => setHospitalId(e.target.value)}
              >
                {hospitals.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.city})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Patient Reference</label>
              <input
                className="input"
                value={patientRef}
                onChange={(e) => setPatientRef(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid-3">
            <div>
              <label className="form-label">Blood Group</label>
              <select
                className="select"
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
              >
                {ALL_BLOOD_GROUPS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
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
                {Object.values(COMPONENT_SPECS).map((spec) => (
                  <option key={spec.component} value={spec.component}>
                    {spec.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Units Needed</label>
              <input
                type="number"
                min={1}
                max={20}
                className="input"
                value={unitsRequested}
                onChange={(e) => setUnitsRequested(Number(e.target.value))}
              />
            </div>
          </div>

          <div>
            <label className="form-label">Clinical Diagnosis / Indication</label>
            <input
              className="input"
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              required
            />
          </div>

          <div className="grid-4">
            <div>
              <label className="form-label">HR (bpm)</label>
              <input
                type="number"
                className="input"
                value={heartRateBpm}
                onChange={(e) => setHeartRateBpm(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="form-label">SBP (mmHg)</label>
              <input
                type="number"
                className="input"
                value={systolicBp}
                onChange={(e) => setSystolicBp(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="form-label">Blood Loss (mL)</label>
              <input
                type="number"
                className="input"
                value={estimatedBloodLossMl}
                onChange={(e) => setEstimatedBloodLossMl(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="form-label">SpO2 (%)</label>
              <input
                type="number"
                className="input"
                value={spo2Pct}
                onChange={(e) => setSpo2Pct(Number(e.target.value))}
              />
            </div>
          </div>

          <div
            className="card"
            style={{
              background: 'var(--bg-elevated)',
              padding: 12,
              borderColor:
                liveTriage.severity === 'P1_CRITICAL'
                  ? 'rgba(239, 68, 68, 0.45)'
                  : 'var(--border-subtle)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className={`badge ${liveTriage.severity === 'P1_CRITICAL' ? 'badge-crimson' : 'badge-amber'}`}>
                {liveTriage.severity} • Score {liveTriage.urgencyScore}/100
              </span>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                Shock Index: <strong>{liveTriage.shockIndex}</strong> • Class {liveTriage.hemorrhageClass}
              </span>
            </div>
            <div style={{ fontSize: 12.5, marginTop: 6, color: 'var(--text-secondary)' }}>
              {liveTriage.clinicalSummary}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn" onClick={() => setSosModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Transmit Emergency SOS
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
