import './style.css';
import { GAME_HEIGHT, GAME_WIDTH } from './game/config';
import { Game } from './game/Game';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) {
  throw new Error('App root container is missing.');
}

app.innerHTML = `
  <main class="layout">
    <header class="title-bar">
      <h1>Falling Objects</h1>
      <p>Avoid every falling shape and survive all levels.</p>
    </header>
    <canvas
      id="game-canvas"
      width="${GAME_WIDTH}"
      height="${GAME_HEIGHT}"
      aria-label="Falling Objects game field"
    ></canvas>
  </main>
`;

const canvas = document.querySelector<HTMLCanvasElement>('#game-canvas');
if (!canvas) {
  throw new Error('Game canvas could not be created.');
}

const game = new Game(canvas);
game.initialize();
