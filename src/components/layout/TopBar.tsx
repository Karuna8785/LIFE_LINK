import React from 'react';
import { Bell, Command, Moon, PlusCircle, Sun } from 'lucide-react';
import { useLifeLink } from '../../context/LifeLinkContext';
import type { ActiveView } from '../../types';

const VIEW_TITLES: Record<ActiveView, { title: string; subtitle: string }> = {
  overview: {
    title: 'Regional Command Center',
    subtitle: 'Real-time blood supply, trauma dispatch & cold-chain telemetry',
  },
  dispatch: {
    title: 'Emergency SOS & Triage Dispatch',
    subtitle: 'ATLS shock-index scoring, FEFO allocation & courier routing',
  },
  inventory: {
    title: 'Blood Inventory & Cold-Chain Monitor',
    subtitle: 'Lot-level FEFO tracking, expiry alerts & IoT temperature compliance',
  },
  donors: {
    title: 'Verified Donor Network & Drives',
    subtitle: 'Donor directory, clinical deferral screening & campaign scheduling',
  },
  organs: {
    title: 'Organ Procurement & HLA Exchange',
    subtitle: '6-locus HLA matching, PRA adjustment & cold-ischemia countdowns',
  },
  compatibility: {
    title: 'Clinical Compatibility Lab',
    subtitle: 'ABO/Rh matrix across RBC, Whole Blood, Platelets, FFP & Cryo',
  },
  analytics: {
    title: 'Regional Analytics & Forecasting',
    subtitle: 'Supply-demand curves, wastage trends & facility response SLAs',
  },
  audit: {
    title: 'Immutable Clinical Audit Trail',
    subtitle: 'Hash-chained event ledger with tamper-verification & JSON export',
  },
};

export const TopBar: React.FC = () => {
  const {
    activeView,
    theme,
    toggleTheme,
    setSosModalOpen,
    setCommandPaletteOpen,
    metrics,
  } = useLifeLink();

  const meta = VIEW_TITLES[activeView];

  return (
    <header className="topbar">
      <div className="topbar-left">
        <div>
          <div style={{ fontSize: 16, fontWeight: 700 }}>{meta.title}</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{meta.subtitle}</div>
        </div>
      </div>

      <div className="topbar-right">
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => setCommandPaletteOpen(true)}
          title="Open Command Palette (Ctrl+K)"
        >
          <Command size={14} />
          <span>Quick Jump</span>
          <span className="badge badge-neutral mono">Ctrl+K</span>
        </button>

        <div className="badge badge-emerald" title="Cold-Chain Sensor Compliance">
          <Bell size={13} />
          <span>Cold Chain {metrics.coldChainCompliancePct}%</span>
        </div>

        <button
          type="button"
          className="btn btn-sm"
          onClick={toggleTheme}
          aria-label="Toggle color theme"
        >
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setSosModalOpen(true)}
        >
          <PlusCircle size={15} />
          <span>Raise SOS</span>
        </button>
      </div>
    </header>
  );
};
