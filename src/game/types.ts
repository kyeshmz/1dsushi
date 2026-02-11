export type Color = { r: number; g: number; b: number }

export const GameState = {
  TITLE: 'TITLE',
  PLAY: 'PLAY',
  GRAB: 'GRAB',
  GAME_OVER: 'GAME_OVER',
} as const
export type GameState = (typeof GameState)[keyof typeof GameState]

export const SushiType = {
  SALMON: 'SALMON',
  TUNA: 'TUNA',
  TAMAGO: 'TAMAGO',
  UNI: 'UNI',
  WASABI: 'WASABI',
} as const
export type SushiType = (typeof SushiType)[keyof typeof SushiType]

export const BLACK: Color = { r: 0, g: 0, b: 0 }
export const WHITE: Color = { r: 255, g: 255, b: 255 }

export const DISPLAY_SIZE = 30
export const PIXEL_SIZE = 20

export function hslToRgb(h: number, s: number, l: number): Color {
  s /= 100
  l /= 100
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => {
    const k = (n + h / 30) % 12
    return l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1)
  }
  return {
    r: Math.round(f(0) * 255),
    g: Math.round(f(8) * 255),
    b: Math.round(f(4) * 255),
  }
}
