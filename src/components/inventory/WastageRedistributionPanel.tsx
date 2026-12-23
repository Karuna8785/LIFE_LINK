import React, { useMemo } from 'react';
import { ArrowRightLeft } from 'lucide-react';
import { useLifeLink } from '../../context/LifeLinkContext';
import { generateWastageRedistributionPlan } from '../../engine/wastageOptimizer';

export const WastageRedistributionPanel: React.FC = () => {
  const { batches, hospitals, pushToast, logAudit } = useLifeLink();

  const plan = useMemo(
    () => generateWastageRedistributionPlan(batches, hospitals),
    [batches, hospitals],
  );

  const approveTransfer = (lotNumber: string, toHospitalName: string) => {
    logAudit(
      'INVENTORY_ALLOCATION',
      'INFO',
      'APPROVE_FEFO_TRANSFER',
      lotNumber,
      `Scheduled near-expiry redistribution of lot ${lotNumber} to ${toHospitalName}.`,
    );
    pushToast({
      title: 'Redistribution Scheduled',
      message: `Lot ${lotNumber} queued for transfer to ${toHospitalName}.`,
      type: 'success',
    });
  };

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">
            <ArrowRightLeft size={17} color="var(--accent-amber)" />
            Zero-Wastage Cross-Facility Redistribution
          </h3>
          <p className="card-subtitle">
            Automated FEFO transfer recommendations for units expiring within 96 hours
          </p>
        </div>
        <span className="badge badge-amber">{plan.length} Recommendations</span>
      </div>

      {plan.length === 0 ? (
        <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>
          No near-expiry redistribution transfers needed at this time.
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Lot</th>
                <th>Blood</th>
                <th>From</th>
                <th>To (High-Demand)</th>
                <th>Remaining</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {plan.slice(0, 6).map((item) => (
                <tr key={item.id}>
                  <td className="mono">{item.lotNumber}</td>
                  <td><span className="blood-pill">{item.bloodGroup}</span> {item.units}u</td>
                  <td style={{ fontSize: 12.5 }}>{item.fromHospitalName}</td>
                  <td style={{ fontSize: 12.5 }}>{item.toHospitalName} ({item.distanceKm} km)</td>
                  <td className="mono">{item.hoursRemaining}h</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-sm btn-cyan"
                      onClick={() => approveTransfer(item.lotNumber, item.toHospitalName)}
                    >
                      Approve Transfer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
