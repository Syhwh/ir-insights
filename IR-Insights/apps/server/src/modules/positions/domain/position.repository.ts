import type { Position } from './position.entity';

export interface PositionRepository {
  getPositionById(positionId: string): Promise<Position | null>;
}
