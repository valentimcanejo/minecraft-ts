export class Mouse {
  dx = 0
  dy = 0
  leftClick = false
  rightClick = false
  private _locked = false

  constructor(private canvas: HTMLElement) {
    document.addEventListener('mousemove', this.onMove)
    document.addEventListener('mousedown', this.onDown)
    document.addEventListener('pointerlockchange', this.onLockChange)
  }

  private onMove = (e: MouseEvent): void => {
    if (!this._locked) return
    this.dx += e.movementX
    this.dy += e.movementY
  }

  private onDown = (e: MouseEvent): void => {
    if (!this._locked) return
    if (e.button === 0) this.leftClick = true
    if (e.button === 2) this.rightClick = true
  }

  private onLockChange = (): void => {
    this._locked = document.pointerLockElement === this.canvas
  }

  requestLock(): void {
    this.canvas.requestPointerLock()
  }

  get locked(): boolean { return this._locked }

  /** Call at end of each frame to consume movement/clicks */
  flush(): void {
    this.dx = 0
    this.dy = 0
    this.leftClick = false
    this.rightClick = false
  }

  dispose(): void {
    document.removeEventListener('mousemove', this.onMove)
    document.removeEventListener('mousedown', this.onDown)
    document.removeEventListener('pointerlockchange', this.onLockChange)
  }
}
