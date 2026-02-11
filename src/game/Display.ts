import type { Color } from './types'
import { BLACK, DISPLAY_SIZE, PIXEL_SIZE } from './types'

export class Display {
  displaySize: number
  pixelSize: number
  displayBuffer: Color[]

  constructor(displaySize = DISPLAY_SIZE, pixelSize = PIXEL_SIZE) {
    this.displaySize = displaySize
    this.pixelSize = pixelSize
    this.displayBuffer = []
    this.clear()
  }

  setPixel(index: number, color: Color) {
    if (index >= 0 && index < this.displaySize) {
      this.displayBuffer[index] = { ...color }
    }
  }

  setAllPixels(color: Color) {
    for (let i = 0; i < this.displaySize; i++) {
      this.displayBuffer[i] = { ...color }
    }
  }

  clear() {
    this.setAllPixels(BLACK)
  }

  getBuffer(): Color[] {
    return this.displayBuffer.map((c) => ({ ...c }))
  }
}
