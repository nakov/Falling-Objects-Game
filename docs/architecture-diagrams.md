# Falling Objects - Architecture Documentation

This document describes the code structure and runtime interactions of the Falling Objects game.

## 1) Class Diagram

```mermaid
classDiagram
  class Point {
    +number x
    +number y
  }

  class Bounds {
    +number x
    +number y
    +number width
    +number height
  }

  class GameObject {
    <<interface>>
    +Point location
    +number speed
    +move(deltaTimeMs) void
    +getBounds() Bounds
    +hasCollision(gameObject) boolean
    +render(ctx) void
  }

  class GameField {
    +number width
    +number height
    +GameObject[] gameObjects
    +addGameObject(gameObject) void
    +clear() void
  }

  class Player {
    +Point location
    +number speed
    +number width
    +number height
    +string color
    +string borderColor
    +moveLeft() void
    +moveRight() void
    +stopMoving() void
    +move(deltaTimeMs) void
    +getBounds() Bounds
    +hasCollision(gameObject) boolean
    +render(ctx) void
  }

  class FallingCircle {
    +Point location
    +number speed
    +number radius
    +string color
    +string borderColor
    +move(deltaTimeMs) void
    +getBounds() Bounds
    +hasCollision(gameObject) boolean
    +render(ctx) void
  }

  class RotatingFallingSquare {
    +Point location
    +number speed
    +number size
    +string color
    +string borderColor
    +move(deltaTimeMs) void
    +getBounds() Bounds
    +hasCollision(gameObject) boolean
    +render(ctx) void
  }

  class RotatingFallingTriangle {
    +Point location
    +number speed
    +number size
    +string color
    +string borderColor
    +move(deltaTimeMs) void
    +getBounds() Bounds
    +hasCollision(gameObject) boolean
    +render(ctx) void
  }

  class ZigZagFallingPlus {
    +Point location
    +number speed
    +number size
    +string color
    +string borderColor
    +move(deltaTimeMs) void
    +getBounds() Bounds
    +hasCollision(gameObject) boolean
    +render(ctx) void
  }

  class LevelObject {
    +number startTime
    +GameObject gameObject
  }

  class Level {
    +number difficulty
    +number duration
    +LevelObject[] levelObjects
  }

  class InputController {
    +horizontalIntent number
    +isStartPressed(key) boolean
  }

  class Game {
    -GameState state
    -Level[] levels
    -number currentLevelIndex
    -number levelElapsedMs
    -number pendingLevelObjectIndex
    -number totalElapsedMs
    +initialize() void
  }

  class LevelGenerator {
    <<module>>
    +generateLevel(duration, difficulty) Level
  }

  class CollisionModule {
    <<module>>
    +boundsOverlap(a, b) boolean
  }

  Game --> GameField : owns
  Game --> Player : owns
  Game --> InputController : owns
  Game --> Level : uses
  Game ..> LevelGenerator : generateLevel()
  Game ..> GameObject : updates/renders

  Level "1" *-- "many" LevelObject : contains
  LevelObject --> GameObject : schedules

  Player ..|> GameObject
  FallingCircle ..|> GameObject
  RotatingFallingSquare ..|> GameObject
  RotatingFallingTriangle ..|> GameObject
  ZigZagFallingPlus ..|> GameObject

  Player ..> CollisionModule : hasCollision()
  FallingCircle ..> CollisionModule : hasCollision()
  RotatingFallingSquare ..> CollisionModule : hasCollision()
  RotatingFallingTriangle ..> CollisionModule : hasCollision()
  ZigZagFallingPlus ..> CollisionModule : hasCollision()

  GameField --> GameObject : active objects
  GameObject --> Bounds : getBounds()
  GameObject --> Point : location
```

## 2) Interaction Diagram - Game Start and Main Loop

```mermaid
sequenceDiagram
  autonumber
  participant U as User
  participant W as Window
  participant G as Game
  participant I as InputController
  participant LG as levelGenerator
  participant GF as GameField
  participant P as Player
  participant O as Active GameObjects
  participant C as Canvas

  U->>W: Press Enter
  W->>G: keydown event
  G->>I: isStartPressed(key)
  I-->>G: true
  G->>LG: generateLevel(duration, difficulty) x LEVEL_COUNT
  LG-->>G: Level[]
  G->>GF: clear()
  G->>P: reset position
  G->>W: requestAnimationFrame(gameLoop)

  loop Every frame while state=running
    W->>G: gameLoop(timeMs)
    G->>P: move(deltaMs) (based on horizontalIntent)
    G->>G: activateScheduledObjects(currentLevel)
    G->>GF: addGameObject(obj) for ready LevelObjects
    G->>O: move(deltaMs)
    G->>GF: remove out-of-field objects
    G->>P: hasCollision(object) for each object
    alt collision found
      G->>G: state = lost
    else no collision
      G->>G: check levelElapsedMs >= duration
      alt level complete
        G->>G: advanceOrEnd()
      end
    end
    G->>C: render background, objects, player, HUD, overlays
    G->>W: requestAnimationFrame(next)
  end
```

## 3) Interaction Diagram - Level Completion vs Game Over

```mermaid
sequenceDiagram
  autonumber
  participant G as Game
  participant L as Current Level
  participant GF as GameField
  participant P as Player

  G->>L: evaluate levelElapsedMs vs duration
  alt Player collides with any active object
    G->>P: hasCollision(gameObject)
    P-->>G: true
    G->>G: state = lost
    G->>GF: keep frame frozen except overlays
  else No collision and level elapsed >= duration
    G->>G: currentLevelIndex += 1
    alt More levels remaining
      G->>GF: clear()
      G->>G: setupCurrentLevel()
      G->>G: continue running next level
    else Last level finished
      G->>G: state = won
    end
  end
```

## 4) Interaction Diagram - ZigZagFallingPlus Motion

```mermaid
sequenceDiagram
  autonumber
  participant G as Game Loop
  participant Z as ZigZagFallingPlus

  loop On each update(deltaTimeMs)
    G->>Z: move(deltaTimeMs)
    Z->>Z: switchTimerMs += deltaTimeMs
    alt switchTimerMs >= PLUS_SWITCH_INTERVAL_MS
      Z->>Z: horizontalDirection *= -1
      Z->>Z: switchTimerMs %= interval
    end
    Z->>Z: speed = min(MAX_OBJECT_SPEED, speed + PLUS_ACCELERATION * dt)
    Z->>Z: y += speed * dt
    Z->>Z: x += horizontalDirection * horizontalSpeed * dt
    alt x hits left or right limit
      Z->>Z: clamp x
      Z->>Z: reverse horizontalDirection
    end
  end
```

## 5) Notes

- Collision model is axis-aligned bounding-box based through `getBounds()` and `boundsOverlap(...)`.
- Level spawning is schedule-based using `LevelObject.startTime` relative to level start.
- The game has four top-level states: ready, running, won, and lost.
