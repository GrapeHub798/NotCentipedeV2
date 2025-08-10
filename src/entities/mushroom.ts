import { Sprite } from 'kontra';
import { config } from '../config/game';
import { toPixels, type GridPosition } from '../core/grid';
import { getMushroomColor } from '../core/colors';
export function createMushroom(gridPos: GridPosition, level: number = 1) {
  let hp = config.mushroom.hp;
  let poisoned = false;
  const pixelPos = toPixels(gridPos);
  const sprite = Sprite({
    x: pixelPos.x,
    y: pixelPos.y,
    width: config.grid.cellSize,
    height: config.grid.cellSize,
    color: getMushroomColor(hp, poisoned, level)
  });
  sprite.render = function() {
    const ctx = this.context;
    if (!ctx) return;
    const capColor = this.color;
    const stemColor = '#ddd';
    ctx.fillStyle = stemColor;
    const stemWidth = this.width * 0.3;
    const stemHeight = this.height * 0.4;
    const stemX = this.x + (this.width - stemWidth) / 2;
    const stemY = this.y + this.height - stemHeight - 1;
    ctx.fillRect(stemX, stemY, stemWidth, stemHeight);
    ctx.fillStyle = capColor;
    const capRadius = this.width * 0.35;
    const capCenterX = this.x + this.width / 2;
    const capCenterY = this.y + capRadius + 2;
    ctx.beginPath();
    ctx.arc(capCenterX, capCenterY, capRadius, 0, 2 * Math.PI);
    ctx.fill();
    if (hp > 1) {
      ctx.fillStyle = '#fff';
      ctx.fillRect(capCenterX - 3, capCenterY - 2, 2, 2);
      ctx.fillRect(capCenterX + 2, capCenterY + 1, 2, 2);
    }
  };
  const damage = () => {
    hp--;
    if (hp <= 0) {
      return true;
    }
    sprite.color = getMushroomColor(hp, poisoned, level);
    return false;
  };
  const poison = () => {
    poisoned = true;
    sprite.color = getMushroomColor(hp, poisoned, level);
  };
  return {
    sprite,
    damage,
    poison,
    isAlive: () => hp > 0,
    isPoisoned: () => poisoned,
    getGridPos: () => ({ ...gridPos }),
    getHp: () => hp,
    level
  };
}