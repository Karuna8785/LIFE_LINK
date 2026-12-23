import fs from 'node:fs';
import path from 'node:path';
import type {
  AmbulanceUnit,
  AuditEvent,
  BloodBatch,
  BloodDriveCampaign,
  DonorProfile,
  EmergencyRequest,
  HospitalFacility,
  OrganOffer,
  OrganWaitlistRecipient,
} from '../src/types';
import {
  AMBULANCES_SEED,
  buildInitialAuditLog,
  CAMPAIGNS_SEED,
  DONORS_SEED,
  EMERGENCIES_SEED,
  HOSPITALS_SEED,
  INVENTORY_SEED,
  ORGAN_OFFERS_SEED,
  ORGAN_WAITLIST_SEED,
} from '../src/data';

export interface LifeLinkDatabase {
  hospitals: HospitalFacility[];
  batches: BloodBatch[];
  donors: DonorProfile[];
  emergencies: EmergencyRequest[];
  ambulances: AmbulanceUnit[];
  organOffers: OrganOffer[];
  organWaitlist: OrganWaitlistRecipient[];
  campaigns: BloodDriveCampaign[];
  auditLog: AuditEvent[];
}

const DB_PATH = path.resolve(process.cwd(), 'server', 'db.json');

export function createInitialDatabase(): LifeLinkDatabase {
  return {
    hospitals: structuredClone(HOSPITALS_SEED),
    batches: structuredClone(INVENTORY_SEED),
    donors: structuredClone(DONORS_SEED),
    emergencies: structuredClone(EMERGENCIES_SEED),
    ambulances: structuredClone(AMBULANCES_SEED),
    organOffers: structuredClone(ORGAN_OFFERS_SEED),
    organWaitlist: structuredClone(ORGAN_WAITLIST_SEED),
    campaigns: structuredClone(CAMPAIGNS_SEED),
    auditLog: buildInitialAuditLog(),
  };
}

export class JsonStore {
  private data: LifeLinkDatabase;

  constructor(persistToDisk: boolean = true) {
    if (persistToDisk && fs.existsSync(DB_PATH)) {
      try {
        const raw = fs.readFileSync(DB_PATH, 'utf8');
        this.data = JSON.parse(raw) as LifeLinkDatabase;
      } catch {
        this.data = createInitialDatabase();
        this.save();
      }
    } else {
      this.data = createInitialDatabase();
      if (persistToDisk) this.save();
    }
  }

  getState(): LifeLinkDatabase {
    return this.data;
  }

  save(): void {
    try {
      fs.writeFileSync(DB_PATH, JSON.stringify(this.data, null, 2), 'utf8');
    } catch {
      // Ignore write errors in read-only test environments
    }
  }

  reset(): LifeLinkDatabase {
    this.data = createInitialDatabase();
    this.save();
    return this.data;
  }
}

export const store = new JsonStore(true);
