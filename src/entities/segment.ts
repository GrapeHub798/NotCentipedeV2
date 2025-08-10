import { Sprite } from 'kontra';
import { config } from '../config/game';
import { toPixels, type GridPosition } from '../core/grid';
import { getLevelColors } from '../core/colors';
export type Direction = 'LEFT' | 'RIGHT';
export interface Segment {
  sprite: Sprite;
  gridPos: GridPosition;
  dir: Direction;
  isHead: boolean;
  poisoned: boolean;
  segmentIndex: number;
}
export function createSegment(gridPos: GridPosition, isHead = false, level = 1, segmentIndex = 0): Segment {
  const pixelPos = toPixels(gridPos);
  const colors = getLevelColors(level);
  let color = colors.head;
  if (!isHead) {
    color = segmentIndex % 2 === 0 ? colors.bodyA : colors.bodyB;
  }
  const sprite = Sprite({
    x: pixelPos.x + 1,
    y: pixelPos.y + 1,
    width: config.grid.cellSize - 2,
    height: config.grid.cellSize - 2,
    color
  });
  sprite.render = function() {
    const ctx = this.context;
    if (!ctx) return;
    const centerX = this.x + this.width / 2;
    const centerY = this.y + this.height / 2;
    const radius = Math.min(this.width, this.height) / 2 - 1;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.fill();
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 1;
    const legLength = 3;
    ctx.beginPath();
    ctx.moveTo(centerX - radius + 1, centerY - 2);
    ctx.lineTo(centerX - radius - legLength, centerY - 3);
    ctx.moveTo(centerX - radius + 1, centerY + 2);
    ctx.lineTo(centerX - radius - legLength, centerY + 3);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(centerX + radius - 1, centerY - 2);
    ctx.lineTo(centerX + radius + legLength, centerY - 3);
    ctx.moveTo(centerX + radius - 1, centerY + 2);
    ctx.lineTo(centerX + radius + legLength, centerY + 3);
    ctx.stroke();
    if (isHead) {
      ctx.fillStyle = '#fff';
      const eyeSize = 2;
      ctx.fillRect(centerX - 3, centerY - 3, eyeSize, eyeSize);
      ctx.fillRect(centerX + 1, centerY - 3, eyeSize, eyeSize);
      ctx.fillStyle = '#000';
      ctx.fillRect(centerX - 2, centerY - 2, 1, 1);
      ctx.fillRect(centerX + 2, centerY - 2, 1, 1);
    }
  };
  return {
    sprite,
    gridPos: { ...gridPos },
    dir: 'LEFT',
    isHead,
    poisoned: false,
    segmentIndex
  };
}