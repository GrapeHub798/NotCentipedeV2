import { Scene, Text } from 'kontra';
import { config } from '../config/game';
import { createInputHandler } from '../core/input';
import { type GridPosition } from '../core/grid';
import { createPlayer } from '../entities/player';
import { createBulletSystem } from '../entities/bullet';
import { createMushroom } from '../entities/mushroom';
import { createCentipedeSystem } from '../systems/centipede';
import { createCollisionSystem } from '../systems/collision';
import { createEnemySpawner } from '../systems/enemySpawner';
export function createPlayScene() {
  const scene = Scene({
    id: 'play'
  });
  const input = createInputHandler();
  const player = createPlayer();
  const bullets = createBulletSystem();
  const mushrooms: ReturnType<typeof createMushroom>[] = [];
  const centipede = createCentipedeSystem();
  const collisions = createCollisionSystem();
  const enemySpawner = createEnemySpawner();
  let shotCooldown = 0;
  let score = 0;
  let lives = 3;
  let level = 1;
  let gameOver = false;
  const scoreText = Text({
    text: 'Score: 0',
    font: '14px monospace',
    color: '#fff',
    x: 10,
    y: config.canvas.height - 20
  });
  const livesText = Text({
    text: 'Lives: 3',
    font: '14px monospace',
    color: '#fff',
    x: config.canvas.width / 2 - 40,
    y: config.canvas.height - 20
  });
  const levelText = Text({
    text: 'Level: 1',
    font: '14px monospace',
    color: '#fff',
    x: config.canvas.width - 80,
    y: config.canvas.height - 20
  });
  const generateMushrooms = () => {
    mushrooms.length = 0;
    const targetCount = config.mushroom.initialCount.min +
                       Math.floor(Math.random() *
                       (config.mushroom.initialCount.max - config.mushroom.initialCount.min + 1));
    const playerAreaStart = config.grid.rows - config.player.regionRows;
    const availableCells: GridPosition[] = [];
    for (let row = 1; row < playerAreaStart; row++) {
      for (let col = 0; col < config.grid.cols; col++) {
        availableCells.push({ col, row });
      }
    }
    for (let i = availableCells.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [availableCells[i], availableCells[j]] = [availableCells[j], availableCells[i]];
    }
    for (let i = 0; i < Math.min(targetCount, availableCells.length); i++) {
      const pos = availableCells[i];
      const mushroom = createMushroom(pos, level);
      mushrooms.push(mushroom);
    }
  };
  const reset = () => {
    generateMushrooms();
    centipede.spawn(level);
    player.respawn();
    shotCooldown = 0;
  };
  const nextLevel = () => {
    level++;
    levelText.text = `Level: ${level}`;
    score += config.scoring.levelCompleteBonus;
    scoreText.text = `Score: ${score}`;
    reset();
  };
  reset();
  const fixedUpdate = (dt: number) => {
    if (gameOver) return;
    const inputState = input.getState();
    player.update(dt, inputState);
    if (shotCooldown > 0) {
      shotCooldown -= dt;
    }
    if (inputState.fire && shotCooldown <= 0) {
      if (bullets.fire(player.getGridPos())) {
        shotCooldown = config.player.shotCooldownMs;
      }
    }
    bullets.update(dt);
    centipede.update(dt, mushrooms, level);
    enemySpawner.update(dt, level, mushrooms,
      (pos) => {
        const newMushroom = createMushroom(pos, level);
        mushrooms.push(newMushroom);
      },
      (mushroom) => {
      },
      (mushroom) => {
        mushroom.poison();
      }
    );
    const activeBullets = bullets.getActive();
    const fleas = enemySpawner.getFleas();
    const spiders = enemySpawner.getSpiders();
    const scorpions = enemySpawner.getScorpions();
    for (const bullet of activeBullets) {
      if (!bullet.active || !bullet.gridPos) continue;
      const pos = bullet.gridPos;
      let hit = false;
      for (const mushroom of mushrooms) {
        if (mushroom.isAlive() && mushroom.getGridPos().col === pos.col && mushroom.getGridPos().row === pos.row) {
          const destroyed = mushroom.damage();
          bullets.destroy(bullet);
          if (destroyed) {
            const index = mushrooms.indexOf(mushroom);
            if (index > -1) mushrooms.splice(index, 1);
          }
          hit = true;
          break;
        }
      }
      if (!hit) {
        const centipedeHit = centipede.getSegmentAt(pos);
        if (centipedeHit) {
          const segments = centipede.getAllSegments();
          const isHead = segments[centipedeHit.segmentIndex]?.isHead || false;
          const killedPos = centipede.split(centipedeHit.centipedeIndex, centipedeHit.segmentIndex);
          bullets.destroy(bullet);
          mushrooms.push(createMushroom(killedPos, level));
          score += isHead ? config.scoring.headPoints : config.scoring.bodyPoints;
          scoreText.text = `Score: ${score}`;
          hit = true;
        }
      }
      if (!hit) {
        for (const flea of fleas) {
          const fleaPos = flea.getGridPos();
          if (fleaPos.col === pos.col && fleaPos.row === pos.row) {
            flea.damage();
            bullets.destroy(bullet);
            score += 200;
            scoreText.text = `Score: ${score}`;
            hit = true;
            break;
          }
        }
      }
      if (!hit) {
        for (const spider of spiders) {
          const spiderPos = spider.getGridPos();
          if (spiderPos.col === pos.col && spiderPos.row === pos.row) {
            bullets.destroy(bullet);
            const playerPos = player.getGridPos();
            const distance = Math.abs(playerPos.row - spiderPos.row);
            const spiderScore = 300 + Math.floor((600 * Math.min(distance / config.player.regionRows, 1)));
            score += spiderScore;
            scoreText.text = `Score: ${score}`;
            hit = true;
            break;
          }
        }
      }
      if (!hit) {
        for (const scorpion of scorpions) {
          if (scorpion.getGridPos().col === pos.col && scorpion.getGridPos().row === pos.row) {
            bullets.destroy(bullet);
            score += 1000;
            scoreText.text = `Score: ${score}`;
            break;
          }
        }
      }
    }
    let playerHit = collisions.processPlayerCentipede(player, centipede);
    if (!playerHit) {
      const playerPos = player.getGridPos();
      playerHit = fleas.some(flea => {
        const pos = flea.getGridPos();
        return pos.col === playerPos.col && pos.row === playerPos.row;
      }) || spiders.some(spider => {
        const pos = spider.getGridPos();
        return pos.col === playerPos.col && pos.row === playerPos.row;
      }) || scorpions.some(scorpion => {
        const pos = scorpion.getGridPos();
        return pos.col === playerPos.col && pos.row === playerPos.row;
      });
    }
    if (playerHit) {
      lives--;
      livesText.text = `Lives: ${lives}`;
      if (lives <= 0) {
        gameOver = true;
        const gameOverText = Text({
          text: 'GAME OVER',
          font: '32px monospace',
          color: '#f00',
          x: config.canvas.width / 2,
          y: config.canvas.height / 2,
          anchor: { x: 0.5, y: 0.5 }
        });
        const finalScoreText = Text({
          text: `Final Score: ${score}`,
          font: '20px monospace',
          color: '#fff',
          x: config.canvas.width / 2,
          y: config.canvas.height / 2 + 40,
          anchor: { x: 0.5, y: 0.5 }
        });
        scene.add(gameOverText);
        scene.add(finalScoreText);
      } else {
        player.respawn();
      }
    }
    if (centipede.getTotalSegments() === 0) {
      nextLevel();
    }
  };
  let accumulator = 0;
  const fixedTimestep = 1000 / config.fps;
  scene.update = function(dt?: number) {
    const deltaTime = dt || (1000 / 60);
    accumulator += deltaTime;
    while (accumulator >= fixedTimestep) {
      fixedUpdate(fixedTimestep);
      accumulator -= fixedTimestep;
    }
  };
  scene.render = function() {
    mushrooms.forEach(m => {
      if (m.isAlive()) m.sprite.render();
    });
    centipede.render();
    enemySpawner.render();
    player.sprite.render();
    bullets.render();
    scoreText.render();
    livesText.render();
    levelText.render();
  };
  scene.add(scoreText);
  scene.add(livesText);
  scene.add(levelText);
  return scene;
}