import { init, GameLoop } from 'kontra';
import { config } from './config/game';
import { createPlayScene } from './scenes/PlayScene';
const { canvas, context } = init();
canvas.width = config.canvas.width;
canvas.height = config.canvas.height;
canvas.style.border = '2px solid #fff';
canvas.style.background = config.colors.background;
const playScene = createPlayScene();
const loop = GameLoop({
  update: function() {
    playScene.update();
  },
  render: function() {
    playScene.render();
  }
});
loop.start();