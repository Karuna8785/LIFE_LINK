import React from 'react';
import { CheckCircle2, Thermometer } from 'lucide-react';
import { useLifeLink } from '../../context/LifeLinkContext';
import { useInventoryAlerts } from '../../hooks';

export const ColdChainMonitor: React.FC = () => {
  const { acknowledgeSensorAlert } = useLifeLink();
  const { sensorAlerts } = useInventoryAlerts();

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">
            <Thermometer size={17} color="var(--accent-cyan)" />
            Cold-Chain Excursion & Telemetry Alerts
          </h3>
          <p className="card-subtitle">Automated monitoring for 2–6°C PRBC, 20–24°C Platelet & -18°C FFP units</p>
        </div>
        <span className={`badge ${sensorAlerts.length === 0 ? 'badge-emerald' : 'badge-crimson'}`}>
          {sensorAlerts.length === 0 ? 'All Sensors Nominal' : `${sensorAlerts.length} Active Alert(s)`}
        </span>
      </div>

      {sensorAlerts.length === 0 ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--accent-emerald)', fontSize: 13 }}>
          <CheckCircle2 size={16} />
          <span>100% of cold-storage vaults are within calibrated clinical temperature bands.</span>
        </div>
      ) : (
        <div className="grid-2">
          {sensorAlerts.map(({ hospitalId, hospitalName, sensor }) => (
            <div
              key={sensor.id}
              style={{
                padding: 12,
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-elevated)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: 13 }}>{hospitalName}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  {sensor.unitName} • Reading:{' '}
                  <strong style={{ color: 'var(--accent-crimson)' }}>{sensor.currentTempC}°C</strong>{' '}
                  (Target {sensor.targetMinC} to {sensor.targetMaxC}°C)
                </div>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-emerald"
                onClick={() => acknowledgeSensorAlert(hospitalId, sensor.id)}
              >
                Recalibrate
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
