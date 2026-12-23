import React, { useState } from 'react';
import { BookOpen, CheckSquare } from 'lucide-react';
import { CLINICAL_SOPS } from '../../data/protocolsSeed';

export const SopPlaybookPanel: React.FC = () => {
  const [selectedId, setSelectedId] = useState(CLINICAL_SOPS[0].id);
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const sop = CLINICAL_SOPS.find((s) => s.id === selectedId) ?? CLINICAL_SOPS[0];

  const toggleStep = (stepKey: string) => {
    setChecked((prev) => ({ ...prev, [stepKey]: !prev[stepKey] }));
  };

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">
            <BookOpen size={17} color="var(--accent-cyan)" />
            Clinical Standard Operating Procedures (SOPs)
          </h3>
          <p className="card-subtitle">Interactive emergency checklists & escalation triggers</p>
        </div>
        <select
          className="select"
          style={{ width: 280 }}
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
        >
          {CLINICAL_SOPS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.code} — {s.title.slice(0, 38)}...
            </option>
          ))}
        </select>
      </div>

      <div style={{ background: 'var(--bg-elevated)', padding: 14, borderRadius: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
          <strong>{sop.title}</strong>
          <span className="badge badge-cyan">SLA ≤ {sop.targetTimeMin} min</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
          {sop.steps.map((step, i) => {
            const key = `${sop.id}-${i}`;
            return (
              <label
                key={key}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 13,
                  cursor: 'pointer',
                  textDecoration: checked[key] ? 'line-through' : 'none',
                  color: checked[key] ? 'var(--text-muted)' : 'var(--text-primary)',
                }}
              >
                <input
                  type="checkbox"
                  checked={Boolean(checked[key])}
                  onChange={() => toggleStep(key)}
                />
                <span>{step}</span>
              </label>
            );
          })}
        </div>

        <div style={{ fontSize: 12, color: 'var(--accent-amber)', display: 'flex', alignItems: 'center', gap: 6 }}>
          <CheckSquare size={14} />
          <span>
            <strong>Escalation Trigger:</strong> {sop.escalationTrigger}
          </span>
        </div>
      </div>
    </div>
  );
};
