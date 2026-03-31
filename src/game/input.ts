export class InputController {
  private leftPressed = false;
  private rightPressed = false;

  constructor() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  }

  get horizontalIntent(): number {
    if (this.leftPressed && !this.rightPressed) {
      return -1;
    }

    if (this.rightPressed && !this.leftPressed) {
      return 1;
    }

    return 0;
  }

  isStartPressed(key: string): boolean {
    return key === 'Enter' || key === ' ';
  }

  private onKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'ArrowLeft') {
      this.leftPressed = true;
      event.preventDefault();
    }

    if (event.key === 'ArrowRight') {
      this.rightPressed = true;
      event.preventDefault();
    }
  };

  private onKeyUp = (event: KeyboardEvent): void => {
    if (event.key === 'ArrowLeft') {
      this.leftPressed = false;
      event.preventDefault();
    }

    if (event.key === 'ArrowRight') {
      this.rightPressed = false;
      event.preventDefault();
    }
  };
}
