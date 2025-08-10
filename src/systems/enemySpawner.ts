import { config } from '../config/game';
import { createFlea } from '../entities/flea';
import { createSpider } from '../entities/spider';
import { createScorpion } from '../entities/scorpion';
import type { createMushroom } from '../entities/mushroom';
type Mushroom = ReturnType<typeof createMushroom>;
type Flea = ReturnType<typeof createFlea>;
type Spider = ReturnType<typeof createSpider>;
type Scorpion = ReturnType<typeof createScorpion>;
export function createEnemySpawner() {
  let lastSpawnCheck = 0;
  const spawnCheckInterval = 500;
  let fleaCooldown = 0;
  let spiderCooldown = 0;
  let scorpionCooldown = 0;
  const fleas: Flea[] = [];
  const spiders: Spider[] = [];
  const scorpions: Scorpion[] = [];
  const countMushroomsInPlayerHalf = (mushrooms: Mushroom[]) => {
    const playerHalfStart = Math.floor(config.grid.rows / 2);
    return mushrooms.filter(m =>
      m.isAlive() && m.getGridPos().row >= playerHalfStart
    ).length;
  };
  const shouldSpawnFlea = (level: number, mushrooms: Mushroom[]) => {
    const mushroomThreshold = Math.max(25, 35 - level);
    const mushroomCount = countMushroomsInPlayerHalf(mushrooms);
    if (mushroomCount >= mushroomThreshold) return false;
    if (fleas.filter(f => f.isAlive()).length >= 1) return false;
    if (fleaCooldown > 0) return false;
    const probability = Math.min(0.15 + 0.02 * level, 0.4);
    return Math.random() < probability;
  };
  const shouldSpawnSpider = (level: number) => {
    if (level < 2) return false;
    if (spiders.filter(s => s.isAlive()).length >= 1) return false;
    if (spiderCooldown > 0) return false;
    const probability = Math.min(0.05 + 0.008 * level, 0.18);
    return Math.random() < probability;
  };
  const shouldSpawnScorpion = (level: number) => {
    if (level < 3) return false;
    if (scorpions.filter(s => s.isAlive()).length >= 1) return false;
    if (scorpionCooldown > 0) return false;
    const probability = Math.min(0.03 + 0.005 * level, 0.12);
    return Math.random() < probability;
  };
  const spawnFlea = (level: number) => {
    const col = Math.floor(Math.random() * config.grid.cols);
    const flea = createFlea({ col, row: 0 }, level);
    fleas.push(flea);
    fleaCooldown = 3000;
  };
  const spawnSpider = (level: number) => {
    const side = Math.random() < 0.5 ? 'left' : 'right';
    const spider = createSpider(side, level);
    spiders.push(spider);
    spiderCooldown = 6000;
  };
  const spawnScorpion = (level: number) => {
    const side = Math.random() < 0.5 ? 'left' : 'right';
    const scorpion = createScorpion(side, level);
    scorpions.push(scorpion);
    scorpionCooldown = 12000;
  };
  const update = (dt: number, level: number, mushrooms: Mushroom[], onDropMushroom: (pos: any) => void, onEatMushroom: (mushroom: Mushroom) => void, onPoisonMushroom: (mushroom: Mushroom) => void) => {
    lastSpawnCheck += dt;
    if (fleaCooldown > 0) fleaCooldown -= dt;
    if (spiderCooldown > 0) spiderCooldown -= dt;
    if (scorpionCooldown > 0) scorpionCooldown -= dt;
    if (lastSpawnCheck >= spawnCheckInterval) {
      lastSpawnCheck -= spawnCheckInterval;
      if (shouldSpawnFlea(level, mushrooms)) {
        spawnFlea(level);
      }
      if (shouldSpawnSpider(level)) {
        spawnSpider(level);
      }
      if (shouldSpawnScorpion(level)) {
        spawnScorpion(level);
      }
    }
    for (let i = fleas.length - 1; i >= 0; i--) {
      const flea = fleas[i];
      if (!flea.isAlive()) {
        fleas.splice(i, 1);
        continue;
      }
      const result = flea.update(dt);
      if (result.shouldDropMushroom) {
        onDropMushroom(result.pos);
      }
      if (result.shouldDespawn || !flea.isAlive()) {
        fleas.splice(i, 1);
      }
    }
    for (let i = spiders.length - 1; i >= 0; i--) {
      const spider = spiders[i];
      if (!spider.isAlive()) {
        spiders.splice(i, 1);
        continue;
      }
      const result = spider.update(dt);
      const spiderPos = spider.getGridPos();
      for (let j = mushrooms.length - 1; j >= 0; j--) {
        const mushroom = mushrooms[j];
        if (mushroom.isAlive() &&
            mushroom.getGridPos().col === spiderPos.col &&
            mushroom.getGridPos().row === spiderPos.row) {
          onEatMushroom(mushroom);
          mushrooms.splice(j, 1);
        }
      }
      if (result.shouldDespawn) {
        spiders.splice(i, 1);
      }
    }
    for (let i = scorpions.length - 1; i >= 0; i--) {
      const scorpion = scorpions[i];
      if (!scorpion.isAlive()) {
        scorpions.splice(i, 1);
        continue;
      }
      const result = scorpion.update(dt);
      const scorpionPos = scorpion.getGridPos();
      for (const mushroom of mushrooms) {
        if (mushroom.isAlive() &&
            mushroom.getGridPos().col === scorpionPos.col &&
            mushroom.getGridPos().row === scorpionPos.row) {
          onPoisonMushroom(mushroom);
        }
      }
      if (result.shouldDespawn) {
        scorpions.splice(i, 1);
      }
    }
  };
  const render = () => {
    fleas.forEach(flea => {
      if (flea.isAlive()) flea.sprite.render();
    });
    spiders.forEach(spider => {
      if (spider.isAlive()) spider.sprite.render();
    });
    scorpions.forEach(scorpion => {
      if (scorpion.isAlive()) scorpion.sprite.render();
    });
  };
  const getFleas = () => fleas.filter(f => f.isAlive());
  const getSpiders = () => spiders.filter(s => s.isAlive());
  const getScorpions = () => scorpions.filter(s => s.isAlive());
  return {
    update,
    render,
    getFleas,
    getSpiders,
    getScorpions
  };
}