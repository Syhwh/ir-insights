import { RequestHandler, Router } from 'express';
import { PositionRouterControllers } from './positions.controller';
import { Authorize } from '../../auth/presentation/requirePermission';

export const createPositionsRouter = (
  authenticate: RequestHandler,
  authorizeRead: Authorize,
  controllers: PositionRouterControllers,
) => {
  const router = Router();
  router.get('/:id', authenticate, authorizeRead('positions', 'read'), controllers.getPositionById);

  return router;
};
