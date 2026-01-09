// backend/src/constants/roles.ts
export const ROLES = {
  MANAGER: 'manager',
  TEAM_LEADER: 'team-leader',
  STAFF: 'staff',
  ADMIN: 'admin',
} as const;

export type UserRole = typeof ROLES[keyof typeof ROLES];