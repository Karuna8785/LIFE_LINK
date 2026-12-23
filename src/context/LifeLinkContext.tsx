import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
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
  SUPPLY_DEMAND_HISTORY,
} from '../data';
import {
  createAuditEvent,
  evaluateEmergencyTriage,
  rankSourceFacilitiesForEmergency,
  selectFefoBatchesForRequest,
  summarizeInventoryByGroup,
} from '../engine';
import type {
  ActiveView,
  AmbulanceUnit,
  AuditCategory,
  AuditEvent,
  AuditSeverity,
  AuthSession,
  BloodBatch,
  BloodComponent,
  BloodDriveCampaign,
  BloodGroup,
  DonorProfile,
  EmergencyRequest,
  HospitalFacility,
  InventorySummaryByGroup,
  OrganOffer,
  OrganWaitlistRecipient,
  PatientVitalsInput,
  RegionalMetrics,
  SupplyDemandPoint,
  ToastNotification,
} from '../types';

export interface CreateEmergencyInput {
  hospitalId: string;
  bloodGroup: BloodGroup;
  component: BloodComponent;
  unitsRequested: number;
  patientRef: string;
  diagnosis: string;
  vitals: PatientVitalsInput;
  notes?: string;
}

export interface AddBatchInput {
  bloodGroup: BloodGroup;
  component: BloodComponent;
  units: number;
  hospitalId: string;
  donorId?: string;
  cmvNegative?: boolean;
  irradiated?: boolean;
}

export interface RegisterDonorInput {
  fullName: string;
  bloodGroup: BloodGroup;
  age: number;
  gender: 'F' | 'M' | 'OTHER';
  phone: string;
  email: string;
  city: string;
  cmvNegative: boolean;
  hlaTyped: boolean;
  organDonorRegistered: boolean;
  hemoglobinGdl: number;
  weightKg: number;
}

interface LifeLinkContextValue {
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  simulationRunning: boolean;
  toggleSimulation: () => void;
  session: AuthSession;
  hospitals: HospitalFacility[];
  batches: BloodBatch[];
  donors: DonorProfile[];
  emergencies: EmergencyRequest[];
  ambulances: AmbulanceUnit[];
  organOffers: OrganOffer[];
  organWaitlist: OrganWaitlistRecipient[];
  campaigns: BloodDriveCampaign[];
  auditLog: AuditEvent[];
  history: SupplyDemandPoint[];
  inventorySummary: InventorySummaryByGroup[];
  metrics: RegionalMetrics;
  toasts: ToastNotification[];
  sosModalOpen: boolean;
  setSosModalOpen: (open: boolean) => void;
  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
  pushToast: (toast: Omit<ToastNotification, 'id' | 'createdAt'>) => void;
  dismissToast: (id: string) => void;
  logAudit: (
    category: AuditCategory,
    severity: AuditSeverity,
    action: string,
    targetId: string,
    details: string,
  ) => void;
  createEmergencyRequest: (input: CreateEmergencyInput) => EmergencyRequest;
  dispatchEmergency: (emergencyId: string, sourceHospitalId?: string) => void;
  markEmergencyDelivered: (emergencyId: string) => void;
  addBloodBatch: (input: AddBatchInput) => BloodBatch;
  allocateFefoUnits: (recipientGroup: BloodGroup, component: BloodComponent, units: number) => number;
  registerDonor: (input: RegisterDonorInput) => DonorProfile;
  acceptOrganMatch: (offerId: string, recipientId: string) => void;
  acknowledgeSensorAlert: (hospitalId: string, sensorId: string) => void;
}

const LifeLinkContext = createContext<LifeLinkContextValue | null>(null);

const DEFAULT_SESSION: AuthSession = {
  userId: 'USR-102',
  displayName: 'Dr. Kavita Rao',
  role: 'COMMAND_COORDINATOR',
  facilityId: 'HOSP-01',
  facilityName: 'Regional Command Hub — Hyderabad',
  permissions: ['DISPATCH', 'ALLOCATE', 'ORGAN_MATCH', 'DONOR_SCREEN', 'AUDIT_EXPORT'],
};

