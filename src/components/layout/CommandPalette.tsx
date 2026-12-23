import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useLifeLink } from '../../context/LifeLinkContext';
import type { ActiveView } from '../../types';

const COMMANDS: Array<{ id: string; label: string; hint: string; view?: ActiveView; action?: 'SOS' }> = [
  { id: 'cmd-overview', label: 'Go to Command Center', hint: 'Overview & live map', view: 'overview' },
  { id: 'cmd-dispatch', label: 'Go to Emergency Dispatch', hint: 'SOS queue & ambulances', view: 'dispatch' },
  { id: 'cmd-inventory', label: 'Go to Blood & Cold Chain', hint: 'FEFO lots & sensors', view: 'inventory' },
  { id: 'cmd-donors', label: 'Go to Donor Network', hint: 'Eligibility & drives', view: 'donors' },
  { id: 'cmd-organs', label: 'Go to Organ & HLA Exchange', hint: 'Waitlist & ischemia', view: 'organs' },
  { id: 'cmd-compat', label: 'Go to Compatibility Lab', hint: 'ABO/Rh matrix', view: 'compatibility' },
  { id: 'cmd-analytics', label: 'Go to Regional Analytics', hint: 'Supply-demand charts', view: 'analytics' },
  { id: 'cmd-audit', label: 'Go to Clinical Audit Trail', hint: 'Hash-chained ledger', view: 'audit' },
  { id: 'cmd-sos', label: 'Raise New Emergency SOS', hint: 'Open triage & dispatch modal', action: 'SOS' },
];

export const CommandPalette: React.FC = () => {
  const { commandPaletteOpen, setCommandPaletteOpen, setActiveView, setSosModalOpen } = useLifeLink();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COMMANDS;
    return COMMANDS.filter(
      (c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q),
    );
  }, [query]);

  if (!commandPaletteOpen) return null;

  return (
    <div className="modal-backdrop" onClick={() => setCommandPaletteOpen(false)}>
      <div className="modal-card" style={{ maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <Search size={17} color="var(--text-muted)" />
          <input
            autoFocus
            className="input"
            placeholder="Jump to module or trigger action..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setCommandPaletteOpen(false)}
            aria-label="Close command palette"
          >
            <X size={15} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {filtered.map((cmd) => (
            <button
              key={cmd.id}
              type="button"
              className="nav-item"
              onClick={() => {
                if (cmd.view) setActiveView(cmd.view);
                if (cmd.action === 'SOS') setSosModalOpen(true);
                setCommandPaletteOpen(false);
                setQuery('');
              }}
            >
              <span>{cmd.label}</span>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{cmd.hint}</span>
            </button>
          ))}
          {filtered.length === 0 && (
            <div style={{ padding: 16, textAlign: 'center', color: 'var(--text-muted)' }}>
              No matching commands found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
