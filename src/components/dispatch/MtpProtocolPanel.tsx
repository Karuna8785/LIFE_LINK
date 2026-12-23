import React, { useMemo, useState } from 'react';
import { Baby, Box } from 'lucide-react';
import { ALL_BLOOD_GROUPS, COMPONENT_SPECS } from '../../engine';
import { buildMtpCoolerPack } from '../../engine/massiveTransfusion';
import { calculatePediatricTransfusionDose } from '../../engine/pediatricDosing';
import type { BloodComponent, BloodGroup } from '../../types';

export const MtpProtocolPanel: React.FC = () => {
  const [packNumber, setPackNumber] = useState(1);
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('A+');
  const [pedWeight, setPedWeight] = useState(18);
  const [pedComponent, setPedComponent] = useState<BloodComponent>('PACKED_RBC');

  const mtp = useMemo(() => buildMtpCoolerPack(packNumber, bloodGroup), [packNumber, bloodGroup]);
  const pedDose = useMemo(
    () => calculatePediatricTransfusionDose({ weightKg: pedWeight, component: pedComponent }),
    [pedWeight, pedComponent],
  );

  return (
    <div className="grid-2">
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">
              <Box size={17} color="var(--accent-crimson)" />
              MTP Cooler Pack Planner (1:1:1)
            </h3>
            <p className="card-subtitle">Massive Transfusion Protocol pack composition & calcium alerts</p>
          </div>
        </div>

        <div className="grid-2" style={{ marginBottom: 12 }}>
          <div>
            <label className="form-label">Cooler Pack #</label>
            <input
              type="number"
              min={1}
              max={6}
              className="input"
              value={packNumber}
              onChange={(e) => setPackNumber(Number(e.target.value))}
            />
          </div>
          <div>
            <label className="form-label">Patient ABO/Rh</label>
            <select
              className="select"
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
            >
              {ALL_BLOOD_GROUPS.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ background: 'var(--bg-elevated)', padding: 12, borderRadius: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <strong>Release Group: {mtp.releaseGroup}</strong>
            <span className="badge badge-crimson">
              {mtp.pack.prbcUnits} PRBC : {mtp.pack.ffpUnits} FFP : {mtp.pack.plateletApheresisUnits} PLT
            </span>
          </div>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: 'var(--text-secondary)' }}>
            {mtp.checkpoints.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">
              <Baby size={17} color="var(--accent-cyan)" />
              Pediatric Transfusion Dosing
            </h3>
            <p className="card-subtitle">Weight-based aliquot volume & safe infusion rate</p>
          </div>
        </div>

        <div className="grid-2" style={{ marginBottom: 12 }}>
          <div>
            <label className="form-label">Patient Weight (kg)</label>
            <input
              type="number"
              min={2}
              max={80}
              className="input"
              value={pedWeight}
              onChange={(e) => setPedWeight(Number(e.target.value))}
            />
          </div>
          <div>
            <label className="form-label">Component</label>
            <select
              className="select"
              value={pedComponent}
              onChange={(e) => setPedComponent(e.target.value as BloodComponent)}
            >
              {Object.values(COMPONENT_SPECS).map((c) => (
                <option key={c.component} value={c.component}>{c.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ background: 'var(--bg-elevated)', padding: 12, borderRadius: 8 }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>
            Recommended Dose: {pedDose.recommendedVolumeMl} mL @ {pedDose.infusionRateMlPerHr} mL/hr
          </div>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: 'var(--text-secondary)' }}>
            {pedDose.clinicalGuidance.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
