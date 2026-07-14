import type { Position, PositionRepository } from '../domain';
import { BadRequestError, NotFoundError } from '../../../lib/errors';

type Dependencies = {
  positionRepository: PositionRepository;
};

export const createGetPositionByIdUseCase = ({ positionRepository }: Dependencies) => {
  return async (id: string): Promise<Position> => {
    if (!id.trim()) {
      throw new BadRequestError('Position id is required');
    }

    const position = await positionRepository.getPositionById(id);

    if (!position) {
      throw new NotFoundError('Position not found');
    }

    return position;
  };
};
