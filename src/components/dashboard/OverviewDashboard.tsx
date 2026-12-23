import React from 'react';
import { ArrowRight, Siren } from 'lucide-react';
import { useLifeLink } from '../../context/LifeLinkContext';
import { BloodTypeMatrix } from './BloodTypeMatrix';
import { BroadcastTicker } from './BroadcastTicker';
import { HospitalCapacityTable } from './HospitalCapacityTable';
import { KpiGrid } from './KpiGrid';
import { LiveSupplyChart } from './LiveSupplyChart';
import { RegionalMapView } from './RegionalMapView';

export const OverviewDashboard: React.FC = () => {
  const { emergencies, setActiveView, dispatchEmergency } = useLifeLink();

  const openOrActive = emergencies.slice(0, 4);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <BroadcastTicker />
      <KpiGrid />

      <div className="grid-2-1">
        <RegionalMapView />
        <LiveSupplyChart />
      </div>

      <BloodTypeMatrix />
      <HospitalCapacityTable />

      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">
              <Siren size={17} color="var(--accent-crimson)" />
              Priority Emergency Queue
            </h3>
            <p className="card-subtitle">Active trauma & surgical blood requests across the network</p>
          </div>
          <button type="button" className="btn btn-sm" onClick={() => setActiveView('dispatch')}>
            <span>Open Dispatch Board</span>
            <ArrowRight size={14} />
          </button>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Ticket</th>
                <th>Facility</th>
                <th>Blood</th>
                <th>Severity</th>
                <th>Status</th>
                <th>ETA</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {openOrActive.map((emg) => (
                <tr key={emg.id}>
                  <td className="mono" style={{ fontWeight: 600 }}>
                    {emg.ticketCode}
                  </td>
                  <td>{emg.hospitalName}</td>
                  <td>
                    <span className="blood-pill">{emg.bloodGroup}</span>{' '}
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {emg.unitsRequested}u
                    </span>
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        emg.severity === 'P1_CRITICAL'
                          ? 'badge-crimson'
                          : emg.severity === 'P2_URGENT'
                            ? 'badge-amber'
                            : 'badge-cyan'
                      }`}
                    >
                      {emg.severity}
                    </span>
                  </td>
                  <td>
                    <span className="badge badge-neutral">{emg.status}</span>
                  </td>
                  <td className="mono">{emg.etaMinutes !== null ? `${emg.etaMinutes}m` : '—'}</td>
                  <td>
                    {emg.status === 'OPEN' ? (
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => dispatchEmergency(emg.id)}
                      >
                        Dispatch Now
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => setActiveView('dispatch')}
                      >
                        Inspect
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
