import { useMemo } from 'react';
import { useLifeLink } from '../context/LifeLinkContext';
import { rankSourceFacilitiesForEmergency } from '../engine';
import type { EmergencyRequest, RouteCandidate } from '../types';

export function useEmergencyDispatch(selectedEmergency: EmergencyRequest | null) {
  const { emergencies, hospitals, batches, ambulances, dispatchEmergency, markEmergencyDelivered } =
    useLifeLink();

  const routeCandidates: RouteCandidate[] = useMemo(() => {
    if (!selectedEmergency) return [];
    const targetHospital = hospitals.find((h) => h.id === selectedEmergency.hospitalId);
    if (!targetHospital) return [];
    return rankSourceFacilitiesForEmergency(
      targetHospital,
      hospitals,
      batches,
      selectedEmergency.bloodGroup,
      selectedEmergency.component,
      selectedEmergency.unitsRequested,
    );
  }, [selectedEmergency, hospitals, batches]);

  const activeEmergencies = useMemo(
    () => emergencies.filter((e) => e.status !== 'RESOLVED' && e.status !== 'CANCELLED'),
    [emergencies],
  );

  const availableAmbulances = useMemo(
    () => ambulances.filter((a) => a.status === 'AVAILABLE'),
    [ambulances],
  );

  return {
    emergencies,
    activeEmergencies,
    availableAmbulances,
    routeCandidates,
    dispatchEmergency,
    markEmergencyDelivered,
  };
}
