import React, { useMemo, useState } from 'react';
import { Calendar, Search, UserPlus, Users } from 'lucide-react';
import { useLifeLink } from '../../context/LifeLinkContext';
import { ALL_BLOOD_GROUPS } from '../../engine';
import { useDebounce } from '../../hooks';
import type { BloodGroup } from '../../types';
import { DonorMatchFinder } from './DonorMatchFinder';
import { EligibilityScreener } from './EligibilityScreener';

export const DonorDirectory: React.FC = () => {
  const { donors, campaigns, registerDonor } = useLifeLink();
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState('ALL');
  const debouncedSearch = useDebounce(search, 200);

  const [fullName, setFullName] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O+');
  const [city, setCity] = useState('Hyderabad');
  const [phone, setPhone] = useState('+91-98490-55102');

  const filteredDonors = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return donors.filter((d) => {
      if (groupFilter !== 'ALL' && d.bloodGroup !== groupFilter) return false;
      if (q && !d.fullName.toLowerCase().includes(q) && !d.city.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [donors, debouncedSearch, groupFilter]);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    registerDonor({
      fullName: fullName.trim(),
      bloodGroup,
      age: 28,
      gender: 'OTHER',
      phone,
      email: `${fullName.trim().toLowerCase().replace(/\s+/g, '.')}@lifelink-donor.org`,
      city,
      cmvNegative: false,
      hlaTyped: true,
      organDonorRegistered: true,
      hemoglobinGdl: 14.1,
      weightKg: 66,
    });
    setFullName('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="grid-2-1">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                <UserPlus size={17} color="var(--accent-cyan)" />
                Quick Donor Enrollment
              </h3>
              <p className="card-subtitle">Onboard verified blood & HLA-typed emergency donors</p>
            </div>
          </div>

          <form onSubmit={handleRegister} className="grid-4" style={{ alignItems: 'end' }}>
            <div>
              <label className="form-label">Full Name</label>
              <input
                className="input"
                placeholder="e.g. Dr. Elena Vance"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="form-label">Blood Group</label>
              <select
                className="select"
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
              >
                {ALL_BLOOD_GROUPS.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">City</label>
              <input className="input" value={city} onChange={(e) => setCity(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-cyan">
              Enroll Donor
            </button>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Calendar size={17} color="var(--accent-violet)" />
              Active Blood Drives
            </h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {campaigns.map((c) => (
              <div
                key={c.id}
                style={{
                  padding: '8px 10px',
                  borderRadius: 8,
                  background: 'var(--bg-elevated)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: 12.5 }}>{c.title}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                    {c.city} • {c.collectedUnits}/{c.targetUnits}u collected
                  </div>
                </div>
                <span className={`badge ${c.status === 'ACTIVE' ? 'badge-emerald' : 'badge-cyan'}`}>
                  {c.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <EligibilityScreener />
      <DonorMatchFinder />

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">
            <Users size={17} color="var(--accent-emerald)" />
            Verified Donor Directory ({filteredDonors.length})
          </h3>
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{ position: 'relative', width: 200 }}>
              <Search size={14} style={{ position: 'absolute', left: 9, top: 10, color: 'var(--text-muted)' }} />
              <input
                className="input"
                style={{ paddingLeft: 28 }}
                placeholder="Search donor or city..."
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
          </div>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Donor</th>
                <th>Group</th>
                <th>City</th>
                <th>Tier</th>
                <th>Donations</th>
                <th>Hb (g/dL)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredDonors.slice(0, 12).map((d) => (
                <tr key={d.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{d.fullName}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{d.phone}</div>
                  </td>
                  <td><span className="blood-pill">{d.bloodGroup}</span></td>
                  <td>{d.city}</td>
                  <td><span className="badge badge-violet">{d.tier}</span></td>
                  <td className="mono">{d.totalDonations}</td>
                  <td className="mono">{d.vitals.hemoglobinGdl}</td>
                  <td>
                    <span
                      className={`badge ${
                        d.status === 'ELIGIBLE'
                          ? 'badge-emerald'
                          : d.status === 'ACTIVE_RESPONDING'
                            ? 'badge-cyan'
                            : 'badge-amber'
                      }`}
                    >
                      {d.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
