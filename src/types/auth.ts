export type UserRole = 'COMMAND_COORDINATOR' | 'HOSPITAL_ADMIN' | 'DISPATCHER' | 'TRANSPLANT_SPECIALIST';

export interface AuthSession {
  userId: string;
  displayName: string;
  role: UserRole;
  facilityId: string;
  facilityName: string;
  permissions: string[];
}

export type ActiveView =
  | 'overview'
  | 'dispatch'
  | 'inventory'
  | 'donors'
  | 'organs'
  | 'compatibility'
  | 'analytics'
  | 'audit';
