import React, { useMemo, useState } from 'react';
import { Clock, HeartPulse } from 'lucide-react';
import { useLifeLink } from '../../context/LifeLinkContext';
import { computeColdIschemiaRemainingHours, rankRecipientsForOrgan } from '../../engine';
import { IschemiaTimelinePanel } from './IschemiaTimelinePanel';

export const OrganExchangeBoard: React.FC = () => {
  const { organOffers, organWaitlist, acceptOrganMatch } = useLifeLink();
  const [selectedOfferId, setSelectedOfferId] = useState(organOffers[0]?.id ?? 'ORG-01');

  const selectedOffer = organOffers.find((o) => o.id === selectedOfferId) ?? organOffers[0];

  const rankedMatches = useMemo(() => {
    if (!selectedOffer) return [];
    return rankRecipientsForOrgan(selectedOffer, organWaitlist);
  }, [selectedOffer, organWaitlist]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="grid-1-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                <HeartPulse size={17} color="var(--accent-violet)" />
                Active Organ Offers
              </h3>
              <p className="card-subtitle">Select an offer to run 6-locus HLA waitlist scoring</p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {organOffers.map((offer) => {
              const ischemia = computeColdIschemiaRemainingHours(offer);
              const isSelected = offer.id === selectedOffer?.id;
              return (
                <div
                  key={offer.id}
                  onClick={() => setSelectedOfferId(offer.id)}
                  style={{
                    padding: 13,
                    borderRadius: 'var(--radius-md)',
                    border: isSelected
                      ? '1px solid var(--accent-violet)'
                      : '1px solid var(--border-subtle)',
                    background: isSelected ? 'var(--bg-elevated)' : 'transparent',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span className="mono" style={{ fontWeight: 700 }}>{offer.organCode}</span>
                    <span className="blood-pill">{offer.bloodGroup}</span>
                  </div>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>
                    {offer.organType} • KDPI {offer.kdpiScore}% • Viability {offer.viabilityScore}%
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
                    {offer.donorHospitalName}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 4 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Clock size={12} />
                      Cold Ischemia Remaining: <strong>{ischemia.remainingHours}h</strong>
                    </span>
                    <span className={`badge ${ischemia.criticalWindow ? 'badge-crimson' : 'badge-violet'}`}>
                      {offer.status}
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${ischemia.utilizationPct}%`,
                        background: ischemia.criticalWindow ? 'var(--accent-crimson)' : 'var(--accent-violet)',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                HLA Waitlist Compatibility Ranking — {selectedOffer?.organCode}
              </h3>
              <p className="card-subtitle">
                Donor HLA: {selectedOffer?.hla.a1}, {selectedOffer?.hla.a2}, {selectedOffer?.hla.b1},{' '}
                {selectedOffer?.hla.b2}, {selectedOffer?.hla.dr1}, {selectedOffer?.hla.dr2}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {rankedMatches.map((m) => (
              <div
                key={m.recipient.id}
                style={{
                  padding: 13,
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span className="mono" style={{ fontWeight: 700 }}>{m.recipient.recipientCode}</span>
                    <span className="blood-pill">{m.recipient.bloodGroup}</span>
                    <span
                      className={`badge ${
                        m.allocationTier === 'TIER_1_PRIORITY'
                          ? 'badge-emerald'
                          : m.allocationTier === 'INCOMPATIBLE'
                            ? 'badge-crimson'
                            : 'badge-cyan'
                      }`}
                    >
                      {m.allocationTier.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <div style={{ fontSize: 12.5, fontWeight: 600 }}>
                    {m.recipient.hospitalName} • Urgency {m.recipient.urgencyScore}/100 • PRA {m.recipient.praSensitizationPct}%
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>
                    {m.reasons.join(' ')}
                  </div>
                </div>

                <div style={{ textAlign: 'right', minWidth: 115 }}>
                  <div style={{ fontSize: 22, fontWeight: 700 }} className="mono">
                    {m.compatibilityScore}
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>/100</span>
                  </div>
                  {m.aboCompatible && selectedOffer?.status !== 'ACCEPTED' && (
                    <button
                      type="button"
                      className="btn btn-sm btn-emerald"
                      style={{ marginTop: 6 }}
                      onClick={() => acceptOrganMatch(selectedOffer.id, m.recipient.id)}
                    >
                      Accept Match
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <IschemiaTimelinePanel />
    </div>
  );
};
