// backend/src/controllers/tasks.controller.ts
import { Request, Response, NextFunction } from 'express';
import { TasksService } from '../services/tasks.service';
import { AuthRequest } from '../../shared/types/api.types';

const tasksService = new TasksService();

export class TasksController {
  async getAllTasks(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { branch, status, priority, assignedTo } = req.query;
      const userId = req.user?.id;
      const userRole = req.user?.role;

      const tasks = await tasksService.getTasks({
        userId,
        userRole,
        branch: branch as string,
        status: status as string,
        priority: priority as string,
        assignedTo: assignedTo as string,
      });

      res.json({ success: true, data: tasks });
    } catch (error) {
      next(error);
    }
  }

  async getTaskById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const userId = req.user?.id;
      const userRole = req.user?.role;

      const task = await tasksService.getTaskById(id, userId, userRole);

      if (!task) {
        return res.status(404).json({ 
          success: false, 
          error: 'Task not found' 
        });
      }

      res.json({ success: true, data: task });
    } catch (error) {
      next(error);
    }
  }

  async createTask(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const taskData = req.body;
      const createdBy = req.user?.id;

      const task = await tasksService.createTask({
        ...taskData,
        createdBy,
      });

      res.status(201).json({ 
        success: true, 
        data: task,
        message: 'Task created successfully' 
      });
    } catch (error) {
      next(error);
    }
  }

  async updateTask(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const updates = req.body;
      const userId = req.user?.id;
      const userRole = req.user?.role;

      const task = await tasksService.updateTask(id, updates, userId, userRole);

      res.json({ 
        success: true, 
        data: task,
        message: 'Task updated successfully' 
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteTask(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const userId = req.user?.id;
      const userRole = req.user?.role;

      await tasksService.deleteTask(id, userId, userRole);

      res.json({ 
        success: true, 
        message: 'Task deleted successfully' 
      });
    } catch (error) {
      next(error);
    }
  }

  async getTaskStats(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.id;
      const userRole = req.user?.role;
      const { branch } = req.query;

      const stats = await tasksService.getTaskStats(userId, userRole, branch as string);

      res.json({ success: true, data: stats });
    } catch (error) {
      next(error);
    }
  }
}