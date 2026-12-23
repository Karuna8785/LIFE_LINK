import React from 'react';
import {
  Activity,
  BarChart3,
  Droplets,
  FlaskConical,
  HeartPulse,
  LayoutDashboard,
  ShieldCheck,
  Siren,
  Users,
} from 'lucide-react';
import { useLifeLink } from '../../context/LifeLinkContext';
import type { ActiveView } from '../../types';

interface NavEntry {
  id: ActiveView;
  label: string;
  icon: React.ReactNode;
  badge?: number | string;
}

export const Sidebar: React.FC = () => {
  const { activeView, setActiveView, metrics, session, simulationRunning, toggleSimulation } =
    useLifeLink();

  const navItems: NavEntry[] = [
    { id: 'overview', label: 'Command Center', icon: <LayoutDashboard size={17} /> },
    {
      id: 'dispatch',
      label: 'Emergency Dispatch',
      icon: <Siren size={17} />,
      badge: metrics.activeEmergencies > 0 ? metrics.activeEmergencies : undefined,
    },
    { id: 'inventory', label: 'Blood & Cold Chain', icon: <Droplets size={17} /> },
    { id: 'donors', label: 'Donor Network', icon: <Users size={17} /> },
    {
      id: 'organs',
      label: 'Organ & HLA Exchange',
      icon: <HeartPulse size={17} />,
      badge: metrics.activeOrganOffers > 0 ? metrics.activeOrganOffers : undefined,
    },
    { id: 'compatibility', label: 'Compatibility Lab', icon: <FlaskConical size={17} /> },
    { id: 'analytics', label: 'Regional Analytics', icon: <BarChart3 size={17} /> },
    { id: 'audit', label: 'Clinical Audit Trail', icon: <ShieldCheck size={17} /> },
  ];

  return (
    <aside className="sidebar" aria-label="Primary Navigation">
      <div className="sidebar-brand">
        <div className="brand-logo">
          <Activity size={20} />
        </div>
        <div>
          <div className="brand-title">LIFE_LINK</div>
          <div className="brand-sub">Clinical Coordination OS</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`nav-item ${activeView === item.id ? 'active' : ''}`}
            onClick={() => setActiveView(item.id)}
          >
            <span className="nav-item-left">
              {item.icon}
              <span>{item.label}</span>
            </span>
            {item.badge !== undefined && <span className="badge badge-crimson">{item.badge}</span>}
          </button>
        ))}
      </nav>

      <div className="card" style={{ padding: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-secondary)' }}>
            LIVE TELEMETRY
          </span>
          <span className={`live-dot ${simulationRunning ? '' : 'paused'}`} />
        </div>
        <button
          type="button"
          className="btn btn-sm"
          style={{ width: '100%' }}
          onClick={toggleSimulation}
        >
          {simulationRunning ? 'Pause Live Feed' : 'Resume Live Feed'}
        </button>
        <div style={{ marginTop: 10, fontSize: 11.5, color: 'var(--text-muted)' }}>
          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{session.displayName}</div>
          <div>{session.role.replace(/_/g, ' ')}</div>
        </div>
      </div>
    </aside>
  );
};
