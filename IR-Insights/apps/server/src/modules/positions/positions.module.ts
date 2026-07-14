import { RequestHandler, Router } from 'express';
import type { AuthContext } from '../auth/auth-context';
import { PositionModel } from './infrastructure/persistence/position.model';
import { createMongoPositionRepository } from './infrastructure/persistence/positions.mongodb.repository';
import { createPositionsController } from './presentation/positions.controller';
import { createPositionsRouter } from './presentation/positions.route';
import { Authorize } from '../auth/presentation/requirePermission';

export interface PositionModule {
  router: Router;
}

type Dependencies = {
  authenticate: RequestHandler;
  authorize: Authorize;
};

export const createPositionModule = ({ authenticate, authorize }: Dependencies): PositionModule => {
  const controllers = createPositionsController({
    createPositionRepository: (auth: AuthContext) =>
      createMongoPositionRepository({ positionModel: PositionModel, auth }),
  });

  const router = createPositionsRouter(authenticate, authorize, controllers);
  return {
    router,
  };
};
