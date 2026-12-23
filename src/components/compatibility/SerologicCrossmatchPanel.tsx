import React, { useMemo, useState } from 'react';
import { Microscope } from 'lucide-react';
import { ALL_BLOOD_GROUPS } from '../../engine';
import { runSerologicCrossmatch, type MinorAntigen } from '../../engine/crossmatchSimulator';
import type { BloodGroup } from '../../types';

const MINOR_ANTIGENS: MinorAntigen[] = ['K', 'Fya', 'Jka', 'E', 'c'];

export const SerologicCrossmatchPanel: React.FC = () => {
  const [donorGroup, setDonorGroup] = useState<BloodGroup>('O-');
  const [recipientGroup, setRecipientGroup] = useState<BloodGroup>('A+');
  const [iatPositive, setIatPositive] = useState(false);
  const [recipientAb, setRecipientAb] = useState<MinorAntigen[]>([]);
  const [donorAg, setDonorAg] = useState<MinorAntigen[]>(['K']);

  const result = useMemo(
    () =>
      runSerologicCrossmatch({
        donorGroup,
        recipientGroup,
        recipientAntibodies: recipientAb,
        donorPositiveAntigens: donorAg,
        iatScreenPositive: iatPositive,
      }),
    [donorGroup, recipientGroup, recipientAb, donorAg, iatPositive],
  );

  const toggle = (list: MinorAntigen[], setList: (v: MinorAntigen[]) => void, item: MinorAntigen) => {
    setList(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">
            <Microscope size={17} color="var(--accent-violet)" />
            Serologic & Electronic Crossmatch Simulator
          </h3>
          <p className="card-subtitle">Minor antigen phenotyping (Kell, Duffy, Kidd, RhCE) & IAT screening</p>
        </div>
        <span className={`badge ${result.clearedForIssue ? 'badge-emerald' : 'badge-crimson'}`}>
          {result.clearedForIssue ? 'CLEARED FOR ISSUE' : 'HOLD / AHG REQUIRED'}
        </span>
      </div>

      <div className="grid-3" style={{ marginBottom: 12 }}>
        <div>
          <label className="form-label">Donor Group</label>
          <select className="select" value={donorGroup} onChange={(e) => setDonorGroup(e.target.value as BloodGroup)}>
            {ALL_BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
        <div>
          <label className="form-label">Recipient Group</label>
          <select className="select" value={recipientGroup} onChange={(e) => setRecipientGroup(e.target.value as BloodGroup)}>
            {ALL_BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: 6 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
            <input type="checkbox" checked={iatPositive} onChange={(e) => setIatPositive(e.target.checked)} />
            IAT Antibody Screen Positive
          </label>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 12 }}>
        <div>
          <div className="form-label">Recipient Alloantibodies</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {MINOR_ANTIGENS.map((ag) => (
              <button
                key={`rec-${ag}`}
                type="button"
                className={`btn btn-sm ${recipientAb.includes(ag) ? 'btn-primary' : ''}`}
                onClick={() => toggle(recipientAb, setRecipientAb, ag)}
              >
                anti-{ag}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="form-label">Donor Unit Phenotype (+)</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {MINOR_ANTIGENS.map((ag) => (
              <button
                key={`don-${ag}`}
                type="button"
                className={`btn btn-sm ${donorAg.includes(ag) ? 'btn-cyan' : ''}`}
                onClick={() => toggle(donorAg, setDonorAg, ag)}
              >
                {ag}+
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ background: 'var(--bg-elevated)', padding: 12, borderRadius: 8, fontSize: 13 }}>
        {result.summary}
      </div>
    </div>
  );
};
