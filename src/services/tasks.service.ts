// backend/src/services/tasks.service.ts
import { db } from '../database/connection';
import { Task, TaskFilters, TaskStats } from '../../shared/types/task.types';
import { hasPermission, PERMISSIONS } from '../../shared/constants/permissions';

export class TasksService {
  async getTasks(filters: TaskFilters): Promise<Task[]> {
    const { userId, userRole, branch, status, priority, assignedTo } = filters;

    let query = db.select('*').from('tasks');

    // Apply role-based filtering
    if (!hasPermission(userRole, PERMISSIONS.TASK_READ_ALL)) {
      // Staff can only see their own tasks
      query = query.where('assigned_to', userId);
    } else if (hasPermission(userRole, PERMISSIONS.BRANCH_VIEW_ASSIGNED)) {
      // Team leaders see tasks in their branches
      const userBranches = await this.getUserBranches(userId);
      query = query.whereIn('branch_id', userBranches);
    }

    // Apply additional filters
    if (branch && branch !== 'all') {
      query = query.where('branch_id', branch);
    }
    if (status) {
      query = query.where('status', status);
    }
    if (priority) {
      query = query.where('priority', priority);
    }
    if (assignedTo) {
      query = query.where('assigned_to', assignedTo);
    }

    const tasks = await query.orderBy('due_date', 'asc');
    return tasks;
  }

  async getTaskById(taskId: string, userId?: string, userRole?: string): Promise<Task | null> {
    const task = await db.select('*')
      .from('tasks')
      .where('id', taskId)
      .first();

    if (!task) return null;

    // Check permissions
    if (!hasPermission(userRole, PERMISSIONS.TASK_READ_ALL)) {
      if (task.assigned_to !== userId) {
        throw new Error('Unauthorized to view this task');
      }
    }

    return task;
  }

  async createTask(taskData: Partial<Task>): Promise<Task> {
    // Map incoming camelCase fields to DB snake_case columns
    const dbTask: any = {
      title: taskData.title,
      description: taskData.description,
      status: 'pending',
      priority: (taskData as any).priority || null,
      due_date: (taskData as any).dueDate || (taskData as any).due_date || null,
      assigned_to: (taskData as any).assignedTo || (taskData as any).assigned_to || null,
      branch_id: (taskData as any).branchId || (taskData as any).branch_id || null,
      created_by: (taskData as any).createdBy || (taskData as any).created_by || null,
      created_at: new Date(),
      updated_at: new Date(),
    };

    const [task] = await db('tasks')
      .insert(dbTask)
      .returning('*');

    // Send notification to assigned user
    // await this.notificationService.sendTaskAssignedNotification(task);

    return task;
  }

  async updateTask(
    taskId: string, 
    updates: Partial<Task>, 
    userId?: string, 
    userRole?: string
  ): Promise<Task> {
    // Check permissions
    const task = await this.getTaskById(taskId, userId, userRole);
    if (!task) {
      throw new Error('Task not found');
    }

    if (!hasPermission(userRole, PERMISSIONS.TASK_UPDATE)) {
      throw new Error('Unauthorized to update this task');
    }

    // Normalize update keys from camelCase to snake_case where applicable
    const updateObj: any = {
      updated_at: new Date(),
    };
    if ((updates as any).title !== undefined) updateObj.title = (updates as any).title;
    if ((updates as any).description !== undefined) updateObj.description = (updates as any).description;
    if ((updates as any).status !== undefined) updateObj.status = (updates as any).status;
    if ((updates as any).priority !== undefined) updateObj.priority = (updates as any).priority;
    if ((updates as any).dueDate !== undefined) updateObj.due_date = (updates as any).dueDate;
    if ((updates as any).due_date !== undefined) updateObj.due_date = (updates as any).due_date;
    if ((updates as any).assignedTo !== undefined) updateObj.assigned_to = (updates as any).assignedTo;
    if ((updates as any).assigned_to !== undefined) updateObj.assigned_to = (updates as any).assigned_to;
    if ((updates as any).branchId !== undefined) updateObj.branch_id = (updates as any).branchId;
    if ((updates as any).branch_id !== undefined) updateObj.branch_id = (updates as any).branch_id;

    const [updatedTask] = await db('tasks')
      .where('id', taskId)
      .update(updateObj)
      .returning('*');

    return updatedTask;
  }

  async deleteTask(taskId: string, userId?: string, userRole?: string): Promise<void> {
    if (!hasPermission(userRole, PERMISSIONS.TASK_DELETE)) {
      throw new Error('Unauthorized to delete tasks');
    }

    await db('tasks').where('id', taskId).delete();
  }

  async getTaskStats(userId?: string, userRole?: string, branch?: string): Promise<TaskStats> {
    let query = db('tasks');

    // Apply role-based filtering
    if (!hasPermission(userRole, PERMISSIONS.TASK_READ_ALL)) {
      query = query.where('assigned_to', userId);
    } else if (branch && branch !== 'all') {
      query = query.where('branch_id', branch);
    }

    const stats = await query
      .select(
        db.raw('COUNT(*) as total'),
        db.raw("COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed"),
        db.raw("COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending"),
        db.raw("COUNT(CASE WHEN status = 'in-progress' THEN 1 END) as in_progress"),
        db.raw("COUNT(CASE WHEN due_date < NOW() AND status != 'completed' THEN 1 END) as overdue")
      )
      .first();

    return {
      total: parseInt(stats.total),
      completed: parseInt(stats.completed),
      pending: parseInt(stats.pending),
      inProgress: parseInt(stats.in_progress),
      overdue: parseInt(stats.overdue),
    };
  }

  private async getUserBranches(userId?: string): Promise<string[]> {
    if (!userId) return [];
    const branches = await db('user_branches')
      .select('branch_id')
      .where('user_id', userId);
    return branches.map(b => b.branch_id);
  }
}