// backend/src/types/task.types.ts
export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  due_date: string;
  assigned_to: string;
  branch_id: string;
  created_by: string;
  created_at: Date;
  updated_at: Date;
  completed_at?: Date;
}

export interface TaskFilters {
  userId?: string;
  userRole?: string;
  branch?: string;
  status?: string;
  priority?: string;
  assignedTo?: string;
}

export interface TaskStats {
  total: number;
  completed: number;
  pending: number;
  inProgress: number;
  overdue: number;
}