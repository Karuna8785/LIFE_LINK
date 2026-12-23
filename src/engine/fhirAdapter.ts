import type { BloodBatch, DonorProfile, EmergencyRequest, HospitalFacility } from '../types';

export interface FhirResource {
  resourceType: string;
  id: string;
  meta?: { lastUpdated: string; profile?: string[] };
  [key: string]: unknown;
}

export interface FhirBundle {
  resourceType: 'Bundle';
  id: string;
  type: 'collection' | 'transaction';
  timestamp: string;
  total: number;
  entry: Array<{ fullUrl: string; resource: FhirResource }>;
}

export function toFhirOrganization(hospital: HospitalFacility): FhirResource {
  return {
    resourceType: 'Organization',
    id: hospital.id,
    meta: {
      lastUpdated: new Date().toISOString(),
      profile: ['http://hl7.org/fhir/StructureDefinition/Organization'],
    },
    identifier: [{ system: 'urn:lifelink:facility-code', value: hospital.code }],
    active: hospital.active24x7,
    name: hospital.name,
    type: [
      {
        coding: [
          {
            system: 'http://terminology.hl7.org/CodeSystem/organization-type',
            code: hospital.type === 'TRAUMA_CENTER' ? 'prov' : 'dept',
            display: hospital.type.replace(/_/g, ' '),
          },
        ],
      },
    ],
    telecom: [{ system: 'phone', value: hospital.phone, use: 'work' }],
    address: [{ text: hospital.address, city: hospital.city }],
  };
}

export function toFhirBiologicallyDerivedProduct(batch: BloodBatch): FhirResource {
  return {
    resourceType: 'BiologicallyDerivedProduct',
    id: batch.id,
    meta: { lastUpdated: batch.collectedAt },
    identifier: [{ system: 'urn:lifelink:lot', value: batch.lotNumber }],
    productCategory: 'blood',
    productCode: {
      coding: [
        {
          system: 'urn:lifelink:blood-component',
          code: batch.component,
          display: `${batch.bloodGroup} ${batch.component.replace(/_/g, ' ')}`,
        },
      ],
    },
    status: batch.status === 'AVAILABLE' ? 'available' : 'unavailable',
    quantity: batch.units,
    collection: {
      collectedDateTime: batch.collectedAt,
      source: { reference: `Patient/${batch.donorId}` },
    },
    storage: [
      {
        description: `Cold-chain monitored (${batch.currentTempC}°C)`,
        temperature: batch.currentTempC,
        scale: 'celsius',
        duration: {
          start: batch.collectedAt,
          end: batch.expiresAt,
        },
      },
    ],
  };
}

export function toFhirServiceRequest(emergency: EmergencyRequest): FhirResource {
  return {
    resourceType: 'ServiceRequest',
    id: emergency.id,
    meta: { lastUpdated: emergency.updatedAt },
    identifier: [{ system: 'urn:lifelink:sos', value: emergency.ticketCode }],
    status: emergency.status === 'DELIVERED' || emergency.status === 'RESOLVED' ? 'completed' : 'active',
    intent: 'order',
    priority:
      emergency.severity === 'P1_CRITICAL'
        ? 'stat'
        : emergency.severity === 'P2_URGENT'
          ? 'asap'
          : 'routine',
    code: {
      coding: [
        {
          system: 'urn:lifelink:transfusion-order',
          code: `${emergency.bloodGroup}-${emergency.component}`,
          display: `${emergency.unitsRequested}u ${emergency.bloodGroup} ${emergency.component}`,
        },
      ],
    },
    subject: { reference: `Patient/${emergency.patientRef}` },
    requester: { reference: `Organization/${emergency.hospitalId}`, display: emergency.hospitalName },
    reasonCode: [{ text: emergency.diagnosis }],
    authoredOn: emergency.createdAt,
  };
}

export function toFhirDonorPatient(donor: DonorProfile): FhirResource {
  return {
    resourceType: 'Patient',
    id: donor.id,
    active: donor.status === 'ELIGIBLE',
    name: [{ text: donor.fullName }],
    telecom: [
      { system: 'phone', value: donor.phone },
      { system: 'email', value: donor.email },
    ],
    gender: donor.gender === 'M' ? 'male' : donor.gender === 'F' ? 'female' : 'other',
    address: [{ city: donor.city }],
    extension: [
      { url: 'urn:lifelink:blood-group', valueString: donor.bloodGroup },
      { url: 'urn:lifelink:donor-tier', valueString: donor.tier },
      { url: 'urn:lifelink:cmv-negative', valueBoolean: donor.cmvNegative },
    ],
  };
}

export function buildRegionalFhirBundle(params: {
  hospitals: HospitalFacility[];
  batches: BloodBatch[];
  emergencies: EmergencyRequest[];
  donors: DonorProfile[];
}): FhirBundle {
  const resources: FhirResource[] = [
    ...params.hospitals.map(toFhirOrganization),
    ...params.batches.slice(0, 20).map(toFhirBiologicallyDerivedProduct),
    ...params.emergencies.map(toFhirServiceRequest),
    ...params.donors.slice(0, 10).map(toFhirDonorPatient),
  ];

  return {
    resourceType: 'Bundle',
    id: `LL-FHIR-${Date.now()}`,
    type: 'collection',
    timestamp: new Date().toISOString(),
    total: resources.length,
    entry: resources.map((r) => ({
      fullUrl: `urn:lifelink:${r.resourceType}:${r.id}`,
      resource: r,
    })),
  };
}
