import { Request, Response, RequestHandler, NextFunction } from 'express';
import { ForbiddenError, UnauthorizedError } from '../../../lib/errors';
import { Action, isAllowed, Resource } from '../domain/permissions';

export type Authorize = (resource: Resource, action: Action) => RequestHandler;

export const createRequirePermission: Authorize = (
  resource: Resource,
  action: Action,
): RequestHandler => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.auth) {
      next(new UnauthorizedError());
      return;
    }

    if (!isAllowed(req.auth.role, resource, action)) {
      next(new ForbiddenError());
      return;
    }

    next();
  };
};
