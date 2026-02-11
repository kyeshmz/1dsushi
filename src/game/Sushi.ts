import type { Color, SushiType } from './types'
import { SushiType as ST } from './types'

export interface SushiPiece {
  position: number
  type: SushiType
  color: Color
  points: number
}

const SUSHI_CONFIG: Record<SushiType, { color: Color; points: number }> = {
  [ST.SALMON]: { color: { r: 250, g: 100, b: 70 }, points: 1 },
  [ST.TUNA]: { color: { r: 180, g: 30, b: 30 }, points: 2 },
  [ST.TAMAGO]: { color: { r: 255, g: 210, b: 50 }, points: 2 },
  [ST.UNI]: { color: { r: 255, g: 160, b: 20 }, points: 3 },
  [ST.WASABI]: { color: { r: 50, g: 220, b: 50 }, points: -1 },
}

export function createRandomSushi(displaySize: number): SushiPiece {
  const types = Object.values(ST)
  const weights = [3, 3, 3, 2, 1]
  const totalWeight = weights.reduce((a, b) => a + b, 0)
  let random = Math.random() * totalWeight
  let typeIndex = 0
  for (let i = 0; i < weights.length; i++) {
    random -= weights[i]
    if (random <= 0) {
      typeIndex = i
      break
    }
  }
  const type = types[typeIndex]
  const config = SUSHI_CONFIG[type]
  return {
    position: displaySize - 1,
    type,
    color: { ...config.color },
    points: config.points,
  }
}
