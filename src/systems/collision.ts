import { gridEquals } from '../core/grid';
import type { createCentipedeSystem } from './centipede';
import type { createPlayer } from '../entities/player';
type CentipedeSystem = ReturnType<typeof createCentipedeSystem>;
type Player = ReturnType<typeof createPlayer>;
export function createCollisionSystem() {
  const processPlayerCentipede = (player: Player, centipede: CentipedeSystem): boolean => {
    if (player.isInvulnerable()) return false;
    const playerPos = player.getGridPos();
    const segments = centipede.getAllSegments();
    for (const segment of segments) {
      if (gridEquals(segment.gridPos, playerPos)) {
        return true;
      }
    }
    return false;
  };
  return { processPlayerCentipede };
}