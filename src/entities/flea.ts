import { Sprite } from 'kontra';
import { config } from '../config/game';
import { toPixels, type GridPosition } from '../core/grid';
export function createFlea(gridPos: GridPosition, level: number = 1) {
  let hp = 2;
  let speed = 2 + 0.1 * level;
  let yOffset = 0;
  let dropCounter = 0;
  const dropEveryRows = 1;
  const pixelPos = toPixels(gridPos);
  const sprite = Sprite({
    x: pixelPos.x - (0.5 * config.grid.cellSize),
    y: pixelPos.y,
    width: config.grid.cellSize,
    height: config.grid.cellSize,
    color: getFleaColor(level),
    render() {
      const ctx = this.context;
      if (!ctx) return;
      ctx.fillStyle = this.color;
      ctx.fillRect(this.x, this.y, this.width, this.height);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1;
      ctx.strokeRect(this.x, this.y, this.width, this.height);
    }
  });
  const update = (dt: number) => {
    const moveSpeed = (speed * config.grid.cellSize * dt) / 1000;
    yOffset += moveSpeed;
    if (yOffset >= config.grid.cellSize) {
      dropCounter++;
      const currentPos = { col: gridPos.col, row: gridPos.row };
      gridPos.row++;
      yOffset -= config.grid.cellSize;
      if (dropCounter >= dropEveryRows) {
        dropCounter = 0;
        return { shouldDropMushroom: true, pos: currentPos };
      }
    }
    const pixelPos = toPixels(gridPos);
    sprite.x = pixelPos.x - (0.5 * config.grid.cellSize);
    sprite.y = pixelPos.y + yOffset;
    if (gridPos.row >= config.grid.rows) {
      return { shouldDespawn: true };
    }
    return {};
  };
  const damage = () => {
    hp--;
    if (hp === 1) {
      speed *= 1.6;
    }
    return hp <= 0;
  };
  return {
    sprite,
    update,
    damage,
    getGridPos: () => {
      const pos = { col: gridPos.col, row: gridPos.row };
      return pos;
    },
    getHp: () => hp,
    isAlive: () => hp > 0
  };
}
function getFleaColor(level: number): string {
  return '#ff0';
}