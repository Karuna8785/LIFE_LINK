import type { BloodComponent } from '../types';

export interface ApheresisSlot {
  id: string;
  hospitalId: string;
  chairNumber: number;
  startHour: number;
  durationHours: number;
  donorId: string | null;
  component: BloodComponent;
}

export function findAvailableApheresisSlots(
  existingSlots: ApheresisSlot[],
  hospitalId: string,
  totalChairs: number,
  requestedHour: number,
): number[] {
  const occupiedChairs = new Set(
    existingSlots
      .filter(
        (s) =>
          s.hospitalId === hospitalId &&
          requestedHour >= s.startHour &&
          requestedHour < s.startHour + s.durationHours,
      )
      .map((s) => s.chairNumber),
  );

  const available: number[] = [];
  for (let c = 1; c <= totalChairs; c++) {
    if (!occupiedChairs.has(c)) available.push(c);
  }
  return available;
}
