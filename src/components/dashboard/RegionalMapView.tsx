import React, { useMemo, useState } from 'react';
import { MapPin, Navigation, Thermometer } from 'lucide-react';
import { useLifeLink } from '../../context/LifeLinkContext';

export const RegionalMapView: React.FC = () => {
  const { hospitals, ambulances, emergencies } = useLifeLink();
  const [selectedHospitalId, setSelectedHospitalId] = useState<string>(hospitals[0]?.id ?? 'HOSP-01');

  const bounds = useMemo(() => {
    const lats = hospitals.map((h) => h.latitude);
    const lons = hospitals.map((h) => h.longitude);
    const minLat = Math.min(...lats) - 0.04;
    const maxLat = Math.max(...lats) + 0.04;
    const minLon = Math.min(...lons) - 0.06;
    const maxLon = Math.max(...lons) + 0.06;
    return { minLat, maxLat, minLon, maxLon };
  }, [hospitals]);

  const project = (lat: number, lon: number) => {
    const x = ((lon - bounds.minLon) / (bounds.maxLon - bounds.minLon)) * 560 + 40;
    const y = (1 - (lat - bounds.minLat) / (bounds.maxLat - bounds.minLat)) * 250 + 30;
    return { x, y };
  };

  const selectedHospital = hospitals.find((h) => h.id === selectedHospitalId) ?? hospitals[0];

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">
            <Navigation size={17} color="var(--accent-cyan)" />
            Live Regional Coordination Mesh
          </h3>
          <p className="card-subtitle">
            Click any trauma center or blood bank to inspect ICU capacity & cold-chain sensors
          </p>
        </div>
        <span className="badge badge-cyan">
          {ambulances.filter((a) => a.status !== 'AVAILABLE').length} Active Couriers
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 14, alignItems: 'stretch' }}>
        <div
          style={{
            background: 'var(--bg-elevated)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-subtle)',
            overflow: 'hidden',
          }}
        >
          <svg viewBox="0 0 640 310" style={{ width: '100%', height: 'auto', display: 'block' }}>
            {/* Subtle coordinate grid */}
            {[60, 120, 180, 240].map((y) => (
              <line
                key={`gy-${y}`}
                x1={0}
                y1={y}
                x2={640}
                y2={y}
                stroke="rgba(148,163,184,0.08)"
                strokeDasharray="4 4"
              />
            ))}
            {[120, 240, 360, 480].map((x) => (
              <line
                key={`gx-${x}`}
                x1={x}
                y1={0}
                x2={x}
                y2={310}
                stroke="rgba(148,163,184,0.08)"
                strokeDasharray="4 4"
              />
            ))}

            {/* Active dispatch route lines */}
            {ambulances
              .filter((a) => a.destinationHospitalId)
              .map((amb) => {
                const origin = hospitals.find((h) => h.id === amb.originHospitalId);
                const dest = hospitals.find((h) => h.id === amb.destinationHospitalId);
                if (!origin || !dest) return null;
                const p1 = project(origin.latitude, origin.longitude);
                const p2 = project(dest.latitude, dest.longitude);
                return (
                  <line
                    key={`route-${amb.id}`}
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke="#ef4444"
                    strokeWidth={2}
                    strokeDasharray="6 4"
                    opacity={0.75}
                  />
                );
              })}

            {/* Hospital nodes */}
            {hospitals.map((h) => {
              const { x, y } = project(h.latitude, h.longitude);
              const isSelected = h.id === selectedHospitalId;
              const hasOpenSos = emergencies.some(
                (e) => e.hospitalId === h.id && e.status !== 'DELIVERED' && e.status !== 'RESOLVED',
              );
              const color =
                h.type === 'BLOOD_BANK'
                  ? '#06b6d4'
                  : h.type === 'TRANSPLANT_CENTER'
                    ? '#8b5cf6'
                    : '#ef4444';

              return (
                <g
                  key={h.id}
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSelectedHospitalId(h.id)}
                >
                  {hasOpenSos && (
                    <circle
                      cx={x}
                      cy={y}
                      r={14}
                      fill="none"
                      stroke="#ef4444"
                      strokeWidth={2}
                      className="pulse-marker"
                    />
                  )}
                  <circle
                    cx={x}
                    cy={y}
                    r={isSelected ? 9 : 6.5}
                    fill={color}
                    stroke={isSelected ? '#ffffff' : 'rgba(15,23,42,0.8)'}
                    strokeWidth={isSelected ? 2.5 : 1.5}
                  />
                  <text
                    x={x}
                    y={y - 12}
                    textAnchor="middle"
                    fill="var(--text-secondary)"
                    fontSize={10}
                    fontWeight={isSelected ? 700 : 500}
                  >
                    {h.code}
                  </text>
                </g>
              );
            })}

            {/* Moving ambulance markers */}
            {ambulances
              .filter((a) => a.status !== 'AVAILABLE')
              .map((amb) => {
                const { x, y } = project(amb.latitude, amb.longitude);
                return (
                  <g key={amb.id}>
                    <rect
                      x={x - 5}
                      y={y - 5}
                      width={10}
                      height={10}
                      rx={2}
                      fill="#10b981"
                      stroke="#fff"
                      strokeWidth={1.5}
                    />
                  </g>
                );
              })}
          </svg>
        </div>

        {selectedHospital && (
          <div
            style={{
              background: 'var(--bg-elevated)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              padding: 14,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{selectedHospital.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <MapPin size={12} />
                  {selectedHospital.city} • {selectedHospital.type.replace(/_/g, ' ')}
                </div>
              </div>
              <span className="badge badge-neutral mono">{selectedHospital.code}</span>
            </div>

            <div className="grid-2" style={{ gap: 8 }}>
              <div style={{ padding: 8, background: 'var(--bg-surface)', borderRadius: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>ICU Beds Ready</div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>
                  {selectedHospital.capacity.icuBedsAvailable}/{selectedHospital.capacity.icuBedsTotal}
                </div>
              </div>
              <div style={{ padding: 8, background: 'var(--bg-surface)', borderRadius: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Avg Response</div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>
                  {selectedHospital.responseTimeAvgMin} min
                </div>
              </div>
            </div>

            <div>
              <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>
                Cold-Chain Sensors
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {selectedHospital.sensors.map((s) => (
                  <div
                    key={s.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: 12,
                      padding: '6px 8px',
                      background: 'var(--bg-surface)',
                      borderRadius: 6,
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <Thermometer size={13} />
                      {s.unitName}
                    </span>
                    <span
                      className={`badge ${
                        s.status === 'NOMINAL'
                          ? 'badge-emerald'
                          : s.status === 'WARNING'
                            ? 'badge-amber'
                            : 'badge-crimson'
                      } mono`}
                    >
                      {s.currentTempC}°C
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {selectedHospital.criticalShortages.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 11.5, color: 'var(--accent-crimson)', fontWeight: 600 }}>
                  Shortages:
                </span>
                {selectedHospital.criticalShortages.map((g) => (
                  <span key={g} className="blood-pill">
                    {g}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
