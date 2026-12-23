import React, { useState } from 'react';
import { Snowflake } from 'lucide-react';
import { useLifeLink } from '../../context/LifeLinkContext';
import { locateRarePhenotypeUnits, type RarePhenotype } from '../../engine/rareBloodRegistry';

const PHENOTYPES: RarePhenotype[] = ['BOMBAY_OH', 'RH_NULL', 'DUFFY_NULL', 'KIDD_NULL', 'KELL_NULL'];

export const RareBloodPanel: React.FC = () => {
  const { pushToast, logAudit } = useLifeLink();
  const [selected, setSelected] = useState<RarePhenotype>('BOMBAY_OH');

  const records = locateRarePhenotypeUnits(selected);

  const requestThaw = (id: string, city: string) => {
    logAudit(
      'INVENTORY_ALLOCATION',
      'WARNING',
      'RARE_CRYO_THAW_REQUEST',
      id,
      `Initiated frozen rare-phenotype (${selected}) deglycerolization request at ${city}.`,
    );
    pushToast({
      title: 'Cryo Thaw Requested',
      message: `${selected} deglycerolization initiated at ${city}.`,
      type: 'warning',
    });
  };

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">
            <Snowflake size={17} color="var(--accent-cyan)" />
            National Rare Blood Cryo-Registry
          </h3>
          <p className="card-subtitle">Locate frozen deglycerolized units (Bombay Oh, Rh-null, Duffy-null)</p>
        </div>
        <select
          className="select"
          style={{ width: 170 }}
          value={selected}
          onChange={(e) => setSelected(e.target.value as RarePhenotype)}
        >
          {PHENOTYPES.map((p) => (
            <option key={p} value={p}>{p.replace(/_/g, ' ')}</option>
          ))}
        </select>
      </div>

      <div className="grid-2">
        {records.map((r) => (
          <div
            key={r.id}
            style={{
              padding: 12,
              borderRadius: 8,
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: 13 }}>{r.cryoBankCity}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {r.unitsFrozen} frozen units • Thaw/wash: {r.deglycerolizationHours}h • {r.contactHotLine}
              </div>
            </div>
            <button type="button" className="btn btn-sm btn-cyan" onClick={() => requestThaw(r.id, r.cryoBankCity)}>
              Request Thaw
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
