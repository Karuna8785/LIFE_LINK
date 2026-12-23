import React, { useMemo, useState } from 'react';
import { CheckCircle } from 'lucide-react';
import { evaluateUnitQualityControl } from '../../engine/qualityControl';

export const BatchQualityPanel: React.FC = () => {
  const [bagSealIntact, setBagSealIntact] = useState(true);
  const [noHemolysis, setNoHemolysis] = useState(true);
  const [noClots, setNoClots] = useState(true);
  const [labelMatches, setLabelMatches] = useState(true);
  const [isPlatelet, setIsPlatelet] = useState(false);
  const [swirling, setSwirling] = useState(true);

  const qc = useMemo(
    () =>
      evaluateUnitQualityControl({
        bagSealIntact,
        noHemolysisObserved: noHemolysis,
        noClotsOrParticulates: noClots,
        labelMatchesAboRh: labelMatches,
        isPlateletUnit: isPlatelet,
        swirlingPresentForPlatelets: swirling,
      }),
    [bagSealIntact, noHemolysis, noClots, labelMatches, isPlatelet, swirling],
  );

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">
            <CheckCircle size={17} color="var(--accent-emerald)" />
            Visual & ISBT-128 Unit Quality Control
          </h3>
          <p className="card-subtitle">Pre-issue physical inspection & quarantine disposition</p>
        </div>
        <span className={`badge ${qc.passed ? 'badge-emerald' : 'badge-crimson'}`}>
          {qc.disposition.replace(/_/g, ' ')} ({qc.score}%)
        </span>
      </div>

      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 12 }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
          <input type="checkbox" checked={bagSealIntact} onChange={(e) => setBagSealIntact(e.target.checked)} />
          Bag Seal Intact
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
          <input type="checkbox" checked={noHemolysis} onChange={(e) => setNoHemolysis(e.target.checked)} />
          No Hemolysis
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
          <input type="checkbox" checked={noClots} onChange={(e) => setNoClots(e.target.checked)} />
          No Clots / Aggregates
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
          <input type="checkbox" checked={labelMatches} onChange={(e) => setLabelMatches(e.target.checked)} />
          ISBT-128 Label Verified
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
          <input type="checkbox" checked={isPlatelet} onChange={(e) => setIsPlatelet(e.target.checked)} />
          Platelet Unit
        </label>
        {isPlatelet && (
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
            <input type="checkbox" checked={swirling} onChange={(e) => setSwirling(e.target.checked)} />
            Swirling Present
          </label>
        )}
      </div>

      {!qc.passed && (
        <ul style={{ margin: 0, paddingLeft: 18, color: 'var(--accent-crimson)', fontSize: 12.5 }}>
          {qc.failedChecks.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      )}
    </div>
  );
};
