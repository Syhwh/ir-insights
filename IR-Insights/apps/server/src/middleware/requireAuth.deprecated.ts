import type { Request, Response, NextFunction } from 'express';
import type { AuthContext } from '../modules/auth/auth-context';
import { UnauthorizedError } from '../lib/errors';

const verifyToken = (token: string): AuthContext | null => {
  // JWT verification comes with the login/auth slice. For now, every token is
  // rejected so protected routes fail closed instead of trusting fake claims.
  if (!token) return null;
  return null;
};

export const requireAuth = (req: Request, _res: Response, next: NextFunction) => {
  const authorization = req.headers['authorization'] ?? (req.headers['Authorization'] as string);

  if (!authorization || !authorization.startsWith('Bearer ')) {
    next(new UnauthorizedError());
    return;
  }

  const token = authorization.split(' ')[1];
  const auth = token ? verifyToken(token) : null;

  if (!auth) {
    next(new UnauthorizedError());
    return;
  }

  req.auth = auth;
  next();
};
