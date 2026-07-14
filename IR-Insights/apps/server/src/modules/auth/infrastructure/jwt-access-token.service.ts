import { SignJWT, jwtVerify } from 'jose';

import type { Role } from '../auth-context';

const ROLES = ['IR_ADMIN', 'ANALYST', 'READ_ONLY'] as const;
const ROLE_VALUES: readonly string[] = ROLES;

const isRole = (value: unknown): value is Role =>
  typeof value === 'string' && ROLE_VALUES.includes(value);

export interface AccessTokenClaims {
  userId: string;
  organizationId: string;
  role: Role;
}

export type TokenConfiguration = {
  secret: string;
  ttlSeconds: number;
  issuer: string;
  audience: string;
};

export interface AccessTokenService {
  signToken(
    payload: AccessTokenClaims,
  ): Promise<{
    token: string;
    ttlSeconds: number;
  }>;

  verify(token: string): Promise<AccessTokenClaims | null>;
}

export const createAccessTokenService = ({
  secret,
  ttlSeconds,
  issuer,
  audience,
}: TokenConfiguration): AccessTokenService => {
  const secretKey = new TextEncoder().encode(secret);

  return {
    async signToken(payload: AccessTokenClaims) {
      const token = await new SignJWT({
        userId: payload.userId,
        organizationId: payload.organizationId,
        role: payload.role,
      })
        .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
        .setIssuedAt()
        .setExpirationTime(`${ttlSeconds}s`)
        .setIssuer(issuer)
        .setAudience(audience)
        .sign(secretKey);

      return {
        token,
        ttlSeconds,
      };
    },

    async verify(token: string) {
      try {
        const { payload } = await jwtVerify(token, secretKey, {
          issuer,
          audience,
          algorithms: ['HS256'],
        });

        if (
          typeof payload.userId !== 'string' ||
          typeof payload.organizationId !== 'string' ||
          !isRole(payload.role)
        ) {
          return null;
        }

        return {
          userId: payload.userId,
          organizationId: payload.organizationId,
          role: payload.role,
        };
      } catch {
        return null;
      }
    },
  };
};
