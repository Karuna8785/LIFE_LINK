import { useMemo } from 'react';
import { useLifeLink } from '../context/LifeLinkContext';
import { evaluateCompatibility, haversineDistanceKm } from '../engine';
import type { BloodGroup, DonorMatchCandidate } from '../types';

export function useDonorMatching(
  targetBloodGroup: BloodGroup,
  targetLat: number = 17.4326,
  targetLon: number = 78.4071,
) {
  const { donors } = useLifeLink();

  return useMemo<DonorMatchCandidate[]>(() => {
    return donors
      .filter((d) => d.status === 'ELIGIBLE' && d.emergencyOptIn)
      .map((donor) => {
        const comp = evaluateCompatibility(donor.bloodGroup, targetBloodGroup, 'PACKED_RBC');
        if (!comp.compatible) return null;
        const distanceKm = haversineDistanceKm(donor.latitude, donor.longitude, targetLat, targetLon);
        const estimatedArrivalMin = Math.max(8, Math.round((distanceKm / 32) * 60 + 10));
        const matchScore = Math.round(
          comp.priorityScore * 0.55 + Math.max(0, 45 - distanceKm * 1.5),
        );
        return {
          donor,
          distanceKm,
          estimatedArrivalMin,
          matchScore,
          compatibilityGrade: comp.matchGrade === 'EXACT' ? 'EXACT' : 'COMPATIBLE',
        } satisfies DonorMatchCandidate;
      })
      .filter((x): x is DonorMatchCandidate => x !== null)
      .sort((a, b) => b.matchScore - a.matchScore);
  }, [donors, targetBloodGroup, targetLat, targetLon]);
}
