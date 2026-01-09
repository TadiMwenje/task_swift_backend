// backend/src/controllers/branches.controller.ts
import { Response } from 'express';
import { AuthRequest } from '../../shared/types/api.types';
import { query } from '../config/database.config';

export class BranchesController {
  async getBranches(req: AuthRequest, res: Response) {
    try {
      const user = req.user!;

      let queryText = `
        SELECT b.*, 
               u.name as manager_name,
               COUNT(DISTINCT t.id) as task_count,
               COUNT(DISTINCT e.id) as employee_count
        FROM branches b
        LEFT JOIN users u ON b.manager_id = u.id
        LEFT JOIN tasks t ON b.id = t.branch_id
        LEFT JOIN users e ON b.id = e.branch_id
      `;

      // Role-based filtering
      if (user.role === 'staff' || user.role === 'team-leader') {
        queryText += ` WHERE b.id = $1`;
        const result = await query(
          queryText + ' GROUP BY b.id, u.name',
          [user.branchId]
        );
        return res.json(result.rows);
      }

      queryText += ' GROUP BY b.id, u.name ORDER BY b.name';
      const result = await query(queryText);
      res.json(result.rows);
    } catch (error) {
      console.error('Get branches error:', error);
      res.status(500).json({ error: 'Failed to fetch branches' });
    }
  }

  async getBranchById(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;

      const result = await query(
        `SELECT b.*, 
                u.name as manager_name,
                u.email as manager_email
         FROM branches b
         LEFT JOIN users u ON b.manager_id = u.id
         WHERE b.id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Branch not found' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch branch' });
    }
  }

  async createBranch(req: AuthRequest, res: Response) {
    try {
      const { name, location, managerId } = req.body;

      const result = await query(
        `INSERT INTO branches (name, location, manager_id)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [name, location, managerId]
      );

      res.status(201).json(result.rows[0]);
    } catch (error) {
      console.error('Create branch error:', error);
      res.status(500).json({ error: 'Failed to create branch' });
    }
  }

  async updateBranch(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const { name, location, managerId } = req.body;

      const result = await query(
        `UPDATE branches 
         SET name = $1, location = $2, manager_id = $3, updated_at = NOW()
         WHERE id = $4
         RETURNING *`,
        [name, location, managerId, id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Branch not found' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update branch' });
    }
  }
}