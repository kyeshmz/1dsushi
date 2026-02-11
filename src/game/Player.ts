import type { Color } from './types'

export class Player {
  color: Color
  position: number
  score: number
  displaySize: number

  constructor(color: Color, position: number, displaySize: number) {
    this.color = color
    this.position = position
    this.score = 0
    this.displaySize = displaySize
  }

  move(direction: number) {
    this.position += direction
    if (this.position < 0) this.position = this.displaySize - 1
    if (this.position >= this.displaySize) this.position = 0
  }
}
