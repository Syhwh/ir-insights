import { isValidObjectId } from 'mongoose';

import { PositionRepository } from '../../domain/position.repository';
import { PositionModel } from './position.model';
import { toDomainPosition } from './mappers/position.mapper';
import type { AuthContext } from '../../../auth/auth-context';

type Dependencies = {
  positionModel: typeof PositionModel;
  auth: AuthContext;
};
export const createMongoPositionRepository = ({
  positionModel,
  auth,
}: Dependencies): PositionRepository => {
  return {
    async getPositionById(positionId: string) {
      if (!isValidObjectId(positionId) || !isValidObjectId(auth.orgId)) return null;

      const position = await positionModel
        .findOne({
          _id: positionId,
          organizationId: auth.orgId,
        })
        .exec();

      return position ? toDomainPosition(position) : null;
    },
  };
};
