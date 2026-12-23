import React from 'react';
import { Activity, Clock, Droplets, HeartPulse, ShieldAlert, Users } from 'lucide-react';
import { useLifeLink } from '../../context/LifeLinkContext';

export const KpiGrid: React.FC = () => {
  const { metrics, setActiveView } = useLifeLink();

  const cards = [
    {
      label: 'Available Blood Units',
      value: metrics.totalAvailableUnits,
      foot: `${metrics.criticalShortageCount} blood group(s) in critical reserve`,
      icon: <Droplets size={17} color="var(--accent-crimson)" />,
      onClick: () => setActiveView('inventory'),
    },
    {
      label: 'Active SOS Dispatches',
      value: metrics.activeEmergencies,
      foot: `${metrics.p1CriticalCount} P1-Critical • Avg ETA ${metrics.avgDispatchEtaMin}m`,
      icon: <ShieldAlert size={17} color="var(--accent-amber)" />,
      onClick: () => setActiveView('dispatch'),
    },
    {
      label: 'Verified Eligible Donors',
      value: metrics.eligibleDonorsCount,
      foot: 'Emergency opt-in rapid response pool',
      icon: <Users size={17} color="var(--accent-cyan)" />,
      onClick: () => setActiveView('donors'),
    },
    {
      label: 'Active Organ Offers',
      value: metrics.activeOrganOffers,
      foot: `Cold-chain compliance ${metrics.coldChainCompliancePct}%`,
      icon: <HeartPulse size={17} color="var(--accent-violet)" />,
      onClick: () => setActiveView('organs'),
    },
  ];

  return (
    <section className="grid-4" aria-label="Key Performance Indicators">
      {cards.map((c) => (
        <div
          key={c.label}
          className="kpi-card"
          style={{ cursor: 'pointer' }}
          onClick={c.onClick}
        >
          <div className="kpi-top">
            <span>{c.label}</span>
            {c.icon}
          </div>
          <div className="kpi-value">{c.value}</div>
          <div className="kpi-foot">
            <Activity size={13} />
            <span>{c.foot}</span>
          </div>
        </div>
      ))}
    </section>
  );
};
