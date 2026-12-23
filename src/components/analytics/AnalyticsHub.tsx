import React from 'react';
import { BarChart3 } from 'lucide-react';
import { useLifeLink } from '../../context/LifeLinkContext';
import { useInventoryAlerts } from '../../hooks';
import { PbmAppropriatenessPanel } from './PbmAppropriatenessPanel';
import { PlasmaFractionationPanel } from './PlasmaFractionationPanel';
import { ReportExporter } from './ReportExporter';
import { SopPlaybookPanel } from './SopPlaybookPanel';

export const AnalyticsHub: React.FC = () => {
  const { metrics, hospitals } = useLifeLink();
  const { supplyForecast } = useInventoryAlerts();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="grid-4">
        <div className="kpi-card">
          <div className="kpi-top">Fulfillment SLA</div>
          <div className="kpi-value" style={{ color: 'var(--accent-emerald)' }}>
            {metrics.fulfillmentRatePct}%
          </div>
          <div className="kpi-foot">Within 20-min trauma target</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-top">Wastage Rate</div>
          <div className="kpi-value" style={{ color: 'var(--accent-cyan)' }}>
            {metrics.wastageRatePct}%
          </div>
          <div className="kpi-foot">FEFO-optimized expiry control</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-top">Avg Dispatch ETA</div>
          <div className="kpi-value">{metrics.avgDispatchEtaMin} min</div>
          <div className="kpi-foot">Across ground & air medevac</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-top">Cold-Chain Uptime</div>
          <div className="kpi-value">{metrics.coldChainCompliancePct}%</div>
          <div className="kpi-foot">IoT vault telemetry compliance</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <BarChart3 size={17} color="var(--accent-cyan)" />
              Days-of-Supply Burn-Rate Forecast
            </h3>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Blood Group</th>
                  <th>Available</th>
                  <th>Days Remaining</th>
                  <th>Reorder Status</th>
                </tr>
              </thead>
              <tbody>
                {supplyForecast.map((f) => (
                  <tr key={f.bloodGroup}>
                    <td><span className="blood-pill">{f.bloodGroup}</span></td>
                    <td className="mono">{f.availableUnits}u</td>
                    <td className="mono">{f.forecast.daysRemaining}d</td>
                    <td>
                      <span
                        className={`badge ${
                          f.forecast.reorderUrgency === 'IMMEDIATE'
                            ? 'badge-crimson'
                            : f.forecast.reorderUrgency === 'SOON'
                              ? 'badge-amber'
                              : 'badge-emerald'
                        }`}
                      >
                        {f.forecast.reorderUrgency}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Facility Response & ICU Readiness</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {hospitals.map((h) => (
              <div key={h.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 4 }}>
                  <span>{h.name}</span>
                  <span className="mono">{h.responseTimeAvgMin}m avg</span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${Math.min(100, (1 - h.responseTimeAvgMin / 30) * 100)}%`,
                      background: 'var(--accent-cyan)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <PbmAppropriatenessPanel />
      <PlasmaFractionationPanel />
      <SopPlaybookPanel />
      <ReportExporter />
    </div>
  );
};
