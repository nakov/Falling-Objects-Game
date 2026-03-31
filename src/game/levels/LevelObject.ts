import type { GameObject } from '../types';

export class LevelObject {
  public readonly startTime: number;
  public readonly gameObject: GameObject;

  constructor(startTime: number, gameObject: GameObject) {
    this.startTime = startTime;
    this.gameObject = gameObject;
  }
}
