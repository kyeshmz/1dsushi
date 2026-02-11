import type { Color } from './types'
import { BLACK, DISPLAY_SIZE } from './types'

export class Animation {
  frames: Color[][]
  numberOfFrames: number
  pixels: number
  currentFrameCount: number

  constructor(pixels = DISPLAY_SIZE) {
    this.pixels = pixels
    this.numberOfFrames = 0
    this.frames = []
    this.currentFrameCount = -1
  }

  createGrabAnimation(center: number, sushiColor: Color) {
    this.numberOfFrames = 10
    this.frames = []
    this.currentFrameCount = -1

    for (let i = 0; i < this.numberOfFrames; i++) {
      const frame: Color[] = Array.from({ length: this.pixels }, () => ({
        ...BLACK,
      }))
      const radius = i + 1
      const brightness = 1 - i / this.numberOfFrames

      for (let k = 0; k <= radius; k++) {
        const fade = brightness * (1 - k / (radius + 1))
        const c: Color = {
          r: Math.floor(sushiColor.r * fade),
          g: Math.floor(sushiColor.g * fade),
          b: Math.floor(sushiColor.b * fade),
        }
        if (center + k < this.pixels) frame[center + k] = { ...c }
        if (center - k >= 0) frame[center - k] = { ...c }
      }
      this.frames.push(frame)
    }
  }

  currentFrame(): number {
    this.currentFrameCount++
    return this.currentFrameCount
  }

  isFinished(): boolean {
    return this.currentFrameCount >= this.numberOfFrames - 1
  }

  getPixel(index: number): Color {
    if (
      this.currentFrameCount >= 0 &&
      this.currentFrameCount < this.numberOfFrames
    ) {
      return this.frames[this.currentFrameCount][index]
    }
    return { ...BLACK }
  }
}
