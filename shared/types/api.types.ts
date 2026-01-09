// backend/src/types/api.types.ts
import { Request } from 'express';
import { UserRole } from '../constants/roles.js';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: UserRole;
    name: string;
    branchId?: string;
  };
}