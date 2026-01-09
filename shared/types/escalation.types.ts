// backend/src/types/escalation.types.ts
export enum EscalationStatus {
  OPEN = 'open',
  IN_PROGRESS = 'in-progress',
  RESOLVED = 'resolved',
  CLOSED = 'closed'
}

export enum EscalationSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export interface Escalation {
  id: string;
  title: string;
  description: string;
  severity: EscalationSeverity;
  status: EscalationStatus;
  reported_by: string;
  assigned_to?: string;
  branch_id: string;
  created_at: Date;
  updated_at: Date;
  resolved_at?: Date;
}