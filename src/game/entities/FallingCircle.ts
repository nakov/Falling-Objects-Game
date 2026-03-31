import { boundsOverlap } from '../collision';
import type { Bounds, GameObject, Point } from '../types';

export class FallingCircle implements GameObject {
  public location: Point;
  public speed: number;
  public readonly radius: number;
  public readonly color: string;
  public readonly borderColor: string;

  constructor(
    location: Point,
    speed: number,
    radius: number,
    color: string,
    borderColor: string,
  ) {
    this.location = location;
    this.speed = speed;
    this.radius = radius;
    this.color = color;
    this.borderColor = borderColor;
  }

  move(deltaTimeMs: number): void {
    this.location.y += this.speed * (deltaTimeMs / 1000);
  }

  getBounds(): Bounds {
    return {
      x: this.location.x - this.radius,
      y: this.location.y - this.radius,
      width: this.radius * 2,
      height: this.radius * 2,
    };
  }

  hasCollision(gameObject: GameObject): boolean {
    return boundsOverlap(this.getBounds(), gameObject.getBounds());
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = this.color;
    ctx.strokeStyle = this.borderColor;
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.arc(this.location.x, this.location.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}
