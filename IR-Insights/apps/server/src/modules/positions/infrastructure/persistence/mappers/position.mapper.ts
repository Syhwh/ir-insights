import { Types } from 'mongoose';
import type { Position } from '../../../domain';
type PositionDocument = {
  _id: Types.ObjectId;
  organizationId: Types.ObjectId;
};

export const toDomainPosition = (position: PositionDocument): Position => ({
  positionId: position._id.toString(),
  organizationId: position.organizationId.toString(),
});
