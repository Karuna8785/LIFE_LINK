import React from 'react';
import { TrendingUp } from 'lucide-react';
import { useLifeLink } from '../../context/LifeLinkContext';

export const LiveSupplyChart: React.FC = () => {
  const { history } = useLifeLink();

  const maxVal = Math.max(...history.map((h) => Math.max(h.supplyUnits, h.demandUnits))) + 20;
  const width = 460;
  const height = 185;
  const padX = 34;
  const padY = 20;

  const toPoints = (getter: (p: (typeof history)[number]) => number) =>
    history
      .map((pt, i) => {
        const x = padX + (i / (history.length - 1)) * (width - padX * 2);
        const y = height - padY - (getter(pt) / maxVal) * (height - padY * 2);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">
            <TrendingUp size={17} color="var(--accent-emerald)" />
            24h Supply vs Demand Curve
          </h3>
          <p className="card-subtitle">Regional blood unit availability vs emergency requests</p>
        </div>
        <div style={{ display: 'flex', gap: 10, fontSize: 11.5 }}>
          <span style={{ color: 'var(--accent-emerald)' }}>● Supply</span>
          <span style={{ color: 'var(--accent-crimson)' }}>● Demand</span>
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto' }}>
        {[0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = height - padY - ratio * (height - padY * 2);
          return (
            <line
              key={ratio}
              x1={padX}
              y1={y}
              x2={width - padX}
              y2={y}
              stroke="rgba(148,163,184,0.12)"
            />
          );
        })}

        <polyline
          fill="none"
          stroke="#10b981"
          strokeWidth={2.5}
          points={toPoints((p) => p.supplyUnits)}
        />
        <polyline
          fill="none"
          stroke="#ef4444"
          strokeWidth={2.5}
          points={toPoints((p) => p.demandUnits)}
        />

        {history.map((pt, i) => {
          const x = padX + (i / (history.length - 1)) * (width - padX * 2);
          return (
            <text
              key={pt.label}
              x={x}
              y={height - 4}
              textAnchor="middle"
              fill="var(--text-muted)"
              fontSize={10}
            >
              {pt.label}
            </text>
          );
        })}
      </svg>
    </div>
  );
};
