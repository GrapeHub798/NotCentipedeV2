const levelColors = [
  { head: '#44aa99', bodyA: '#66cc44', bodyB: '#5588aa', mushroom: '#66cc44', poisoned: '#aa44aa' },
  { head: '#9944aa', bodyA: '#cc6644', bodyB: '#8855aa', mushroom: '#cc6644', poisoned: '#aa44aa' },
  { head: '#aa4499', bodyA: '#66cc44', bodyB: '#aa5588', mushroom: '#66cc44', poisoned: '#aa44aa' },
  { head: '#4499aa', bodyA: '#44cc66', bodyB: '#5588aa', mushroom: '#44cc66', poisoned: '#aa44aa' },
  { head: '#99aa44', bodyA: '#cc4466', bodyB: '#aa8855', mushroom: '#cc4466', poisoned: '#aa44aa' }
];
export function getLevelColors(level: number) {
  return levelColors[(level - 1) % levelColors.length];
}
export function getMushroomColor(hp: number, poisoned: boolean, level: number = 1): string {
  if (poisoned) return levelColors[0].poisoned;
  const baseColor = levelColors[(level - 1) % levelColors.length].mushroom;
  const brightness = [0.4, 0.6, 0.8, 1.0][hp - 1] || 1.0;
  const r = parseInt(baseColor.substr(1, 2), 16);
  const g = parseInt(baseColor.substr(3, 2), 16);
  const b = parseInt(baseColor.substr(5, 2), 16);
  const dimR = Math.floor(r * brightness).toString(16).padStart(2, '0');
  const dimG = Math.floor(g * brightness).toString(16).padStart(2, '0');
  const dimB = Math.floor(b * brightness).toString(16).padStart(2, '0');
  return `#${dimR}${dimG}${dimB}`;
}