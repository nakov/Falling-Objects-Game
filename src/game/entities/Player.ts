import { boundsOverlap } from '../collision';
import {
  GAME_HEIGHT,
  GAME_WIDTH,
  PLAYER_BOTTOM_MARGIN,
  PLAYER_HEIGHT,
  PLAYER_SPEED,
  PLAYER_WIDTH,
} from '../config';
import type { Bounds, GameObject, Point } from '../types';

export class Player implements GameObject {
  public location: Point;
  public speed: number;
  public readonly width: number;
  public readonly height: number;
  public readonly color: string;
  public readonly borderColor: string;
  private direction: number;

  constructor() {
    this.width = PLAYER_WIDTH;
    this.height = PLAYER_HEIGHT;
    this.location = {
      x: (GAME_WIDTH - this.width) / 2,
      y: GAME_HEIGHT - this.height - PLAYER_BOTTOM_MARGIN,
    };
    this.speed = PLAYER_SPEED;
    this.color = '#2a9d8f';
    this.borderColor = '#115e59';
    this.direction = 0;
  }

  moveLeft(): void {
    this.direction = -1;
  }

  moveRight(): void {
    this.direction = 1;
  }

  stopMoving(): void {
    this.direction = 0;
  }

  move(deltaTimeMs: number): void {
    const deltaTimeSec = deltaTimeMs / 1000;
    this.location.x += this.direction * this.speed * deltaTimeSec;

    if (this.location.x < 0) {
      this.location.x = 0;
    }

    if (this.location.x + this.width > GAME_WIDTH) {
      this.location.x = GAME_WIDTH - this.width;
    }
  }

  getBounds(): Bounds {
    return {
      x: this.location.x,
      y: this.location.y,
      width: this.width,
      height: this.height,
    };
  }

  hasCollision(gameObject: GameObject): boolean {
    return boundsOverlap(this.getBounds(), gameObject.getBounds());
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = this.color;
    ctx.strokeStyle = this.borderColor;
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.rect(this.location.x, this.location.y, this.width, this.height);
    ctx.fill();
    ctx.stroke();
  }
}
