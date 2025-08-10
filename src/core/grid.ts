import { config } from '../config/game';
export interface GridPosition {
  col: number;
  row: number;
}
export function toPixels(gridPos: GridPosition): { x: number; y: number } {
  return {
    x: gridPos.col * config.grid.cellSize,
    y: gridPos.row * config.grid.cellSize
  };
}
export function toGrid(x: number, y: number): GridPosition {
  return {
    col: Math.floor(x / config.grid.cellSize),
    row: Math.floor(y / config.grid.cellSize)
  };
}
export function gridEquals(a: GridPosition, b: GridPosition): boolean {
  return a.col === b.col && a.row === b.row;
}