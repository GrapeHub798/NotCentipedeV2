import { Sprite } from 'kontra';
import { config } from '../config/game';
import type { InputState } from '../core/input';
import { toPixels, type GridPosition } from '../core/grid';
export function createPlayer() {
  const gridPos: GridPosition = {
    col: Math.floor(config.grid.cols / 2),
    row: config.grid.rows - 3
  };
  const pixelPos = toPixels(gridPos);
  const minRow = config.grid.rows - config.player.regionRows;
  const maxRow = config.grid.rows - 1;
  const sprite = Sprite({
    x: pixelPos.x,
    y: pixelPos.y,
    width: config.grid.cellSize - 2,
    height: config.grid.cellSize - 2,
    color: '#fff'
  });
  const originalRender = sprite.render;
  sprite.render = function() {
    this.context.fillStyle = '#fff';
    this.context.beginPath();
    this.context.moveTo(this.x + this.width/2, this.y);
    this.context.lineTo(this.x, this.y + this.height);
    this.context.lineTo(this.x + this.width, this.y + this.height);
    this.context.closePath();
    this.context.fill();
  };
  let moveTimer = 0;
  const moveDelay = 1000 / config.player.speed;
  let invulnTimer = 0;
  const update = (dt: number, input: InputState) => {
    moveTimer += dt;
    if (invulnTimer > 0) {
      invulnTimer -= dt;
      sprite.opacity = Math.sin(invulnTimer * 0.02) > 0 ? 0.3 : 1;
    } else {
      sprite.opacity = 1;
    }
    if (moveTimer >= moveDelay) {
      if (input.left && gridPos.col > 0) {
        gridPos.col--;
        moveTimer = 0;
      } else if (input.right && gridPos.col < config.grid.cols - 1) {
        gridPos.col++;
        moveTimer = 0;
      } else if (input.up && gridPos.row > minRow) {
        gridPos.row--;
        moveTimer = 0;
      } else if (input.down && gridPos.row < maxRow) {
        gridPos.row++;
        moveTimer = 0;
      }
      const pos = toPixels(gridPos);
      sprite.x = pos.x;
      sprite.y = pos.y;
    }
  };
  const respawn = () => {
    gridPos.col = Math.floor(config.grid.cols / 2);
    gridPos.row = config.grid.rows - 3;
    const pos = toPixels(gridPos);
    sprite.x = pos.x;
    sprite.y = pos.y;
    invulnTimer = config.player.invulnMs;
  };
  const isInvulnerable = () => invulnTimer > 0;
  return {
    sprite,
    update,
    respawn,
    isInvulnerable,
    getGridPos: () => ({ ...gridPos })
  };
}