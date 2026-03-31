import { BASE_OBJECT_SPEED, GAME_WIDTH, MAX_OBJECT_SPEED } from '../config';
import { FallingCircle } from '../entities/FallingCircle';
import { RotatingFallingSquare } from '../entities/RotatingFallingSquare';
import { RotatingFallingTriangle } from '../entities/RotatingFallingTriangle';
import { ZigZagFallingPlus } from '../entities/ZigZagFallingPlus';
import type { GameObject } from '../types';
import { Level } from './Level';
import { LevelObject } from './LevelObject';

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomNumber(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function randomColor(): string {
  const palette = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#f4a261', '#8ecae6'];
  return palette[randomInt(0, palette.length - 1)];
}

function darkBorder(color: string): string {
  if (color === '#ffd166') {
    return '#8d6500';
  }

  return '#2f2f2f';
}

function randomObject(difficulty: number): GameObject {
  const objectType = randomInt(0, 3);
  const speed = Math.min(
    MAX_OBJECT_SPEED,
    BASE_OBJECT_SPEED + difficulty * 18 + randomNumber(0, 45),
  );
  const color = randomColor();
  const borderColor = darkBorder(color);

  if (objectType === 0) {
    const radius = randomNumber(12, 24);
    return new FallingCircle(
      { x: randomNumber(radius, GAME_WIDTH - radius), y: randomNumber(-90, -20) },
      speed,
      radius,
      color,
      borderColor,
    );
  }

  if (objectType === 1) {
    const size = randomNumber(20, 38);
    return new RotatingFallingSquare(
      { x: randomNumber(size / 2, GAME_WIDTH - size / 2), y: randomNumber(-90, -20) },
      speed,
      size,
      color,
      borderColor,
      randomNumber(0.8, 2.4),
    );
  }

  if (objectType === 2) {
    const size = randomNumber(24, 40);
    return new RotatingFallingTriangle(
      { x: randomNumber(size / 2, GAME_WIDTH - size / 2), y: randomNumber(-90, -20) },
      speed,
      size,
      color,
      borderColor,
      randomNumber(1.0, 2.8),
    );
  }

  const size = randomNumber(22, 40);
  return new ZigZagFallingPlus(
    { x: randomNumber(size / 2, GAME_WIDTH - size / 2), y: randomNumber(-90, -20) },
    speed,
    size,
    color,
    borderColor,
    randomNumber(35, 65) + difficulty * 8,
  );
}

export function generateLevel(duration: number, difficulty: number): Level {
  const objectsCount = Math.max(
    8,
    Math.floor((duration / 1000) * (1.8 + difficulty * 0.9)),
  );
  const levelObjects: LevelObject[] = [];

  for (let i = 0; i < objectsCount; i += 1) {
    levelObjects.push(
      new LevelObject(randomInt(0, duration), randomObject(difficulty)),
    );
  }

  return new Level(difficulty, duration, levelObjects);
}
