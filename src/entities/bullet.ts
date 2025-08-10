import { Sprite } from 'kontra';
import { config } from '../config/game';
import { toPixels, toGrid, type GridPosition } from '../core/grid';
export function createBulletSystem() {
  const bullets: Array<{
    sprite: any;
    active: boolean;
    gridPos: GridPosition;
    yOffset: number;
  }> = [];
  const fire = (fromPos: GridPosition) => {
    if (bullets.filter(b => b.active).length >= config.player.maxShots) {
      return false;
    }
    let bullet = bullets.find(b => !b.active);
    if (!bullet) {
      bullet = {
        sprite: Sprite({
          x: -100,
          y: -100,
          width: 4,
          height: 8,
          color: config.colors.bullet
        }),
        active: false,
        gridPos: { col: 0, row: 0 },
        yOffset: 0
      };
      bullets.push(bullet);
    }
    bullet.active = true;
    bullet.gridPos = { ...fromPos };
    bullet.yOffset = 0;
    const pixelPos = toPixels(bullet.gridPos);
    bullet.sprite.x = pixelPos.x + (config.grid.cellSize - bullet.sprite.width) / 2;
    bullet.sprite.y = pixelPos.y;
    return true;
  };
  const update = (dt: number) => {
    bullets.forEach(bullet => {
      if (!bullet.active) return;
      const moveSpeed = (config.bullet.speed * config.grid.cellSize * dt) / 1000;
      bullet.yOffset -= moveSpeed;
      if (bullet.yOffset <= -config.grid.cellSize) {
        bullet.gridPos.row--;
        bullet.yOffset += config.grid.cellSize;
        if (bullet.gridPos.row < 0) {
          bullet.active = false;
          bullet.sprite.x = -100;
          bullet.sprite.y = -100;
          return;
        }
      }
      const pixelPos = toPixels(bullet.gridPos);
      bullet.sprite.y = pixelPos.y + bullet.yOffset;
    });
  };
  const render = () => {
    bullets.forEach(bullet => {
      if (bullet.active) bullet.sprite.render();
    });
  };
  const getActive = () => bullets.filter(b => b.active);
  const destroyBullet = (bulletToDestroy: any) => {
    const bullet = bullets.find(b => b.sprite === bulletToDestroy || b === bulletToDestroy);
    if (bullet) {
      bullet.active = false;
      bullet.sprite.x = -100;
      bullet.sprite.y = -100;
    }
  };
  return {
    fire,
    update,
    render,
    getActive,
    destroy: destroyBullet
  };
}