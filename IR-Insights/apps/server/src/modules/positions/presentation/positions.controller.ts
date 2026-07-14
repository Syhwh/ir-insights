import type { RequestHandler } from 'express';
import type { ApiSuccess } from '@ir-insights/shared';
import type { AuthContext } from '../../auth/auth-context';
import type { Position, PositionRepository } from '../domain';
import { BadRequestError, UnauthorizedError } from '../../../lib/errors';
import { createGetPositionByIdUseCase } from '../application/get-position-by-id';

export interface PositionRouterControllers {
  getPositionById: RequestHandler;
}

type Dependencies = {
  createPositionRepository: (auth: AuthContext) => PositionRepository;
};

export const createPositionsController = ({
  createPositionRepository,
}: Dependencies): PositionRouterControllers => {
  return {
    getPositionById: async (req, res, next) => {
      try {
        if (!req.auth) {
          throw new UnauthorizedError();
        }

        const positionRepository = createPositionRepository(req.auth);
        const getPositionById = createGetPositionByIdUseCase({ positionRepository });
        const positionId = req.params.id;

        if (!positionId) {
          throw new BadRequestError('Position id is required');
        }

        const position = await getPositionById(positionId);

        const body: ApiSuccess<Position> = {
          ok: true,
          data: position,
        };

        res.status(200).json(body);
      } catch (err) {
        next(err);
      }
    },
  };
};
