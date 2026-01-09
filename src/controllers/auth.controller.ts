// backend/src/controllers/auth.controller.ts
import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { query } from '../config/database.config';
import { User } from '../../shared/types/user.types';

export class AuthController {
  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;

      // Get user from database
      const result = await query(
        'SELECT * FROM users WHERE email = $1',
        [email]
      );

      if (result.rows.length === 0) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const user = result.rows[0];

      // Verify password
      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      // Generate JWT token
      const token = (jwt as any).sign(
        { 
          id: user.id, 
          email: user.email, 
          name: user.name,
          role: user.role,
          branchId: user.branch_id
        },
        process.env.JWT_SECRET as any,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' } as any
      );

      // Remove password from response
      const { password: _, ...userWithoutPassword } = user;

      res.json({
        token,
        user: userWithoutPassword
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async ssoLogin(req: Request, res: Response) {
    try {
      const { email, hrToken } = req.body;

      // Verify token with Great People HR system
      // const hrUser = await verifyHRToken(hrToken);
      
      // Get or create user
      const result = await query(
        'SELECT * FROM users WHERE email = $1',
        [email]
      );

      let user;
      if (result.rows.length === 0) {
        // Create new user from HR data
        const newUser = await query(
          `INSERT INTO users (email, name, role, branch_id) 
           VALUES ($1, $2, $3, $4) 
           RETURNING *`,
          [email, 'New User', 'staff', null]
        );
        user = newUser.rows[0];
      } else {
        user = result.rows[0];
      }

      // Generate JWT token
      const token = (jwt as any).sign(
        { 
          id: user.id, 
          email: user.email, 
          name: user.name,
          role: user.role,
          branchId: user.branch_id
        },
        process.env.JWT_SECRET as any,
        { expiresIn: '7d' } as any
      );

      res.json({ token, user });
    } catch (error) {
      console.error('SSO login error:', error);
      res.status(500).json({ error: 'SSO authentication failed' });
    }
  }

  async getProfile(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      
      const result = await query(
        'SELECT id, email, name, role, branch_id FROM users WHERE id = $1',
        [userId]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json(result.rows[0]);
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}
