import { Sprite } from 'kontra';
export function checkCollision(a: Sprite, b: Sprite): boolean {
  return a.x < b.x + b.width &&
         a.x + a.width > b.x &&
         a.y < b.y + b.height &&
         a.y + a.height > b.y;
}
export function checkCollisions(sprites: Sprite[], targets: Sprite[]): Array<[Sprite, Sprite]> {
  const collisions: Array<[Sprite, Sprite]> = [];
  for (let i = 0; i < sprites.length; i++) {
    for (let j = 0; j < targets.length; j++) {
      if (checkCollision(sprites[i], targets[j])) {
        collisions.push([sprites[i], targets[j]]);
      }
    }
  }
  return collisions;
}