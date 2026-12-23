import type { BloodComponent } from '../types';

export interface ExpirationPolicy {
  component: BloodComponent;
  maxShelfDays: number;
  postThawHours: number | null;
  postIrradiationMaxDays: number | null;
  agitationRequired: boolean;
}

export const EXPIRATION_POLICIES: Record<BloodComponent, ExpirationPolicy> = {
  WHOLE_BLOOD: {
    component: 'WHOLE_BLOOD',
    maxShelfDays: 35,
    postThawHours: null,
    postIrradiationMaxDays: 28,
    agitationRequired: false,
  },
  PACKED_RBC: {
    component: 'PACKED_RBC',
    maxShelfDays: 42,
    postThawHours: null,
    postIrradiationMaxDays: 28,
    agitationRequired: false,
  },
  PLATELETS: {
    component: 'PLATELETS',
    maxShelfDays: 5,
    postThawHours: null,
    postIrradiationMaxDays: 5,
    agitationRequired: true,
  },
  FRESH_FROZEN_PLASMA: {
    component: 'FRESH_FROZEN_PLASMA',
    maxShelfDays: 365,
    postThawHours: 24,
    postIrradiationMaxDays: null,
    agitationRequired: false,
  },
  CRYOPRECIPITATE: {
    component: 'CRYOPRECIPITATE',
    maxShelfDays: 365,
    postThawHours: 6,
    postIrradiationMaxDays: null,
    agitationRequired: false,
  },
};

export function getEffectivePostThawExpiryHours(component: BloodComponent): number | null {
  return EXPIRATION_POLICIES[component].postThawHours;
}
