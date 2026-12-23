import React, { useState } from 'react';
import { PhoneCall, Radar } from 'lucide-react';
import { useLifeLink } from '../../context/LifeLinkContext';
import { ALL_BLOOD_GROUPS } from '../../engine';
import { useDonorMatching } from '../../hooks';
import type { BloodGroup } from '../../types';

export const DonorMatchFinder: React.FC = () => {
  const { hospitals, pushToast, logAudit } = useLifeLink();
  const [targetGroup, setTargetGroup] = useState<BloodGroup>('O-');
  const [targetHospitalId, setTargetHospitalId] = useState(hospitals[0]?.id ?? 'HOSP-01');

  const hospital = hospitals.find((h) => h.id === targetHospitalId) ?? hospitals[0];
  const matches = useDonorMatching(targetGroup, hospital?.latitude, hospital?.longitude);

  const pingDonor = (donorId: string, donorName: string, etaMin: number) => {
    logAudit(
      'DONOR_SCREENING',
      'INFO',
      'RAPID_DONOR_ALERT',
      donorId,
      `Dispatched urgent SMS/Push alert to ${donorName} for ${targetGroup} at ${hospital?.name} (ETA ${etaMin}m).`,
    );
    pushToast({
      title: 'Rapid Donor Alert Sent',
      message: `${donorName} notified for ${targetGroup} (${etaMin} min away).`,
      type: 'success',
    });
  };

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">
            <Radar size={17} color="var(--accent-crimson)" />
            Rapid-Response Geospatial Donor Matcher
          </h3>
          <p className="card-subtitle">
            Ranks nearby eligible emergency-opt-in donors by compatibility & travel ETA
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <select
            className="select"
            style={{ width: 95 }}
            value={targetGroup}
            onChange={(e) => setTargetGroup(e.target.value as BloodGroup)}
          >
            {ALL_BLOOD_GROUPS.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
          <select
            className="select"
            style={{ width: 180 }}
            value={targetHospitalId}
            onChange={(e) => setTargetHospitalId(e.target.value)}
          >
            {hospitals.map((h) => (
              <option key={h.id} value={h.id}>{h.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid-3">
        {matches.slice(0, 6).map((m) => (
          <div
            key={m.donor.id}
            style={{
              padding: 12,
              borderRadius: 'var(--radius-md)',
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: 13 }}>{m.donor.fullName}</strong>
              <span className="blood-pill">{m.donor.bloodGroup}</span>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              {m.distanceKm} km away • Est. {m.estimatedArrivalMin} min • Score {m.matchScore}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
              <span className="badge badge-cyan">{m.compatibilityGrade}</span>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => pingDonor(m.donor.id, m.donor.fullName, m.estimatedArrivalMin)}
              >
                <PhoneCall size={12} />
                Alert Donor
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
