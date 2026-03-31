import { boundsOverlap } from '../collision';
import type { Bounds, GameObject, Point } from '../types';

export class RotatingFallingTriangle implements GameObject {
  public location: Point;
  public speed: number;
  public readonly size: number;
  public readonly color: string;
  public readonly borderColor: string;
  private readonly rotationSpeed: number;
  private angle: number;

  constructor(
    location: Point,
    speed: number,
    size: number,
    color: string,
    borderColor: string,
    rotationSpeed: number,
  ) {
    this.location = location;
    this.speed = speed;
    this.size = size;
    this.color = color;
    this.borderColor = borderColor;
    this.rotationSpeed = rotationSpeed;
    this.angle = 0;
  }

  move(deltaTimeMs: number): void {
    const dt = deltaTimeMs / 1000;
    this.location.y += this.speed * dt;
    this.angle += this.rotationSpeed * dt;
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

    ctx.save();
    ctx.translate(this.location.x, this.location.y);
    ctx.rotate(this.angle);

    ctx.fillStyle = this.color;
    ctx.strokeStyle = this.borderColor;
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(0, -half);
    ctx.lineTo(half, half);
    ctx.lineTo(-half, half);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }
}
