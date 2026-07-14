export type Role = 'IR_ADMIN' | 'ANALYST' | 'READ_ONLY';

export type AuthContext = {
  userId: string;
  orgId: string;
  role: Role;
};