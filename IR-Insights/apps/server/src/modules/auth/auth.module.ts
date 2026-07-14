import { RequestHandler, Router } from 'express';
import { createAccessTokenService } from './infrastructure/jwt-access-token.service';
import { createRequireAuth } from './presentation/requireAuth';
import { Authorize, createRequirePermission } from './presentation/requirePermission';

export interface AuthModuleConfig {
  accessTokenSecret: string;
  accessTokenTtlSeconds: number;
  issuer: string;
  audience: string;
}

export interface AuthModuleDependencies {
  config: AuthModuleConfig;
}

export interface AuthModule {
  authRouter: Router | null; //null while we create the auth router
  /** Request authentication middleware for every protected module. */
  authenticate: RequestHandler;
  authorize: Authorize
}

export const createAuthModule = (dependencies: AuthModuleDependencies): AuthModule => {
  const { config } = dependencies;
  const accessTokenService = createAccessTokenService({
    secret: config.accessTokenSecret,
    ttlSeconds: config.accessTokenTtlSeconds,
    issuer: config.issuer,
    audience: config.audience,
  });
  const authenticate = createRequireAuth(accessTokenService);
  const authorize = createRequirePermission;

  const authRouter = null;
  return {
    authRouter,
    authenticate,
    authorize
  };
};
