import {
  BASE_LEVEL_DURATION_MS,
  GAME_HEIGHT,
  GAME_WIDTH,
  LEVEL_COUNT,
  MAX_DELTA_MS,
  TARGET_FPS,
} from './config';
import { GameField } from './GameField';
import { InputController } from './input';
import { generateLevel } from './levels/levelGenerator';
import { Player } from './entities/Player';
import type { Level } from './levels/Level';
import type { GameObject } from './types';

type GameState = 'ready' | 'running' | 'won' | 'lost';

export class Game {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly input: InputController;
  private readonly gameField: GameField;
  private readonly player: Player;
  private readonly frameTimeTarget: number;

  private levels: Level[] = [];
  private currentLevelIndex = 0;
  private levelElapsedMs = 0;
  private pendingLevelObjectIndex = 0;
  private state: GameState = 'ready';
  private requestId = 0;
  private lastFrameMs = 0;
  private totalElapsedMs = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.canvas.width = GAME_WIDTH;
    this.canvas.height = GAME_HEIGHT;

    const ctx = this.canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Unable to initialize 2D canvas context.');
    }

    this.ctx = ctx;
    this.input = new InputController();
    this.gameField = new GameField(GAME_WIDTH, GAME_HEIGHT);
    this.player = new Player();
    this.frameTimeTarget = 1000 / TARGET_FPS;

    window.addEventListener('keydown', this.onGlobalKeyDown);
  }

  initialize(): void {
    this.state = 'ready';
    this.resetWorld();
    this.render();
  }

  private onGlobalKeyDown = (event: KeyboardEvent): void => {
    if (!this.input.isStartPressed(event.key)) {
      return;
    }

    if (this.state === 'ready' || this.state === 'lost' || this.state === 'won') {
      event.preventDefault();
      this.startNewRun();
    }
  };

  private startNewRun(): void {
    this.levels = this.generateLevels();
    this.currentLevelIndex = 0;
    this.totalElapsedMs = 0;
    this.state = 'running';
    this.setupCurrentLevel();

    this.lastFrameMs = performance.now();
    if (this.requestId) {
      cancelAnimationFrame(this.requestId);
    }

    this.requestId = requestAnimationFrame(this.gameLoop);
  }

  private generateLevels(): Level[] {
    const generated: Level[] = [];

    for (let i = 0; i < LEVEL_COUNT; i += 1) {
      const difficulty = i + 1;
      const duration = BASE_LEVEL_DURATION_MS + i * 2000;
      generated.push(generateLevel(duration, difficulty));
    }

    return generated;
  }

  private setupCurrentLevel(): void {
    this.levelElapsedMs = 0;
    this.pendingLevelObjectIndex = 0;
    this.gameField.clear();
    this.resetPlayerPosition();
  }

  private resetPlayerPosition(): void {
    this.player.location.x = (GAME_WIDTH - this.player.width) / 2;
  }

  private resetWorld(): void {
    this.levelElapsedMs = 0;
    this.pendingLevelObjectIndex = 0;
    this.totalElapsedMs = 0;
    this.levels = [];
    this.currentLevelIndex = 0;
    this.gameField.clear();
    this.resetPlayerPosition();
    this.player.stopMoving();
  }

  private gameLoop = (timeMs: number): void => {
    const rawDelta = timeMs - this.lastFrameMs;
    this.lastFrameMs = timeMs;

    if (rawDelta < this.frameTimeTarget * 0.4) {
      this.requestId = requestAnimationFrame(this.gameLoop);
      return;
    }

    const deltaMs = Math.min(MAX_DELTA_MS, Math.max(0, rawDelta));

    if (this.state === 'running') {
      this.update(deltaMs);
    }

    this.render();
    this.requestId = requestAnimationFrame(this.gameLoop);
  };

  private update(deltaMs: number): void {
    this.levelElapsedMs += deltaMs;
    this.totalElapsedMs += deltaMs;

    this.updatePlayerIntent();
    this.player.move(deltaMs);

    const currentLevel = this.levels[this.currentLevelIndex];
    this.activateScheduledObjects(currentLevel);

    for (const gameObject of this.gameField.gameObjects) {
      gameObject.move(deltaMs);
    }

    this.gameField.gameObjects = this.gameField.gameObjects.filter(
      (gameObject) => !this.isOutOfField(gameObject),
    );

    if (this.hasPlayerCollision()) {
      this.state = 'lost';
      return;
    }

    if (this.levelElapsedMs >= currentLevel.duration) {
      this.advanceOrEnd();
    }
  }

  private updatePlayerIntent(): void {
    const intent = this.input.horizontalIntent;

    if (intent < 0) {
      this.player.moveLeft();
      return;
    }

    if (intent > 0) {
      this.player.moveRight();
      return;
    }

    this.player.stopMoving();
  }

  private activateScheduledObjects(currentLevel: Level): void {
    while (this.pendingLevelObjectIndex < currentLevel.levelObjects.length) {
      const levelObject = currentLevel.levelObjects[this.pendingLevelObjectIndex];

      if (levelObject.startTime > this.levelElapsedMs) {
        break;
      }

      this.gameField.addGameObject(levelObject.gameObject);
      this.pendingLevelObjectIndex += 1;
    }
  }

  private isOutOfField(gameObject: GameObject): boolean {
    const bounds = gameObject.getBounds();
    return bounds.y > GAME_HEIGHT + 60;
  }

  private hasPlayerCollision(): boolean {
    for (const gameObject of this.gameField.gameObjects) {
      if (this.player.hasCollision(gameObject)) {
        return true;
      }
    }

    return false;
  }

  private advanceOrEnd(): void {
    if (this.currentLevelIndex + 1 >= this.levels.length) {
      this.state = 'won';
      return;
    }

    this.currentLevelIndex += 1;
    this.setupCurrentLevel();
  }

  private render(): void {
    this.ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    this.drawBackground();

    for (const gameObject of this.gameField.gameObjects) {
      gameObject.render(this.ctx);
    }

    this.player.render(this.ctx);
    this.drawHud();
    this.drawOverlay();
  }

  private drawBackground(): void {
    const gradient = this.ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    gradient.addColorStop(0, '#fff7e6');
    gradient.addColorStop(1, '#f1f5f9');

    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    this.ctx.strokeStyle = '#1f2937';
    this.ctx.lineWidth = 4;
    this.ctx.strokeRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  }

  private drawHud(): void {
    this.ctx.fillStyle = '#111827';
    this.ctx.font = 'bold 18px Trebuchet MS, Segoe UI, sans-serif';
    this.ctx.textAlign = 'left';

    const totalSeconds = (this.totalElapsedMs / 1000).toFixed(1);
    const levelLabel = this.levels[this.currentLevelIndex]
      ? this.currentLevelIndex + 1
      : 0;

    this.ctx.fillText(`Time: ${totalSeconds}s`, 16, 30);
    this.ctx.fillText(`Level: ${levelLabel}/${LEVEL_COUNT}`, 16, 54);
  }

  private drawOverlay(): void {
    if (this.state === 'running') {
      return;
    }

    this.ctx.fillStyle = 'rgba(15, 23, 42, 0.52)';
    this.ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    this.ctx.textAlign = 'center';
    this.ctx.fillStyle = '#f8fafc';
    this.ctx.font = 'bold 38px Trebuchet MS, Segoe UI, sans-serif';

    if (this.state === 'ready') {
      this.ctx.fillText('Falling Objects', GAME_WIDTH / 2, 200);
      this.ctx.font = '22px Trebuchet MS, Segoe UI, sans-serif';
      this.ctx.fillText('Use Arrow Left/Right to move', GAME_WIDTH / 2, 245);
      this.ctx.fillText('Press Enter to Start', GAME_WIDTH / 2, 285);
      return;
    }

    if (this.state === 'lost') {
      this.ctx.fillText('Game Over', GAME_WIDTH / 2, 220);
      this.ctx.font = '22px Trebuchet MS, Segoe UI, sans-serif';
      this.ctx.fillText(
        `Survived ${(this.totalElapsedMs / 1000).toFixed(1)}s`,
        GAME_WIDTH / 2,
        260,
      );
      this.ctx.fillText('Press Enter to Restart', GAME_WIDTH / 2, 298);
      return;
    }

    this.ctx.fillText('You Won!', GAME_WIDTH / 2, 220);
    this.ctx.font = '22px Trebuchet MS, Segoe UI, sans-serif';
    this.ctx.fillText(
      `Completed all ${LEVEL_COUNT} levels`,
      GAME_WIDTH / 2,
      260,
    );
    this.ctx.fillText('Press Enter to Play Again', GAME_WIDTH / 2, 298);
  }
}
