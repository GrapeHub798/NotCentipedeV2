import { initKeys, keyPressed } from 'kontra';
export interface InputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  fire: boolean;
}
export function createInputHandler() {
  initKeys();
  const getState = (): InputState => ({
    left: keyPressed('arrowleft') || keyPressed('a'),
    right: keyPressed('arrowright') || keyPressed('d'),
    up: keyPressed('arrowup') || keyPressed('w'),
    down: keyPressed('arrowdown') || keyPressed('s'),
    fire: keyPressed('space')
  });
  return { getState };
}