import { Sprite } from 'kontra';
import { config } from '../config/game';
import { toPixels, type GridPosition } from '../core/grid';
export function createSpider(startSide: 'left' | 'right', level: number = 1) {
  const playerRegionStart = config.grid.rows - config.player.regionRows;
  const startCol = startSide === 'left' ? 0 : config.grid.cols - 1;
  let gridPos: GridPosition = {
    col: startCol,
    row: playerRegionStart + Math.floor(Math.random() * config.player.regionRows)
  };
  let xOffset = 0;
  let yOffset = 0;
  let direction = startSide === 'left' ? 1 : -1;
  let verticalDir = Math.random() < 0.5 ? 1 : -1;
  const speed = 8 + 0.35 * level;
  let nextTurnTime = Date.now() + 350 + Math.random() * 550;
  const pixelPos = toPixels(gridPos);
  const sprite = Sprite({
    x: pixelPos.x,
    y: pixelPos.y,
    width: 18,
    height: 12,
    color: getSpiderColor(level),
    render() {
      const ctx = this.context;
      if (!ctx) return;
      const centerX = this.x + this.width / 2;
      const centerY = this.y + this.height / 2;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.ellipse(centerX, centerY, 7, 4, 0, 0, 2 * Math.PI);
      ctx.fill();
      const legColor = getSpiderLegColor(level);
      ctx.strokeStyle = legColor;
      ctx.lineWidth = 1;
      const legTime = Date.now() * 0.007;
      const legSwing = Math.sin(legTime) * 0.5;
      for (let i = 0; i < 3; i++) {
        const legY = centerY - 3 + i * 3;
        const legLength = 6;
        ctx.beginPath();
        ctx.moveTo(centerX - 6, legY);
        ctx.lineTo(centerX - 6 - legLength + legSwing * (i % 2 ? 1 : -1), legY + 2);
        ctx.stroke();
      }
      for (let i = 0; i < 3; i++) {
        const legY = centerY - 3 + i * 3;
        const legLength = 6;
        ctx.beginPath();
        ctx.moveTo(centerX + 6, legY);
        ctx.lineTo(centerX + 6 + legLength - legSwing * (i % 2 ? 1 : -1), legY + 2);
        ctx.stroke();
      }
    }
  });
  const update = (dt: number) => {
    const now = Date.now();
    if (now >= nextTurnTime) {
      if (Math.random() < 0.3) direction = -direction;
      if (Math.random() < 0.4) verticalDir = -verticalDir;
      const baseInterval = 350 + Math.random() * 550;
      const jitter = baseInterval * 0.12 * (Math.random() - 0.5);
      nextTurnTime = now + baseInterval + jitter;
    }
    const moveSpeed = (speed * config.grid.cellSize * dt) / 1000;
    xOffset += moveSpeed * direction;
    yOffset += moveSpeed * verticalDir * 0.5;
    if (xOffset >= config.grid.cellSize) {
      gridPos.col++;
      xOffset -= config.grid.cellSize;
    } else if (xOffset <= -config.grid.cellSize) {
      gridPos.col--;
      xOffset += config.grid.cellSize;
    }
    if (yOffset >= config.grid.cellSize) {
      gridPos.row++;
      yOffset -= config.grid.cellSize;
    } else if (yOffset <= -config.grid.cellSize) {
      gridPos.row--;
      yOffset += config.grid.cellSize;
    }
    if (gridPos.row < playerRegionStart) {
      gridPos.row = playerRegionStart;
      yOffset = 0;
      verticalDir = 1;
    }
    if (gridPos.row >= config.grid.rows) {
      gridPos.row = config.grid.rows - 1;
      yOffset = 0;
      verticalDir = -1;
    }
    if (gridPos.col < -1 || gridPos.col >= config.grid.cols + 1) {
      return { shouldDespawn: true };
    }
    const pixelPos = toPixels(gridPos);
    sprite.x = pixelPos.x + xOffset;
    sprite.y = pixelPos.y + yOffset;
    return {};
  };
  return {
    sprite,
    update,
    getGridPos: () => ({ ...gridPos }),
    isAlive: () => true
  };
}
function getSpiderColor(level: number): string {
  const bodyHue = (20 + 29 * level) % 360;
  return `hsl(${bodyHue}, 75%, 40%)`;
}
function getSpiderLegColor(level: number): string {
  const bodyHue = (20 + 29 * level) % 360;
  return `hsl(${bodyHue}, 25%, 20%)`;
}