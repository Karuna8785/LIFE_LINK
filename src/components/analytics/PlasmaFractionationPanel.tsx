import React, { useMemo, useState } from 'react';
import { FlaskRound } from 'lucide-react';
import { estimatePlasmaFractionationYield } from '../../engine/plasmaFractionation';

export const PlasmaFractionationPanel: React.FC = () => {
  const [unitsPooled, setUnitsPooled] = useState(120);

  const yieldData = useMemo(() => estimatePlasmaFractionationYield(unitsPooled), [unitsPooled]);

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">
            <FlaskRound size={17} color="var(--accent-violet)" />
            Recovered Plasma Fractionation Estimator
          </h3>
          <p className="card-subtitle">Project Albumin, IVIG, Factor VIII & Factor IX yield from pooled FFP</p>
        </div>
        <div style={{ width: 140 }}>
          <input
            type="number"
            min={10}
            max={5000}
            className="input"
            value={unitsPooled}
            onChange={(e) => setUnitsPooled(Number(e.target.value))}
            aria-label="Pooled FFP Units"
          />
        </div>
      </div>

      <div className="grid-4">
        <div style={{ padding: 10, background: 'var(--bg-elevated)', borderRadius: 8 }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Recovered Plasma</div>
          <div style={{ fontWeight: 700, fontSize: 16 }}>{yieldData.recoveredPlasmaLiters} L</div>
        </div>
        <div style={{ padding: 10, background: 'var(--bg-elevated)', borderRadius: 8 }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Albumin Yield</div>
          <div style={{ fontWeight: 700, fontSize: 16 }}>{yieldData.albuminGrams} g</div>
        </div>
        <div style={{ padding: 10, background: 'var(--bg-elevated)', borderRadius: 8 }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>IVIG / Factor VIII</div>
          <div style={{ fontWeight: 700, fontSize: 16 }}>
            {yieldData.ivigGrams}g / {yieldData.factorViiiIu} IU
          </div>
        </div>
        <div style={{ padding: 10, background: 'var(--bg-elevated)', borderRadius: 8 }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Patients Helped</div>
          <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--accent-emerald)' }}>
            ~{yieldData.estimatedPatientsHelped}
          </div>
        </div>
      </div>
    </div>
  );
};
