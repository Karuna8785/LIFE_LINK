import React, { useMemo, useState } from 'react';
import { Droplets, Plus, Search } from 'lucide-react';
import { useLifeLink } from '../../context/LifeLinkContext';
import { ALL_BLOOD_GROUPS, COMPONENT_SPECS, hoursUntilExpiry } from '../../engine';
import { useInventoryAlerts, usePagination } from '../../hooks';
import type { BloodComponent, BloodGroup } from '../../types';
import { BatchQualityPanel } from './BatchQualityPanel';
import { ColdChainMonitor } from './ColdChainMonitor';
import { RareBloodPanel } from './RareBloodPanel';
import { WastageRedistributionPanel } from './WastageRedistributionPanel';

export const InventoryManager: React.FC = () => {
  const { batches, hospitals, addBloodBatch } = useLifeLink();
  const { expiringSoonBatches } = useInventoryAlerts();

  const [groupFilter, setGroupFilter] = useState<string>('ALL');
  const [componentFilter, setComponentFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');

  // Quick add batch state
  const [newGroup, setNewGroup] = useState<BloodGroup>('O-');
  const [newComponent, setNewComponent] = useState<BloodComponent>('PACKED_RBC');
  const [newUnits, setNewUnits] = useState(4);
  const [newHospitalId, setNewHospitalId] = useState(hospitals[0]?.id ?? 'HOSP-01');

  const filtered = useMemo(() => {
    return batches.filter((b) => {
      if (groupFilter !== 'ALL' && b.bloodGroup !== groupFilter) return false;
      if (componentFilter !== 'ALL' && b.component !== componentFilter) return false;
      if (search && !b.lotNumber.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [batches, groupFilter, componentFilter, search]);

  const { page, totalPages, pagedItems, nextPage, prevPage } = usePagination(filtered, 10);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addBloodBatch({
      bloodGroup: newGroup,
      component: newComponent,
      units: newUnits,
      hospitalId: newHospitalId,
      cmvNegative: true,
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="grid-2-1">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                <Droplets size={17} color="var(--accent-crimson)" />
                Register New Blood Component Lot
              </h3>
              <p className="card-subtitle">Automated shelf-life & cold-storage band assignment</p>
            </div>
          </div>

          <form onSubmit={handleAdd} className="grid-4" style={{ alignItems: 'end' }}>
            <div>
              <label className="form-label">Blood Group</label>
              <select
                className="select"
                value={newGroup}
                onChange={(e) => setNewGroup(e.target.value as BloodGroup)}
              >
                {ALL_BLOOD_GROUPS.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Component</label>
              <select
                className="select"
                value={newComponent}
                onChange={(e) => setNewComponent(e.target.value as BloodComponent)}
              >
                {Object.values(COMPONENT_SPECS).map((c) => (
                  <option key={c.component} value={c.component}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Facility</label>
              <select
                className="select"
                value={newHospitalId}
                onChange={(e) => setNewHospitalId(e.target.value)}
              >
                {hospitals.map((h) => (
                  <option key={h.id} value={h.id}>{h.code}</option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="number"
                min={1}
                max={20}
                className="input"
                value={newUnits}
                onChange={(e) => setNewUnits(Number(e.target.value))}
                aria-label="Units"
              />
              <button type="submit" className="btn btn-primary">
                <Plus size={15} />
                Add
              </button>
            </div>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">FEFO Expiry Watch (&lt;72h)</h3>
            <span className="badge badge-amber">{expiringSoonBatches.length} Lots</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 110, overflowY: 'auto' }}>
            {expiringSoonBatches.slice(0, 5).map((b) => (
              <div
                key={b.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 12.5,
                  padding: '5px 8px',
                  background: 'var(--bg-elevated)',
                  borderRadius: 6,
                }}
              >
                <span className="mono">{b.lotNumber} ({b.bloodGroup})</span>
                <span className="badge badge-amber">{Math.round(hoursUntilExpiry(b.expiresAt))}h left</span>
              </div>
            ))}
            {expiringSoonBatches.length === 0 && (
              <div style={{ color: 'var(--text-muted)', fontSize: 12.5 }}>No lots expiring within 72h.</div>
            )}
          </div>
        </div>
      </div>

      <ColdChainMonitor />
      <BatchQualityPanel />
      <WastageRedistributionPanel />
      <RareBloodPanel />

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Component Lot Ledger ({filtered.length} batches)</h3>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <div style={{ position: 'relative', width: 170 }}>
              <Search size={14} style={{ position: 'absolute', left: 9, top: 10, color: 'var(--text-muted)' }} />
              <input
                className="input"
                style={{ paddingLeft: 28 }}
                placeholder="Lot number..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="select"
              style={{ width: 110 }}
              value={groupFilter}
              onChange={(e) => setGroupFilter(e.target.value)}
            >
              <option value="ALL">All ABO</option>
              {ALL_BLOOD_GROUPS.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
            <select
              className="select"
              style={{ width: 165 }}
              value={componentFilter}
              onChange={(e) => setComponentFilter(e.target.value)}
            >
              <option value="ALL">All Components</option>
              {Object.values(COMPONENT_SPECS).map((c) => (
                <option key={c.component} value={c.component}>{c.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Lot Number</th>
                <th>Group</th>
                <th>Component</th>
                <th>Units</th>
                <th>Facility</th>
                <th>Temp</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {pagedItems.map((b) => (
                <tr key={b.id}>
                  <td className="mono" style={{ fontWeight: 600 }}>{b.lotNumber}</td>
                  <td><span className="blood-pill">{b.bloodGroup}</span></td>
                  <td>{COMPONENT_SPECS[b.component].label}</td>
                  <td className="mono">{b.units}u</td>
                  <td className="mono">{b.hospitalId}</td>
                  <td className="mono">{b.currentTempC}°C</td>
                  <td>
                    <span
                      className={`badge ${
                        b.status === 'AVAILABLE'
                          ? 'badge-emerald'
                          : b.status === 'EXPIRING_SOON'
                            ? 'badge-amber'
                            : 'badge-cyan'
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            Page {page} of {totalPages}
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-sm" onClick={prevPage} disabled={page <= 1}>
              Previous
            </button>
            <button type="button" className="btn btn-sm" onClick={nextPage} disabled={page >= totalPages}>
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
