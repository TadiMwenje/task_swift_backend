// backend/src/controllers/escalations.controller.ts
import { Response } from 'express';
import { AuthRequest } from '../../shared/types/api.types';
import { query } from '../config/database.config';
import { EscalationStatus } from '../../shared/types/escalation.types';

export class EscalationsController {
  async getEscalations(req: AuthRequest, res: Response) {
    try {
      const user = req.user!;
      const { status, severity, branchId } = req.query;

      let queryText = `
        SELECT e.*, 
               u1.name as reported_by_name,
               u2.name as assigned_to_name,
               b.name as branch_name
        FROM escalations e
        LEFT JOIN users u1 ON e.reported_by = u1.id
        LEFT JOIN users u2 ON e.assigned_to = u2.id
        LEFT JOIN branches b ON e.branch_id = b.id
        WHERE 1=1
      `;
      const params: any[] = [];
      let paramIndex = 1;

      // Role-based filtering
      if (user.role === 'staff') {
        queryText += ` AND e.reported_by = $${paramIndex}`;
        params.push(user.id);
        paramIndex++;
      } else if (user.role === 'team-leader' && user.branchId) {
        queryText += ` AND e.branch_id = $${paramIndex}`;
        params.push(user.branchId);
        paramIndex++;
      }

      if (status) {
        queryText += ` AND e.status = $${paramIndex}`;
        params.push(status);
        paramIndex++;
      }

      if (severity) {
        queryText += ` AND e.severity = $${paramIndex}`;
        params.push(severity);
        paramIndex++;
      }

      queryText += ' ORDER BY e.created_at DESC';

      const result = await query(queryText, params);
      res.json(result.rows);
    } catch (error) {
      console.error('Get escalations error:', error);
      res.status(500).json({ error: 'Failed to fetch escalations' });
    }
  }

  async createEscalation(req: AuthRequest, res: Response) {
    try {
      const user = req.user!;
      const { title, description, severity, branchId } = req.body;

      const result = await query(
        `INSERT INTO escalations 
         (title, description, severity, status, reported_by, branch_id)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [
          title,
          description,
          severity,
          EscalationStatus.OPEN,
          user.id,
          branchId || user.branchId
        ]
      );

      res.status(201).json(result.rows[0]);
    } catch (error) {
      console.error('Create escalation error:', error);
      res.status(500).json({ error: 'Failed to create escalation' });
    }
  }

  async updateEscalation(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const updates = req.body;

      const fields = Object.keys(updates);
      const values = Object.values(updates);
      
      const setClause = fields.map((field, index) => 
        `${field} = $${index + 1}`
      ).join(', ');

      values.push(id);
      
      const result = await query(
        `UPDATE escalations SET ${setClause}, updated_at = NOW() 
         WHERE id = $${values.length} 
         RETURNING *`,
        values
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Escalation not found' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update escalation' });
    }
  }
}