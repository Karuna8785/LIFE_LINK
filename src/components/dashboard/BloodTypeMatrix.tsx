import React from 'react';
import { Droplets } from 'lucide-react';
import { useLifeLink } from '../../context/LifeLinkContext';

export const BloodTypeMatrix: React.FC = () => {
  const { inventorySummary, allocateFefoUnits } = useLifeLink();

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">
            <Droplets size={17} color="var(--accent-crimson)" />
            ABO/Rh Reserve Matrix
          </h3>
          <p className="card-subtitle">Live stock levels, 48h expiry risk & quick FEFO reservation</p>
        </div>
      </div>

      <div className="grid-4">
        {inventorySummary.map((item) => {
          const badgeCls =
            item.status === 'CRITICAL'
              ? 'badge-crimson'
              : item.status === 'LOW'
                ? 'badge-amber'
                : item.status === 'ADEQUATE'
                  ? 'badge-cyan'
                  : 'badge-emerald';

          return (
            <div
              key={item.bloodGroup}
              style={{
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                padding: 12,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="blood-pill">{item.bloodGroup}</span>
                <span className={`badge ${badgeCls}`}>{item.status}</span>
              </div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>
                {item.availableUnits}{' '}
                <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-muted)' }}>units</span>
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                Reserved: {item.reservedUnits}u • Expiring 48h: {item.expiringWithin48h}u
              </div>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => allocateFefoUnits(item.bloodGroup, 'PACKED_RBC', 1)}
              >
                Reserve 1u FEFO
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
