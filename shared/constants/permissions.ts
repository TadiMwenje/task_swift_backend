// backend/src/constants/permissions.ts
export const PERMISSIONS = {
  // Task permissions
  TASK_CREATE: 'task:create',
  TASK_READ: 'task:read',
  TASK_UPDATE: 'task:update',
  TASK_DELETE: 'task:delete',
  TASK_ASSIGN: 'task:assign',
  TASK_READ_ALL: 'task:read_all',
  
  // Branch permissions
  BRANCH_VIEW_ALL: 'branch:view_all',
  BRANCH_MANAGE: 'branch:manage',
  BRANCH_VIEW_ASSIGNED: 'branch:view_assigned',
  
  // Checklist permissions
  CHECKLIST_CREATE: 'checklist:create',
  CHECKLIST_READ: 'checklist:read',
  CHECKLIST_UPDATE: 'checklist:update',
  CHECKLIST_DELETE: 'checklist:delete',
  CHECKLIST_COMPLETE: 'checklist:complete',
  
  // Escalation permissions
  ESCALATION_CREATE: 'escalation:create',
  ESCALATION_READ: 'escalation:read',
  ESCALATION_UPDATE: 'escalation:update',
  ESCALATION_RESOLVE: 'escalation:resolve',
  ESCALATION_DELETE: 'escalation:delete',
  
  // User permissions
  USER_VIEW_ALL: 'user:view_all',
  USER_VIEW_TEAM: 'user:view_team',
  USER_VIEW_SELF: 'user:view_self',
  USER_MANAGE: 'user:manage',
  
  // Analytics permissions
  ANALYTICS_VIEW_ALL: 'analytics:view_all',
  ANALYTICS_VIEW_TEAM: 'analytics:view_team',
  ANALYTICS_EXPORT: 'analytics:export',
} as const;

export type Permission = typeof PERMISSIONS[keyof typeof PERMISSIONS];

export const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  manager: [
    PERMISSIONS.TASK_CREATE,
    PERMISSIONS.TASK_READ,
    PERMISSIONS.TASK_READ_ALL,
    PERMISSIONS.TASK_UPDATE,
    PERMISSIONS.TASK_DELETE,
    PERMISSIONS.TASK_ASSIGN,
    PERMISSIONS.BRANCH_VIEW_ALL,
    PERMISSIONS.BRANCH_MANAGE,
    PERMISSIONS.CHECKLIST_CREATE,
    PERMISSIONS.CHECKLIST_READ,
    PERMISSIONS.CHECKLIST_UPDATE,
    PERMISSIONS.CHECKLIST_DELETE,
    PERMISSIONS.CHECKLIST_COMPLETE,
    PERMISSIONS.ESCALATION_CREATE,
    PERMISSIONS.ESCALATION_READ,
    PERMISSIONS.ESCALATION_UPDATE,
    PERMISSIONS.ESCALATION_RESOLVE,
    PERMISSIONS.USER_VIEW_ALL,
    PERMISSIONS.USER_MANAGE,
    PERMISSIONS.ANALYTICS_VIEW_ALL,
    PERMISSIONS.ANALYTICS_EXPORT,
  ],
  'team-leader': [
    PERMISSIONS.TASK_CREATE,
    PERMISSIONS.TASK_READ,
    PERMISSIONS.TASK_UPDATE,
    PERMISSIONS.TASK_ASSIGN,
    PERMISSIONS.BRANCH_VIEW_ASSIGNED,
    PERMISSIONS.CHECKLIST_READ,
    PERMISSIONS.CHECKLIST_COMPLETE,
    PERMISSIONS.ESCALATION_CREATE,
    PERMISSIONS.ESCALATION_READ,
    PERMISSIONS.ESCALATION_UPDATE,
    PERMISSIONS.USER_VIEW_TEAM,
    PERMISSIONS.ANALYTICS_VIEW_TEAM,
  ],
  staff: [
    PERMISSIONS.TASK_READ,
    PERMISSIONS.BRANCH_VIEW_ASSIGNED,
    PERMISSIONS.CHECKLIST_READ,
    PERMISSIONS.CHECKLIST_COMPLETE,
    PERMISSIONS.ESCALATION_CREATE,
    PERMISSIONS.ESCALATION_READ,
    PERMISSIONS.USER_VIEW_SELF,
  ],
  admin: [
    PERMISSIONS.TASK_CREATE,
    PERMISSIONS.TASK_READ,
    PERMISSIONS.TASK_READ_ALL,
    PERMISSIONS.TASK_UPDATE,
    PERMISSIONS.TASK_DELETE,
    PERMISSIONS.TASK_ASSIGN,
    PERMISSIONS.BRANCH_VIEW_ALL,
    PERMISSIONS.BRANCH_MANAGE,
    PERMISSIONS.CHECKLIST_CREATE,
    PERMISSIONS.CHECKLIST_READ,
    PERMISSIONS.CHECKLIST_UPDATE,
    PERMISSIONS.CHECKLIST_DELETE,
    PERMISSIONS.CHECKLIST_COMPLETE,
    PERMISSIONS.ESCALATION_CREATE,
    PERMISSIONS.ESCALATION_READ,
    PERMISSIONS.ESCALATION_UPDATE,
    PERMISSIONS.ESCALATION_RESOLVE,
    PERMISSIONS.ESCALATION_DELETE,
    PERMISSIONS.USER_VIEW_ALL,
    PERMISSIONS.USER_MANAGE,
    PERMISSIONS.ANALYTICS_VIEW_ALL,
    PERMISSIONS.ANALYTICS_EXPORT,
  ],
};

export function hasPermission(role: string | undefined, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(permission) || false;
}

export function hasAnyPermission(role: string | undefined, permissions: Permission[]): boolean {
  if (!role) return false;
  return permissions.some(permission => hasPermission(role, permission));
}

export function hasAllPermissions(role: string | undefined, permissions: Permission[]): boolean {
  if (!role) return false;
  return permissions.every(permission => hasPermission(role, permission));
}