import type { Request, Response, NextFunction, RequestHandler } from 'express';
import type { Role } from '../modules/auth/auth-context';
import { ForbiddenError, UnauthorizedError } from '../lib/errors';

export type Resource = 'positions';
export type Action = 'read' | 'write' | 'manage';

const rolePermissions: Record<Role, Partial<Record<Resource, Action[]>>> = {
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

export const requirePermission = (resource: Resource, action: Action): RequestHandler => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.auth) {
      next(new UnauthorizedError());
      return;
    }

    const allowedActions = rolePermissions[req.auth.role][resource] ?? [];
    if (!allowedActions.includes(action)) {
      next(new ForbiddenError());
      return;
    }

    next();
  };
};
