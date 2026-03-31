export interface Point {
  x: number;
  y: number;
}

export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface GameObject {
  location: Point;
  speed: number;
  move(deltaTimeMs: number): void;
  getBounds(): Bounds;
  hasCollision(gameObject: GameObject): boolean;
  render(ctx: CanvasRenderingContext2D): void;
}
