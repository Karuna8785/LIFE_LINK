import type { BloodComponent } from '../types';

export function formatComponentLabel(component: BloodComponent): string {
  switch (component) {
    case 'WHOLE_BLOOD':
      return 'Whole Blood';
    case 'PACKED_RBC':
      return 'Packed RBC';
    case 'PLATELETS':
      return 'Platelets';
    case 'FRESH_FROZEN_PLASMA':
      return 'FFP';
    case 'CRYOPRECIPITATE':
      return 'Cryo';
  }
}

export function formatDurationMinutes(minutes: number | null): string {
  if (minutes === null) return '—';
  if (minutes < 60) return `${minutes}m`;
  const hrs = Math.floor(minutes / 60);
  const rem = minutes % 60;
  return rem === 0 ? `${hrs}h` : `${hrs}h ${rem}m`;
}

export function formatRelativeTime(isoTimestamp: string, nowMs: number = Date.now()): string {
  const diffMin = Math.round((nowMs - new Date(isoTimestamp).getTime()) / 60000);
  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.round(diffHr / 24)}d ago`;
}
