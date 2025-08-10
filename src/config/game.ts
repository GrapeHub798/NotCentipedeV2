export const config = {
  grid: {
    cols: 30,
    rows: 40,
    cellSize: 16
  },
  canvas: {
    width: 30 * 16,
    height: 40 * 16
  },
  player: {
    regionRows: 6,
    speed: 8,
    maxShots: 3,
    shotCooldownMs: 4,
    invulnMs: 1200
  },
  bullet: {
    speed: 60
  },
  centipede: {
    initialLength: 12,
    stepMsStart: 220,
    stepMsEnd: 90,
    levelSpeedBonus: 5
  },
  mushroom: {
    hp: 4,
    initialCount: { min: 35, max: 45 },
    colors: {
      baseHue: 110,
      poisonHue: 285
    }
  },
  scoring: {
    headPoints: 100,
    bodyPoints: 10,
    mushroomPoints: 0,
    levelCompleteBonus: 500
  },
  colors: {
    background: '#000',
    player: '#fff',
    bullet: '#ff0'
  },
  fps: 60
};