import React, { useState } from 'react';
import { CheckCircle2, Navigation, Siren, Truck } from 'lucide-react';
import { useLifeLink } from '../../context/LifeLinkContext';
import { useEmergencyDispatch } from '../../hooks';
import { AmbulanceTracker } from './AmbulanceTracker';
import { MtpProtocolPanel } from './MtpProtocolPanel';
import { TriageCalculator } from './TriageCalculator';

export const EmergencyBoard: React.FC = () => {
  const { emergencies, setSosModalOpen } = useLifeLink();
  const [selectedId, setSelectedId] = useState<string>(emergencies[0]?.id ?? 'EMG-01');
  const selectedEmergency = emergencies.find((e) => e.id === selectedId) ?? emergencies[0] ?? null;
  const { routeCandidates, dispatchEmergency, markEmergencyDelivered } =
    useEmergencyDispatch(selectedEmergency);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="grid-2-1">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                <Siren size={17} color="var(--accent-crimson)" />
                Active Emergency Requests
              </h3>
              <p className="card-subtitle">Select a ticket to inspect optimal source blood banks & routing</p>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setSosModalOpen(true)}>
              + New SOS
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {emergencies.map((emg) => {
              const active = emg.id === selectedEmergency?.id;
              return (
                <div
                  key={emg.id}
                  onClick={() => setSelectedId(emg.id)}
                  style={{
                    padding: 13,
                    borderRadius: 'var(--radius-md)',
                    border: active
                      ? '1px solid var(--accent-crimson)'
                      : '1px solid var(--border-subtle)',
                    background: active ? 'var(--bg-elevated)' : 'transparent',
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span className="mono" style={{ fontWeight: 700 }}>{emg.ticketCode}</span>
                      <span className="blood-pill">{emg.bloodGroup}</span>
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
                      {emg.massiveTransfusion && (
                        <span className="badge badge-violet">MTP</span>
                      )}
                    </div>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{emg.hospitalName}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {emg.diagnosis} • {emg.unitsRequested}u {emg.component.replace(/_/g, ' ')}
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                    <span className="badge badge-neutral">{emg.status}</span>
                    {emg.status === 'OPEN' && (
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={(e) => {
                          e.stopPropagation();
                          dispatchEmergency(emg.id);
                        }}
                      >
                        <Truck size={13} />
                        Dispatch
                      </button>
                    )}
                    {(emg.status === 'IN_TRANSIT' || emg.status === 'DISPATCHED') && (
                      <button
                        type="button"
                        className="btn btn-sm btn-emerald"
                        onClick={(e) => {
                          e.stopPropagation();
                          markEmergencyDelivered(emg.id);
                        }}
                      >
                        <CheckCircle2 size={13} />
                        Confirm Delivery
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                <Navigation size={17} color="var(--accent-cyan)" />
                Optimal Source Ranking
              </h3>
              <p className="card-subtitle">
                {selectedEmergency ? `Routing for ${selectedEmergency.ticketCode}` : 'Select an SOS ticket'}
              </p>
            </div>
          </div>

          {routeCandidates.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', padding: 16 }}>
              No compatible external stock routes found.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {routeCandidates.slice(0, 4).map((rc) => (
                <div
                  key={rc.sourceHospitalId}
                  style={{
                    padding: 12,
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <strong style={{ fontSize: 13 }}>{rc.sourceHospitalName}</strong>
                    <span className="badge badge-cyan mono">Score {rc.compositeScore}</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>
                    {rc.availableUnits}u compatible • {rc.distanceKm} km • ETA{' '}
                    <strong>{rc.estimatedEtaMin} min</strong> ({rc.recommendedVehicle.replace(/_/g, ' ')})
                  </div>
                  {selectedEmergency && selectedEmergency.status === 'OPEN' && (
                    <button
                      type="button"
                      className="btn btn-sm btn-cyan"
                      onClick={() => dispatchEmergency(selectedEmergency.id, rc.sourceHospitalId)}
                    >
                      Dispatch from this Hub
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid-2">
        <AmbulanceTracker />
        <TriageCalculator />
      </div>

      <MtpProtocolPanel />
    </div>
  );
};
