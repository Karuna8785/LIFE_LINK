import React, { useMemo } from 'react';
import { Radio } from 'lucide-react';
import { useLifeLink } from '../../context/LifeLinkContext';
import { generateRegionalBroadcasts } from '../../engine/emergencyBroadcast';

export const BroadcastTicker: React.FC = () => {
  const { emergencies, hospitals } = useLifeLink();

  const bulletins = useMemo(
    () => generateRegionalBroadcasts(emergencies, hospitals),
    [emergencies, hospitals],
  );

  if (bulletins.length === 0) return null;

  return (
    <div
      className="card"
      style={{
        padding: '10px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        background: 'var(--bg-elevated)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <span className="badge badge-crimson">
          <Radio size={12} />
          LIVE DISPATCH BULLETIN
        </span>
        <span style={{ fontSize: 13, fontWeight: 600 }}>{bulletins[0].headline}</span>
      </div>
      <span className="badge badge-neutral">{bulletins.length} active alert(s)</span>
    </div>
  );
};
