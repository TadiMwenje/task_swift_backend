// backend/src/routes/analytics.routes.ts
import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/role.middleware';
import { PERMISSIONS } from '../../shared/constants/permissions';
import { AuthRequest } from '../../shared/types/api.types';
import { Response } from 'express';
import { query } from '../config/database.config';

const router = Router();

router.use(authenticate);

// Get dashboard analytics
router.get('/dashboard', async (req: AuthRequest, res: Response) => {
  try {
    const user = req.user!;
    const { branchId } = req.query;

    let whereClause = '';
    const params: any[] = [];

    if (user.role === 'staff') {
      whereClause = 'WHERE t.assigned_to = $1';
      params.push(user.id);
    } else if (user.role === 'team-leader' && user.branchId) {
      whereClause = 'WHERE t.branch_id = $1';
      params.push(user.branchId);
    } else if (branchId) {
      whereClause = 'WHERE t.branch_id = $1';
      params.push(branchId);
    }

    const taskStats = await query(
      `SELECT 
         COUNT(*) as total,
         COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed,
         COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending,
         COUNT(CASE WHEN status = 'in-progress' THEN 1 END) as in_progress,
         COUNT(CASE WHEN due_date < NOW() AND status != 'completed' THEN 1 END) as overdue
       FROM tasks t ${whereClause}`,
      params
    );

    const escalationStats = await query(
      `SELECT 
         COUNT(*) as total,
         COUNT(CASE WHEN status = 'open' THEN 1 END) as open,
         COUNT(CASE WHEN status = 'resolved' THEN 1 END) as resolved
       FROM escalations ${whereClause.replace('t.', 'escalations.')}`,
      params
    );

    res.json({
      tasks: taskStats.rows[0],
      escalations: escalationStats.rows[0]
    });
  } catch (error) {
    console.error('Dashboard analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

// Get task trends
router.get('/tasks/trends', requirePermission(PERMISSIONS.ANALYTICS_VIEW_TEAM), async (req: AuthRequest, res: Response) => {
  try {
    const user = req.user!;
    const { days = 30, branchId } = req.query;

    let whereClause = `WHERE t.created_at >= NOW() - INTERVAL '${days} days'`;
    const params: any[] = [];

    if (user.role === 'team-leader' && user.branchId) {
      whereClause += ' AND t.branch_id = $1';
      params.push(user.branchId);
    } else if (branchId) {
      whereClause += ' AND t.branch_id = $1';
      params.push(branchId);
    }

    const result = await query(
      `SELECT 
         DATE(t.created_at) as date,
         COUNT(*) as total,
         COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed
       FROM tasks t
       ${whereClause}
       GROUP BY DATE(t.created_at)
       ORDER BY date`,
      params
    );

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch task trends' });
  }
});

// Get branch performance
router.get('/branches/performance', requirePermission(PERMISSIONS.ANALYTICS_VIEW_ALL), async (req: AuthRequest, res: Response) => {
  try {
    const result = await query(`
      SELECT 
        b.id,
        b.name,
        COUNT(DISTINCT t.id) as total_tasks,
        COUNT(DISTINCT CASE WHEN t.status = 'completed' THEN t.id END) as completed_tasks,
        COUNT(DISTINCT e.id) as total_escalations,
        AVG(EXTRACT(EPOCH FROM (t.completed_at - t.created_at))/3600) as avg_completion_hours
      FROM branches b
      LEFT JOIN tasks t ON b.id = t.branch_id
      LEFT JOIN escalations e ON b.id = e.branch_id
      GROUP BY b.id, b.name
      ORDER BY b.name
    `);

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch branch performance' });
  }
});

export { router as analyticsRouter };