export const LifeLinkProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeView, setActiveView] = useState<ActiveView>('overview');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [simulationRunning, setSimulationRunning] = useState(true);
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  const [hospitals, setHospitals] = useState<HospitalFacility[]>(() => structuredClone(HOSPITALS_SEED));
  const [batches, setBatches] = useState<BloodBatch[]>(() => structuredClone(INVENTORY_SEED));
  const [donors, setDonors] = useState<DonorProfile[]>(() => structuredClone(DONORS_SEED));
  const [emergencies, setEmergencies] = useState<EmergencyRequest[]>(() => structuredClone(EMERGENCIES_SEED));
  const [ambulances, setAmbulances] = useState<AmbulanceUnit[]>(() => structuredClone(AMBULANCES_SEED));
  const [organOffers, setOrganOffers] = useState<OrganOffer[]>(() => structuredClone(ORGAN_OFFERS_SEED));
  const [organWaitlist] = useState<OrganWaitlistRecipient[]>(() => structuredClone(ORGAN_WAITLIST_SEED));
  const [campaigns] = useState<BloodDriveCampaign[]>(() => structuredClone(CAMPAIGNS_SEED));
  const [auditLog, setAuditLog] = useState<AuditEvent[]>(() => buildInitialAuditLog());
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastNotification, 'id' | 'createdAt'>) => {
      const id = `TST-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [{ ...toast, id, createdAt: Date.now() }, ...prev].slice(0, 5));
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 5000);
    },
    [],
  );

  const logAudit = useCallback(
    (
      category: AuditCategory,
      severity: AuditSeverity,
      action: string,
      targetId: string,
      details: string,
    ) => {
      setAuditLog((prev) => [
        createAuditEvent({
          previousEvents: prev,
          actorId: DEFAULT_SESSION.userId,
          actorName: DEFAULT_SESSION.displayName,
          actorRole: DEFAULT_SESSION.role,
          category,
          severity,
          action,
          targetId,
          details,
        }),
        ...prev,
      ]);
    },
    [],
  );

  // Live telemetry simulation tick (every 5s when active)
  useEffect(() => {
    if (!simulationRunning) return;
    const timer = setInterval(() => {
      setAmbulances((prev) =>
        prev.map((amb) => {
          if (amb.status === 'IN_TRANSIT_HOSPITAL' || amb.status === 'EN_ROUTE_PICKUP') {
            const nextEta = Math.max(1, (amb.etaMinutes ?? 8) - 1);
            return {
              ...amb,
              etaMinutes: nextEta,
              latitude: Number((amb.latitude + (Math.random() - 0.48) * 0.002).toFixed(4)),
              longitude: Number((amb.longitude + (Math.random() - 0.48) * 0.002).toFixed(4)),
            };
          }
          return amb;
        }),
      );
      setHospitals((prev) =>
        prev.map((h) => ({
          ...h,
          sensors: h.sensors.map((s) => {
            const jitter = Number(((Math.random() - 0.5) * 0.16).toFixed(1));
            const nextTemp = Number((s.currentTempC + jitter).toFixed(1));
            return {
              ...s,
              currentTempC: nextTemp,
              lastReadingAt: new Date().toISOString(),
            };
          }),
        })),
      );
    }, 5000);
    return () => clearInterval(timer);
  }, [simulationRunning]);

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), []);
  const toggleSimulation = useCallback(() => setSimulationRunning((s) => !s), []);

  const createEmergencyRequest = useCallback(
    (input: CreateEmergencyInput): EmergencyRequest => {
      const hospital = hospitals.find((h) => h.id === input.hospitalId) ?? hospitals[0];
      const triage = evaluateEmergencyTriage(input.vitals);
      const routes = rankSourceFacilitiesForEmergency(
        hospital,
        hospitals,
        batches,
        input.bloodGroup,
        input.component,
        input.unitsRequested,
      );
      const bestRoute = routes[0] ?? null;
      const now = new Date().toISOString();
      const created: EmergencyRequest = {
        id: `EMG-${String(emergencies.length + 1).padStart(2, '0')}`,
        ticketCode: `SOS-${9401 + emergencies.length}`,
        hospitalId: hospital.id,
        hospitalName: hospital.name,
        patientRef: input.patientRef,
        bloodGroup: input.bloodGroup,
        component: input.component,
        unitsRequested: input.unitsRequested,
        unitsFulfilled: 0,
        severity: triage.severity,
        status: 'OPEN',
        diagnosis: input.diagnosis,
        vitals: input.vitals,
        triageScore: triage.urgencyScore,
        massiveTransfusion: triage.massiveTransfusionProtocol,
        assignedAmbulanceId: null,
        sourceHospitalId: bestRoute?.sourceHospitalId ?? null,
        etaMinutes: bestRoute?.estimatedEtaMin ?? null,
        createdAt: now,
        updatedAt: now,
        notes: input.notes || triage.clinicalSummary,
      };
      setEmergencies((prev) => [created, ...prev]);
      logAudit(
        'EMERGENCY_DISPATCH',
        triage.severity === 'P1_CRITICAL' ? 'CRITICAL' : 'WARNING',
        'CREATE_SOS_REQUEST',
        created.ticketCode,
        `${created.severity} SOS at ${hospital.name} for ${created.unitsRequested}u ${created.bloodGroup} ${created.component}.`,
      );
      pushToast({
        title: `${created.ticketCode} Logged (${created.severity})`,
        message: `${created.unitsRequested}u ${created.bloodGroup} requested at ${hospital.name}.`,
        type: triage.severity === 'P1_CRITICAL' ? 'error' : 'warning',
      });
      return created;
    },
    [batches, emergencies.length, hospitals, logAudit, pushToast],
  );

  const dispatchEmergency = useCallback(
    (emergencyId: string, sourceHospitalId?: string) => {
      const target = emergencies.find((e) => e.id === emergencyId);
      if (!target) return;

      const freeAmb = ambulances.find((a) => a.status === 'AVAILABLE') ?? ambulances[0];
      const eta = target.etaMinutes ?? 11;

      setEmergencies((prev) =>
        prev.map((e) =>
          e.id === emergencyId
            ? {
                ...e,
                status: 'IN_TRANSIT',
                assignedAmbulanceId: freeAmb.id,
                sourceHospitalId: sourceHospitalId ?? e.sourceHospitalId ?? 'HOSP-02',
                etaMinutes: eta,
                updatedAt: new Date().toISOString(),
              }
            : e,
        ),
      );

      setAmbulances((prev) =>
        prev.map((a) =>
          a.id === freeAmb.id
            ? {
                ...a,
                status: 'IN_TRANSIT_HOSPITAL',
                assignedRequestId: emergencyId,
                destinationHospitalId: target.hospitalId,
                etaMinutes: eta,
              }
            : a,
        ),
      );

      logAudit(
        'EMERGENCY_DISPATCH',
        'INFO',
        'DISPATCH_COURIER',
        target.ticketCode,
        `Dispatched ${freeAmb.callSign} to ${target.hospitalName} (ETA ${eta} min).`,
      );
      pushToast({
        title: `Dispatched ${freeAmb.callSign}`,
        message: `En route to ${target.hospitalName} — ETA ${eta} min.`,
        type: 'success',
      });
    },
    [ambulances, emergencies, logAudit, pushToast],
  );

  const markEmergencyDelivered = useCallback(
    (emergencyId: string) => {
      const target = emergencies.find((e) => e.id === emergencyId);
      if (!target) return;

      setEmergencies((prev) =>
        prev.map((e) =>
          e.id === emergencyId
            ? {
                ...e,
                status: 'DELIVERED',
                unitsFulfilled: e.unitsRequested,
                etaMinutes: 0,
                updatedAt: new Date().toISOString(),
              }
            : e,
        ),
      );

      if (target.assignedAmbulanceId) {
        setAmbulances((prev) =>
          prev.map((a) =>
            a.id === target.assignedAmbulanceId
              ? {
                  ...a,
                  status: 'AVAILABLE',
                  assignedRequestId: null,
                  destinationHospitalId: null,
                  etaMinutes: null,
                }
              : a,
          ),
        );
      }

      logAudit(
        'EMERGENCY_DISPATCH',
        'INFO',
        'DELIVERY_CONFIRMED',
        target.ticketCode,
        `Confirmed delivery of ${target.unitsRequested}u ${target.bloodGroup} to ${target.hospitalName}.`,
      );
      pushToast({
        title: `${target.ticketCode} Delivered`,
        message: `${target.unitsRequested}u ${target.bloodGroup} received at ${target.hospitalName}.`,
        type: 'success',
      });
    },
    [emergencies, logAudit, pushToast],
  );

  const addBloodBatch = useCallback(
    (input: AddBatchInput): BloodBatch => {
      const now = Date.now();
      const shelfDays = input.component === 'PLATELETS' ? 5 : input.component === 'PACKED_RBC' ? 42 : 35;
      const batch: BloodBatch = {
        id: `BAT-${1001 + batches.length}`,
        lotNumber: `LL-2026-${4100 + batches.length}`,
        bloodGroup: input.bloodGroup,
        component: input.component,
        units: input.units,
        volumeMl: input.component === 'PLATELETS' ? 250 : 300,
        hospitalId: input.hospitalId,
        donorId: input.donorId ?? 'DNR-101',
        collectedAt: new Date(now).toISOString(),
        expiresAt: new Date(now + shelfDays * 86400000).toISOString(),
        status: 'AVAILABLE',
        currentTempC: input.component === 'PLATELETS' ? 22.0 : 3.8,
        cmvNegative: Boolean(input.cmvNegative),
        irradiated: Boolean(input.irradiated),
        leukoreduced: true,
        crossmatchVerified: true,
      };
      setBatches((prev) => [batch, ...prev]);
      logAudit(
        'INVENTORY_ALLOCATION',
        'INFO',
        'BATCH_ADDED',
        batch.lotNumber,
        `Registered ${batch.units}u ${batch.bloodGroup} ${batch.component} at ${batch.hospitalId}.`,
      );
      pushToast({
        title: `Lot ${batch.lotNumber} Registered`,
        message: `${batch.units}u ${batch.bloodGroup} ${batch.component} added to cold storage.`,
        type: 'success',
      });
      return batch;
    },
    [batches.length, logAudit, pushToast],
  );

  const allocateFefoUnits = useCallback(
    (recipientGroup: BloodGroup, component: BloodComponent, units: number): number => {
      const result = selectFefoBatchesForRequest(batches, {
        recipientGroup,
        component,
        unitsNeeded: units,
      });
      if (result.selectedBatches.length === 0) {
        pushToast({
          title: 'Allocation Failed',
          message: `No compatible ${component} units found for ${recipientGroup}.`,
          type: 'error',
        });
        return 0;
      }
      const ids = new Set(result.selectedBatches.map((b) => b.id));
      setBatches((prev) =>
        prev.map((b) => (ids.has(b.id) ? { ...b, status: 'RESERVED' } : b)),
      );
      logAudit(
        'INVENTORY_ALLOCATION',
        'INFO',
        'FEFO_ALLOCATION',
        recipientGroup,
        `Reserved ${result.totalUnitsAllocated}u across ${result.selectedBatches.length} FEFO batch(es).`,
      );
      pushToast({
        title: 'FEFO Units Reserved',
        message: `Allocated ${result.totalUnitsAllocated}u ${component} for ${recipientGroup}.`,
        type: 'success',
      });
      return result.totalUnitsAllocated;
    },
    [batches, logAudit, pushToast],
  );

  const registerDonor = useCallback(
    (input: RegisterDonorInput): DonorProfile => {
      const donor: DonorProfile = {
        id: `DNR-${101 + donors.length}`,
        fullName: input.fullName,
        bloodGroup: input.bloodGroup,
        age: input.age,
        gender: input.gender,
        phone: input.phone,
        email: input.email,
        city: input.city,
        latitude: 17.43,
        longitude: 78.42,
        status: 'ELIGIBLE',
        tier: 'BRONZE',
        totalDonations: 0,
        lastDonationAt: null,
        nextEligibleAt: null,
        cmvNegative: input.cmvNegative,
        hlaTyped: input.hlaTyped,
        organDonorRegistered: input.organDonorRegistered,
        vitals: {
          hemoglobinGdl: input.hemoglobinGdl,
          systolicBp: 120,
          diastolicBp: 78,
          pulseBpm: 72,
          weightKg: input.weightKg,
          temperatureC: 36.6,
        },
        verifiedIdentity: true,
        emergencyOptIn: true,
      };
      setDonors((prev) => [donor, ...prev]);
      logAudit(
        'DONOR_SCREENING',
        'INFO',
        'DONOR_REGISTERED',
        donor.id,
        `Registered verified donor ${donor.fullName} (${donor.bloodGroup}, ${donor.city}).`,
      );
      pushToast({
        title: 'Donor Registered',
        message: `${donor.fullName} (${donor.bloodGroup}) added to active network.`,
        type: 'success',
      });
      return donor;
    },
    [donors.length, logAudit, pushToast],
  );

  const acceptOrganMatch = useCallback(
    (offerId: string, recipientId: string) => {
      setOrganOffers((prev) =>
        prev.map((o) =>
          o.id === offerId ? { ...o, status: 'ACCEPTED', matchedRecipientId: recipientId } : o,
        ),
      );
      logAudit(
        'ORGAN_MATCHING',
        'INFO',
        'ORGAN_OFFER_ACCEPTED',
        offerId,
        `Accepted organ offer ${offerId} for waitlist recipient ${recipientId}.`,
      );
      pushToast({
        title: 'Organ Match Accepted',
        message: `Offer ${offerId} locked for recipient ${recipientId}. Surgical team notified.`,
        type: 'success',
      });
    },
    [logAudit, pushToast],
  );

  const acknowledgeSensorAlert = useCallback(
    (hospitalId: string, sensorId: string) => {
      setHospitals((prev) =>
        prev.map((h) =>
          h.id === hospitalId
            ? {
                ...h,
                sensors: h.sensors.map((s) =>
                  s.id === sensorId
                    ? { ...s, status: 'NOMINAL', doorOpen: false, currentTempC: (s.targetMinC + s.targetMaxC) / 2 }
                    : s,
                ),
              }
            : h,
        ),
      );
      logAudit(
        'COLD_CHAIN_ALERT',
        'INFO',
        'SENSOR_RECALIBRATED',
        sensorId,
        `Recalibrated and verified cold-chain sensor ${sensorId} at ${hospitalId}.`,
      );
      pushToast({
        title: 'Sensor Stabilized',
        message: `Cold-chain unit ${sensorId} returned to nominal band.`,
        type: 'success',
      });
    },
    [logAudit, pushToast],
  );

  const inventorySummary = useMemo(
    () => summarizeInventoryByGroup(batches, emergencies),
    [batches, emergencies],
  );

  const metrics: RegionalMetrics = useMemo(() => {
    const totalAvailableUnits = batches
      .filter((b) => b.status === 'AVAILABLE' || b.status === 'EXPIRING_SOON')
      .reduce((s, b) => s + b.units, 0);

    const active = emergencies.filter(
      (e) => e.status !== 'RESOLVED' && e.status !== 'CANCELLED' && e.status !== 'DELIVERED',
    );
    const allSensors = hospitals.flatMap((h) => h.sensors);
    const nominal = allSensors.filter((s) => s.status === 'NOMINAL').length;
    const activeEtas = active.map((e) => e.etaMinutes).filter((v): v is number => v !== null);
    const avgEta =
      activeEtas.length > 0
        ? Number((activeEtas.reduce((a, b) => a + b, 0) / activeEtas.length).toFixed(1))
        : 11.5;

    return {
      totalAvailableUnits,
      criticalShortageCount: inventorySummary.filter((s) => s.status === 'CRITICAL').length,
      activeEmergencies: active.length,
      p1CriticalCount: active.filter((e) => e.severity === 'P1_CRITICAL').length,
      avgDispatchEtaMin: avgEta,
      coldChainCompliancePct: Number(((nominal / Math.max(1, allSensors.length)) * 100).toFixed(1)),
      eligibleDonorsCount: donors.filter((d) => d.status === 'ELIGIBLE').length,
      activeOrganOffers: organOffers.filter((o) => o.status !== 'TRANSPLANTED' && o.status !== 'DECLINED').length,
      fulfillmentRatePct: 96.4,
      wastageRatePct: 1.3,
    };
  }, [batches, donors, emergencies, hospitals, inventorySummary, organOffers]);

  const value: LifeLinkContextValue = {
    activeView,
    setActiveView,
    theme,
    toggleTheme,
    simulationRunning,
    toggleSimulation,
    session: DEFAULT_SESSION,
    hospitals,
    batches,
    donors,
    emergencies,
    ambulances,
    organOffers,
    organWaitlist,
    campaigns,
    auditLog,
    history: SUPPLY_DEMAND_HISTORY,
    inventorySummary,
    metrics,
    toasts,
    sosModalOpen,
    setSosModalOpen,
    commandPaletteOpen,
    setCommandPaletteOpen,
    pushToast,
    dismissToast,
    logAudit,
    createEmergencyRequest,
    dispatchEmergency,
    markEmergencyDelivered,
    addBloodBatch,
    allocateFefoUnits,
    registerDonor,
    acceptOrganMatch,
    acknowledgeSensorAlert,
  };

  return <LifeLinkContext.Provider value={value}>{children}</LifeLinkContext.Provider>;
};

export function useLifeLink(): LifeLinkContextValue {
  const ctx = useContext(LifeLinkContext);
  if (!ctx) throw new Error('useLifeLink must be used inside LifeLinkProvider');
  return ctx;
}
