// backend/src/routes/users.routes.ts
import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { requirePermission } from '../middleware/role.middleware';
import { PERMISSIONS } from '../../shared/constants/permissions';
import { AuthRequest } from '../../shared/types/api.types';
import { Response } from 'express';
import { query } from '../config/database.config';
import bcrypt from 'bcrypt';

const router = Router();

router.use(authenticate);

// Get all users
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const user = req.user!;
    const { role, branchId } = req.query;

    let queryText = `
      SELECT u.id, u.email, u.name, u.role, u.branch_id, u.created_at,
             b.name as branch_name
      FROM users u
      LEFT JOIN branches b ON u.branch_id = b.id
      WHERE 1=1
    `;
    const params: any[] = [];
    let paramIndex = 1;

    // Role-based filtering
    if (user.role === 'team-leader' && user.branchId) {
      queryText += ` AND u.branch_id = $${paramIndex}`;
      params.push(user.branchId);
      paramIndex++;
    } else if (user.role === 'staff') {
      queryText += ` AND u.id = $${paramIndex}`;
      params.push(user.id);
      paramIndex++;
    }

    if (role) {
      queryText += ` AND u.role = $${paramIndex}`;
      params.push(role);
      paramIndex++;
    }

    if (branchId) {
      queryText += ` AND u.branch_id = $${paramIndex}`;
      params.push(branchId);
      paramIndex++;
    }

    queryText += ' ORDER BY u.name';
    const result = await query(queryText, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Get user by ID
router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const result = await query(
      `SELECT u.id, u.email, u.name, u.role, u.branch_id, u.created_at,
              b.name as branch_name
       FROM users u
       LEFT JOIN branches b ON u.branch_id = b.id
       WHERE u.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Create user
router.post('/', requirePermission(PERMISSIONS.USER_MANAGE), async (req: AuthRequest, res: Response) => {
  try {
    const { email, password, name, role, branchId } = req.body;

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await query(
      `INSERT INTO users (email, password, name, role, branch_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, email, name, role, branch_id, created_at`,
      [email, hashedPassword, name, role, branchId]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// Update user
router.put('/:id', requirePermission(PERMISSIONS.USER_MANAGE), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { name, role, branchId } = req.body;

    const result = await query(
      `UPDATE users 
       SET name = COALESCE($1, name),
           role = COALESCE($2, role),
           branch_id = COALESCE($3, branch_id),
           updated_at = NOW()
       WHERE id = $4
       RETURNING id, email, name, role, branch_id, updated_at`,
      [name, role, branchId, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update user' });
  }
});

export { router as usersRouter };