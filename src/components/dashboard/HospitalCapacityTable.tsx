import React from 'react';
import { Building2 } from 'lucide-react';
import { useLifeLink } from '../../context/LifeLinkContext';

export const HospitalCapacityTable: React.FC = () => {
  const { hospitals } = useLifeLink();

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">
            <Building2 size={17} color="var(--accent-cyan)" />
            Network Facility Readiness & Bed Capacity
          </h3>
          <p className="card-subtitle">Live ICU, ER bay, operating room & helipad availability</p>
        </div>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Facility</th>
              <th>Type</th>
              <th>ICU Ready</th>
              <th>ER Bays</th>
              <th>OR Ready</th>
              <th>Helipad</th>
              <th>Avg SLA</th>
            </tr>
          </thead>
          <tbody>
            {hospitals.map((h) => (
              <tr key={h.id}>
                <td>
                  <div style={{ fontWeight: 600 }}>{h.name}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{h.city} • {h.code}</div>
                </td>
                <td><span className="badge badge-neutral">{h.type.replace(/_/g, ' ')}</span></td>
                <td className="mono">{h.capacity.icuBedsAvailable}/{h.capacity.icuBedsTotal}</td>
                <td className="mono">{h.capacity.erBaysAvailable}/{h.capacity.erBaysTotal}</td>
                <td className="mono">{h.capacity.operatingRoomsReady}</td>
                <td>
                  <span className={`badge ${h.hasHelipad ? 'badge-emerald' : 'badge-neutral'}`}>
                    {h.hasHelipad ? 'YES' : 'NO'}
                  </span>
                </td>
                <td className="mono">{h.responseTimeAvgMin}m</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
