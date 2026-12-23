import type { BloodGroup, DonorProfile } from '../types';

export interface NotificationJob {
  id: string;
  donorId: string;
  donorName: string;
  channel: 'SMS' | 'PUSH' | 'VOICE_CALL';
  priority: 'STAT' | 'URGENT' | 'ROUTINE';
  message: string;
  queuedAt: string;
}

export function buildDonorOutreachQueue(
  donors: DonorProfile[],
  bloodGroup: BloodGroup,
  hospitalName: string,
  urgent: boolean,
): NotificationJob[] {
  const now = new Date().toISOString();
  return donors
    .filter((d) => d.status === 'ELIGIBLE' && d.emergencyOptIn && d.bloodGroup === bloodGroup)
    .map((d, idx) => ({
      id: `NTF-${Date.now()}-${idx}`,
      donorId: d.id,
      donorName: d.fullName,
      channel: urgent ? (idx < 2 ? 'VOICE_CALL' : 'SMS') : 'PUSH',
      priority: urgent ? 'STAT' : 'ROUTINE',
      message: `LIFE_LINK ${urgent ? 'STAT' : 'ALERT'}: ${bloodGroup} donor needed at ${hospitalName}. Reply YES to confirm availability.`,
      queuedAt: now,
    }));
}
