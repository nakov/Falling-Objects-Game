import type { GameObject } from './types';

export class GameField {
  public readonly width: number;
  public readonly height: number;
  public gameObjects: GameObject[];

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.gameObjects = [];
  }

  addGameObject(gameObject: GameObject): void {
    this.gameObjects.push(gameObject);
  }

  clear(): void {
    this.gameObjects = [];
  }
}
