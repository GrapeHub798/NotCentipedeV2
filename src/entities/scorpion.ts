import { Sprite } from 'kontra';
import { config } from '../config/game';
import { toPixels, type GridPosition } from '../core/grid';
export function createScorpion(startSide: 'left' | 'right', level: number = 1) {
  const startRow = 3 + Math.floor(Math.random() * (config.grid.rows / 2 - 6));
  const startCol = startSide === 'left' ? 0 : config.grid.cols - 1;
  let gridPos: GridPosition = { col: startCol, row: startRow };
  let xOffset = 0;
  const direction = startSide === 'left' ? 1 : -1;
  const speed = 6 + 0.2 * level;
  const pixelPos = toPixels(gridPos);
  const sprite = Sprite({
    x: pixelPos.x,
    y: pixelPos.y,
    width: 20,
    height: 10,
    color: getScorpionColor(level),
    render() {
      const ctx = this.context;
      if (!ctx) return;
      const centerX = this.x + this.width / 2;
      const centerY = this.y + this.height / 2;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.ellipse(centerX, centerY, 8, 3, 0, 0, 2 * Math.PI);
      ctx.fill();
      for (let i = 0; i < 3; i++) {
        const segmentX = centerX - 6 + i * 2;
        const segmentY = centerY + Math.sin(Date.now() * 0.005 + i) * 1;
        ctx.beginPath();
        ctx.ellipse(segmentX, segmentY, 2 - i * 0.3, 1.5 - i * 0.2, 0, 0, 2 * Math.PI);
        ctx.fill();
      }
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 2;
      const clawOffset = Math.sin(Date.now() * 0.008) * 2;
      ctx.beginPath();
      ctx.moveTo(centerX + 6, centerY - 2);
      ctx.lineTo(centerX + 9 + clawOffset, centerY - 3);
      ctx.moveTo(centerX + 6, centerY + 2);
      ctx.lineTo(centerX + 9 - clawOffset, centerY + 3);
      ctx.stroke();
      ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        const legX = centerX - 4 + i * 2;
        const legTime = Date.now() * 0.01 + i * 0.5;
        const legY = centerY + Math.sin(legTime) * 1;
        ctx.beginPath();
        ctx.moveTo(legX, centerY);
        ctx.lineTo(legX, legY + 3);
        ctx.stroke();
      }
    }
  });
  const update = (dt: number) => {
    const moveSpeed = (speed * config.grid.cellSize * dt) / 1000;
    xOffset += moveSpeed * direction;
    if (xOffset >= config.grid.cellSize) {
      gridPos.col++;
      xOffset -= config.grid.cellSize;
    } else if (xOffset <= -config.grid.cellSize) {
      gridPos.col--;
      xOffset += config.grid.cellSize;
    }
    if (gridPos.col < -1 || gridPos.col >= config.grid.cols + 1) {
      return { shouldDespawn: true };
    }
    const pixelPos = toPixels(gridPos);
    sprite.x = pixelPos.x + xOffset;
    sprite.y = pixelPos.y;
    return {};
  };
  return {
    sprite,
    update,
    getGridPos: () => ({ ...gridPos }),
    isAlive: () => true
  };
}
function getScorpionColor(level: number): string {
  const bodyHue = (280 + 23 * level) % 360;
  return `hsl(${bodyHue}, 85%, 45%)`;
}