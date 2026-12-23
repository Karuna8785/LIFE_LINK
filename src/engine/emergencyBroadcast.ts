import type { BloodGroup, EmergencyRequest, HospitalFacility } from '../types';

export interface BroadcastBulletin {
  id: string;
  headline: string;
  severity: 'RED_ALERT' | 'AMBER_ADVISORY' | 'GREEN_INFO';
  targetCities: string[];
  bloodGroupsNeeded: BloodGroup[];
  issuedAt: string;
}

export function generateRegionalBroadcasts(
  emergencies: EmergencyRequest[],
  hospitals: HospitalFacility[],
): BroadcastBulletin[] {
  const openCritical = emergencies.filter(
    (e) => e.severity === 'P1_CRITICAL' && e.status !== 'DELIVERED' && e.status !== 'RESOLVED',
  );

  const bulletins: BroadcastBulletin[] = openCritical.map((emg) => {
    const hospital = hospitals.find((h) => h.id === emg.hospitalId);
    return {
      id: `BUL-${emg.ticketCode}`,
      headline: `STAT ${emg.bloodGroup} (${emg.unitsRequested}u) required at ${emg.hospitalName}`,
      severity: 'RED_ALERT',
      targetCities: hospital ? [hospital.city] : ['Hyderabad'],
      bloodGroupsNeeded: [emg.bloodGroup],
      issuedAt: emg.createdAt,
    };
  });

  const shortageGroups = Array.from(new Set(hospitals.flatMap((h) => h.criticalShortages)));
  if (shortageGroups.length > 0) {
    bulletins.push({
      id: 'BUL-REGIONAL-RESERVE',
      headline: `Regional reserve advisory for ${shortageGroups.join(', ')}`,
      severity: 'AMBER_ADVISORY',
      targetCities: Array.from(new Set(hospitals.map((h) => h.city))),
      bloodGroupsNeeded: shortageGroups,
      issuedAt: new Date().toISOString(),
    });
  }

  return bulletins;
}
