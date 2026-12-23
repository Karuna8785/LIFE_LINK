import React from 'react';
import { Truck } from 'lucide-react';
import { useLifeLink } from '../../context/LifeLinkContext';

export const AmbulanceTracker: React.FC = () => {
  const { ambulances } = useLifeLink();

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">
            <Truck size={17} color="var(--accent-emerald)" />
            Cold-Chain Courier & Medevac Fleet
          </h3>
          <p className="card-subtitle">Live vehicle compartment temperatures & dispatch status</p>
        </div>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Call Sign</th>
              <th>Type</th>
              <th>Status</th>
              <th>Vault Temp</th>
              <th>ETA</th>
            </tr>
          </thead>
          <tbody>
            {ambulances.map((a) => (
              <tr key={a.id}>
                <td className="mono" style={{ fontWeight: 600 }}>{a.callSign}</td>
                <td style={{ fontSize: 12 }}>{a.vehicleType.replace(/_/g, ' ')}</td>
                <td>
                  <span
                    className={`badge ${
                      a.status === 'AVAILABLE' ? 'badge-emerald' : 'badge-amber'
                    }`}
                  >
                    {a.status.replace(/_/g, ' ')}
                  </span>
                </td>
                <td className="mono">{a.compartmentTempC}°C</td>
                <td className="mono">{a.etaMinutes !== null ? `${a.etaMinutes}m` : 'Standby'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
