import React from 'react';
import { Timer } from 'lucide-react';
import { useLifeLink } from '../../context/LifeLinkContext';
import { computeColdIschemiaRemainingHours } from '../../engine';

export const IschemiaTimelinePanel: React.FC = () => {
  const { organOffers } = useLifeLink();

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">
            <Timer size={17} color="var(--accent-violet)" />
            Cold-Ischemia Preservation Windows
          </h3>
          <p className="card-subtitle">Real-time organ viability countdown vs maximum safe preservation limit</p>
        </div>
      </div>

      <div className="grid-3">
        {organOffers.map((offer) => {
          const calc = computeColdIschemiaRemainingHours(offer);
          return (
            <div
              key={offer.id}
              style={{
                padding: 12,
                borderRadius: 8,
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <strong>{offer.organType}</strong>
                <span className="mono" style={{ fontSize: 12 }}>{offer.organCode}</span>
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginBottom: 8 }}>
                Elapsed: {calc.elapsedHours}h / Max: {offer.maxColdIschemiaHours}h
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{
                    width: `${calc.utilizationPct}%`,
                    background: calc.criticalWindow ? 'var(--accent-crimson)' : 'var(--accent-emerald)',
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
