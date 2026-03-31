import { boundsOverlap } from '../collision';
import {
  GAME_WIDTH,
  MAX_OBJECT_SPEED,
  PLUS_ACCELERATION,
  PLUS_SWITCH_INTERVAL_MS,
} from '../config';
import type { Bounds, GameObject, Point } from '../types';

export class ZigZagFallingPlus implements GameObject {
  public location: Point;
  public speed: number;
  public readonly size: number;
  public readonly color: string;
  public readonly borderColor: string;
  private readonly horizontalSpeed: number;
  private horizontalDirection: number;
  private switchTimerMs: number;

  constructor(
    location: Point,
    speed: number,
    size: number,
    color: string,
    borderColor: string,
    horizontalSpeed: number,
  ) {
    this.location = location;
    this.speed = speed;
    this.size = size;
    this.color = color;
    this.borderColor = borderColor;
    this.horizontalSpeed = horizontalSpeed;
    this.horizontalDirection = -1;
    this.switchTimerMs = 0;
  }

  move(deltaTimeMs: number): void {
    const dt = deltaTimeMs / 1000;
    this.switchTimerMs += deltaTimeMs;

    if (this.switchTimerMs >= PLUS_SWITCH_INTERVAL_MS) {
      this.horizontalDirection *= -1;
      this.switchTimerMs %= PLUS_SWITCH_INTERVAL_MS;
    }

    this.speed = Math.min(MAX_OBJECT_SPEED, this.speed + PLUS_ACCELERATION * dt);
    this.location.y += this.speed * dt;
    this.location.x += this.horizontalDirection * this.horizontalSpeed * dt;

    const half = this.size / 2;
    if (this.location.x < half) {
      this.location.x = half;
      this.horizontalDirection = 1;
    }

    if (this.location.x > GAME_WIDTH - half) {
      this.location.x = GAME_WIDTH - half;
      this.horizontalDirection = -1;
    }
  }

  getBounds(): Bounds {
    const half = this.size / 2;
    return {
      x: this.location.x - half,
      y: this.location.y - half,
      width: this.size,
      height: this.size,
    };
  }

  hasCollision(gameObject: GameObject): boolean {
    return boundsOverlap(this.getBounds(), gameObject.getBounds());
  }

  render(ctx: CanvasRenderingContext2D): void {
    const half = this.size / 2;
    const arm = Math.max(3, this.size * 0.26);

    ctx.fillStyle = this.color;
    ctx.strokeStyle = this.borderColor;
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.rect(this.location.x - arm / 2, this.location.y - half, arm, this.size);
    ctx.rect(this.location.x - half, this.location.y - arm / 2, this.size, arm);
    ctx.fill();
    ctx.stroke();
  }
}
