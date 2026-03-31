import { boundsOverlap } from '../collision';
import type { Bounds, GameObject, Point } from '../types';

export class RotatingFallingSquare implements GameObject {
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
    const halfDiagonal = (Math.sqrt(2) * this.size) / 2;

    return {
      x: this.location.x - halfDiagonal,
      y: this.location.y - halfDiagonal,
      width: halfDiagonal * 2,
      height: halfDiagonal * 2,
    };
  }

  hasCollision(gameObject: GameObject): boolean {
    return boundsOverlap(this.getBounds(), gameObject.getBounds());
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.translate(this.location.x, this.location.y);
    ctx.rotate(this.angle);

    ctx.fillStyle = this.color;
    ctx.strokeStyle = this.borderColor;
    ctx.lineWidth = 2;

    const half = this.size / 2;
    ctx.beginPath();
    ctx.rect(-half, -half, this.size, this.size);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }
}
