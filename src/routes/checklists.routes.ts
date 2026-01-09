// backend/src/routes/checklists.routes.ts
import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/role.middleware';
import { PERMISSIONS } from '../../shared/constants/permissions';
import { AuthRequest } from '../../shared/types/api.types';
import { Response } from 'express';
import { query } from '../config/database.config';

const router = Router();

router.use(authenticate);

// Get all checklists
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const user = req.user!;
    const { taskId } = req.query;

    let queryText = `
      SELECT c.*, u.name as created_by_name
      FROM checklists c
      LEFT JOIN users u ON c.created_by = u.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (taskId) {
      queryText += ` AND c.task_id = $1`;
      params.push(taskId);
    }

    queryText += ' ORDER BY c.created_at DESC';
    const result = await query(queryText, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch checklists' });
  }
});

// Create checklist
router.post('/', requirePermission(PERMISSIONS.CHECKLIST_CREATE), async (req: AuthRequest, res: Response) => {
  try {
    const user = req.user!;
    const { taskId, title, items } = req.body;

    const result = await query(
      `INSERT INTO checklists (task_id, title, items, created_by)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [taskId, title, JSON.stringify(items), user.id]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create checklist' });
  }
});

// Update checklist
router.put('/:id', requirePermission(PERMISSIONS.CHECKLIST_UPDATE), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { title, items, completed } = req.body;

    const result = await query(
      `UPDATE checklists 
       SET title = COALESCE($1, title), 
           items = COALESCE($2, items),
           completed = COALESCE($3, completed),
           updated_at = NOW()
       WHERE id = $4
       RETURNING *`,
      [title, items ? JSON.stringify(items) : null, completed, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Checklist not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update checklist' });
  }
});

export { router as checklistsRouter };