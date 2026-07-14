import type { Role } from '../auth-context';

export type Resource = 'positions';
export type Action = 'read' | 'write' | 'manage';

export const rolePermissions: Record<Role, Partial<Record<Resource, Action[]>>> = {
  IR_ADMIN: {
    positions: ['read', 'write', 'manage'],
  },
  ANALYST: {
    positions: ['read', 'write'],
  },
  READ_ONLY: {
    positions: ['read'],
  },
};

export function isAllowed(role: Role, resource: Resource, action: Action): boolean {
  return rolePermissions[role][resource]?.includes(action) ?? false;
}
