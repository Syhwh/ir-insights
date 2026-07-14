import { RequestHandler, Request, Response, NextFunction } from 'express';
import { AccessTokenService } from '../infrastructure/jwt-access-token.service';
import { UnauthorizedError } from '../../../lib/errors';

const bearerToken = (header: string | undefined): string | null =>
  header?.startsWith('Bearer ') ? header.slice('Bearer '.length) : null;

export const createRequireAuth =
  (accessTokens: AccessTokenService): RequestHandler =>
  async (request: Request, _response: Response, next: NextFunction) => {
    try {
      const token = bearerToken(request.header('Authorization'));
      const authContext = token ? await accessTokens.verify(token) : null;
      if (!authContext) {
        next(new UnauthorizedError());
        return;
      }

      const { userId, organizationId, role } = authContext;
      request.auth = {
        userId,
        orgId: organizationId,
        role,
      };
      next();
    } catch {
      next(new UnauthorizedError());
    }
  };
