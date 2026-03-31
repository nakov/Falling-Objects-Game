import { LevelObject } from './LevelObject';

export class Level {
  public readonly difficulty: number;
  public readonly duration: number;
  public readonly levelObjects: LevelObject[];

  constructor(difficulty: number, duration: number, levelObjects: LevelObject[]) {
    this.difficulty = difficulty;
    this.duration = duration;
    this.levelObjects = [...levelObjects].sort((a, b) => a.startTime - b.startTime);

    for (const levelObject of this.levelObjects) {
      if (levelObject.startTime < 0 || levelObject.startTime > this.duration) {
        throw new Error('LevelObject startTime is out of range for level duration.');
      }
    }
  }
}
