import { config } from '../config/game';
import { createSegment, type Segment, type Direction } from '../entities/segment';
import { toPixels, gridEquals, type GridPosition } from '../core/grid';
import type { createMushroom } from '../entities/mushroom';
type Mushroom = ReturnType<typeof createMushroom>;
interface Centipede {
  segments: Segment[];
  stepTimer: number;
  currentStepMs: number;
}
export function createCentipedeSystem() {
  const centipedes: Centipede[] = [];
  let totalSegments = 0;
  const spawn = (level: number = 1) => {
    const segments: Segment[] = [];
    const length = config.centipede.initialLength;
    for (let i = 0; i < length; i++) {
      const segment = createSegment(
        { col: config.grid.cols - 1 - i, row: 0 },
        i === 0,
        level,
        i
      );
      segment.dir = 'LEFT';
      segments.push(segment);
    }
    centipedes.push({
      segments,
      stepTimer: 0,
      currentStepMs: config.centipede.stepMsStart
    });
    totalSegments = length;
  };
  const calculateStepMs = (level: number = 1) => {
    const ratio = totalSegments / config.centipede.initialLength;
    const stepMs = config.centipede.stepMsStart +
                   (config.centipede.stepMsEnd - config.centipede.stepMsStart) * (1 - ratio);
    const levelAdjustedMs = stepMs - (config.centipede.levelSpeedBonus * (level - 1));
    return Math.max(config.centipede.stepMsEnd, levelAdjustedMs);
  };
  const checkBlocked = (pos: GridPosition, mushrooms: Mushroom[]): boolean => {
    if (pos.col < 0 || pos.col >= config.grid.cols) return true;
    for (const mushroom of mushrooms) {
      if (mushroom.isAlive() && gridEquals(mushroom.getGridPos(), pos)) {
        return true;
      }
    }
    for (const centipede of centipedes) {
      for (const segment of centipede.segments) {
        if (gridEquals(segment.gridPos, pos)) {
          return true;
        }
      }
    }
    return false;
  };
  const moveHead = (head: Segment, mushrooms: Mushroom[]) => {
    const nextPos: GridPosition = { ...head.gridPos };
    if (head.poisoned) {
      nextPos.row++;
      if (nextPos.row >= config.grid.rows - 1) {
        head.poisoned = false;
        head.dir = head.dir === 'LEFT' ? 'RIGHT' : 'LEFT';
      } else {
        head.gridPos = nextPos;
        const pixelPos = toPixels(head.gridPos);
        head.sprite.x = pixelPos.x;
        head.sprite.y = pixelPos.y;
      }
      return;
    }
    nextPos.col += head.dir === 'RIGHT' ? 1 : -1;
    if (checkBlocked(nextPos, mushrooms)) {
      head.gridPos.row++;
      head.dir = head.dir === 'LEFT' ? 'RIGHT' : 'LEFT';
      if (head.gridPos.row >= config.grid.rows - 1) {
        head.gridPos.row = config.grid.rows - 2;
      }
    } else {
      head.gridPos = nextPos;
    }
    for (const mushroom of mushrooms) {
      if (mushroom.isAlive() && mushroom.isPoisoned() &&
          gridEquals(mushroom.getGridPos(), head.gridPos)) {
        head.poisoned = true;
        break;
      }
    }
    const pixelPos = toPixels(head.gridPos);
    head.sprite.x = pixelPos.x;
    head.sprite.y = pixelPos.y;
  };
  const update = (dt: number, mushrooms: Mushroom[], level: number = 1) => {
    const stepMs = calculateStepMs(level);
    for (let i = centipedes.length - 1; i >= 0; i--) {
      const centipede = centipedes[i];
      if (centipede.segments.length === 0) {
        centipedes.splice(i, 1);
        continue;
      }
      centipede.currentStepMs = stepMs;
      centipede.stepTimer += dt;
      if (centipede.stepTimer >= centipede.currentStepMs) {
        centipede.stepTimer -= centipede.currentStepMs;
        const prevPositions: GridPosition[] = centipede.segments.map(s => ({ ...s.gridPos }));
        const prevDirs: Direction[] = centipede.segments.map(s => s.dir);
        moveHead(centipede.segments[0], mushrooms);
        for (let j = 1; j < centipede.segments.length; j++) {
          const segment = centipede.segments[j];
          segment.gridPos = prevPositions[j - 1];
          segment.dir = prevDirs[j - 1];
          const pixelPos = toPixels(segment.gridPos);
          segment.sprite.x = pixelPos.x;
          segment.sprite.y = pixelPos.y;
        }
      }
    }
  };
  const split = (centipedeIndex: number, segmentIndex: number): GridPosition => {
    const centipede = centipedes[centipedeIndex];
    const killedPos = { ...centipede.segments[segmentIndex].gridPos };
    const originalDirection = centipede.segments[0].dir;
    if (segmentIndex === 0) {
      centipede.segments.shift();
      if (centipede.segments.length > 0) {
        centipede.segments[0].isHead = true;
        centipede.segments[0].dir = originalDirection;
      }
    } else if (segmentIndex === centipede.segments.length - 1) {
      centipede.segments.pop();
    } else {
      const frontPart = centipede.segments.slice(0, segmentIndex);
      const rearPart = centipede.segments.slice(segmentIndex + 1);
      centipede.segments = frontPart;
      if (rearPart.length > 0) {
        rearPart[0].isHead = true;
        const oppositeDirection = originalDirection === 'LEFT' ? 'RIGHT' : 'LEFT';
        rearPart[0].dir = oppositeDirection;
        for (const segment of rearPart) {
          segment.dir = oppositeDirection;
        }
        centipedes.push({
          segments: rearPart,
          stepTimer: 0,
          currentStepMs: centipede.currentStepMs
        });
      }
    }
    totalSegments--;
    return killedPos;
  };
  const getSegmentAt = (pos: GridPosition): { centipedeIndex: number; segmentIndex: number } | null => {
    for (let i = 0; i < centipedes.length; i++) {
      for (let j = 0; j < centipedes[i].segments.length; j++) {
        if (gridEquals(centipedes[i].segments[j].gridPos, pos)) {
          return { centipedeIndex: i, segmentIndex: j };
        }
      }
    }
    return null;
  };
  const render = () => {
    for (const centipede of centipedes) {
      for (const segment of centipede.segments) {
        segment.sprite.render();
      }
    }
  };
  const getAllSegments = () => {
    const allSegments: Segment[] = [];
    for (const centipede of centipedes) {
      allSegments.push(...centipede.segments);
    }
    return allSegments;
  };
  return {
    spawn,
    update,
    split,
    getSegmentAt,
    render,
    getAllSegments,
    getTotalSegments: () => totalSegments
  };
}