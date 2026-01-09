// backend/src/types/user.types.ts
export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  role: 'manager' | 'team-leader' | 'staff' | 'admin';
  branch_id?: string;
  created_at: Date;
  updated_at: Date;
}