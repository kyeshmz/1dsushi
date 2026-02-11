import type { GameState as GameStateType } from './types'
import { GameState, hslToRgb } from './types'
import { Display } from './Display'
import { Player } from './Player'
import { Animation } from './Animation'
import type { SushiPiece } from './Sushi'
import { createRandomSushi } from './Sushi'

export class Controller {
  gameState: GameStateType
  display: Display
  player: Player
  animation: Animation
  sushiItems: SushiPiece[]
  score: number
  frameCount: number
  beltSpeed: number
  spawnInterval: number
  spawnTimer: number
  timeLeft: number
  maxTime: number
  grabAction: boolean
  grabLog: SushiPiece[]

  constructor(display: Display, player: Player, animation: Animation) {
    this.display = display
    this.player = player
    this.animation = animation
    this.gameState = GameState.TITLE
    this.sushiItems = []
    this.score = 0
    this.frameCount = 0
    this.beltSpeed = 18
    this.spawnInterval = 45
    this.spawnTimer = 0
    this.maxTime = 60 * 60
    this.timeLeft = this.maxTime
    this.grabAction = false
    this.grabLog = []
  }

  update() {
    this.frameCount++
    switch (this.gameState) {
      case GameState.TITLE:
        this.updateTitle()
        break
      case GameState.PLAY:
        this.updatePlay()
        break
      case GameState.GRAB:
        this.updateGrab()
        break
      case GameState.GAME_OVER:
        this.updateGameOver()
        break
    }
  }

  // --- State Updates ---

  private updateTitle() {
    this.display.clear()
    for (let i = 0; i < this.display.displaySize; i++) {
      const hue = (i * 12 + this.frameCount * 2) % 360
      this.display.setPixel(i, hslToRgb(hue, 80, 40))
    }
  }

  private updatePlay() {
    this.display.clear()
    this.timeLeft--

    if (this.timeLeft <= 0) {
      this.gameState = GameState.GAME_OVER
      return
    }

    // Increase difficulty over time (gentle ramp)
    const elapsed = this.maxTime - this.timeLeft
    const difficulty = Math.floor(elapsed / (20 * 60))
    this.beltSpeed = Math.max(10, 18 - difficulty * 2)
    this.spawnInterval = Math.max(25, 45 - difficulty * 5)

    this.moveBelt()
    this.drawBelt()
    this.drawSushi()

    // Check grab
    if (this.grabAction) {
      this.grabAction = false
      const grabbedIndex = this.sushiItems.findIndex(
        (s) => s.position === this.player.position
      )
      if (grabbedIndex !== -1) {
        const sushi = this.sushiItems[grabbedIndex]
        this.score += sushi.points
        if (this.score < 0) this.score = 0
        this.grabLog.push({ ...sushi })
        this.animation.createGrabAnimation(sushi.position, sushi.color)
        this.sushiItems.splice(grabbedIndex, 1)
        this.gameState = GameState.GRAB
        return
      }
    }

    this.drawPlayer()
  }

  private updateGrab() {
    this.display.clear()
    this.timeLeft--

    this.moveBelt()
    this.drawBelt()
    this.drawSushi()
    this.drawPlayer()

    // Overlay animation
    this.animation.currentFrame()
    if (!this.animation.isFinished()) {
      for (let i = 0; i < this.display.displaySize; i++) {
        const animColor = this.animation.getPixel(i)
        if (animColor.r > 0 || animColor.g > 0 || animColor.b > 0) {
          const current = this.display.displayBuffer[i]
          this.display.setPixel(i, {
            r: Math.min(255, current.r + animColor.r),
            g: Math.min(255, current.g + animColor.g),
            b: Math.min(255, current.b + animColor.b),
          })
        }
      }
    } else {
      this.gameState = GameState.PLAY
    }
  }

  private updateGameOver() {
    this.display.clear()
    const pulse = Math.sin(this.frameCount * 0.05) * 0.3 + 0.7
    const scorePixels = Math.min(this.score, this.display.displaySize)
    for (let i = 0; i < scorePixels; i++) {
      this.display.setPixel(i, {
        r: Math.floor(255 * pulse),
        g: Math.floor(180 * pulse),
        b: 0,
      })
    }
  }

  // --- Shared Drawing & Logic ---

  private moveBelt() {
    if (this.frameCount % this.beltSpeed === 0) {
      for (const sushi of this.sushiItems) {
        sushi.position--
      }
      this.sushiItems = this.sushiItems.filter((s) => s.position >= 0)
    }

    this.spawnTimer++
    if (this.spawnTimer >= this.spawnInterval) {
      this.spawnTimer = 0
      const rightEdgeClear = !this.sushiItems.some(
        (s) => s.position >= this.display.displaySize - 2
      )
      if (rightEdgeClear) {
        this.sushiItems.push(createRandomSushi(this.display.displaySize))
      }
    }
  }

  private drawBelt() {
    for (let i = 0; i < this.display.displaySize; i++) {
      const offset = Math.floor(this.frameCount / this.beltSpeed)
      const shade = (i + offset) % 2 === 0 ? 15 : 22
      this.display.setPixel(i, { r: shade, g: shade, b: shade + 5 })
    }
  }

  private drawSushi() {
    for (const sushi of this.sushiItems) {
      if (sushi.position >= 0 && sushi.position < this.display.displaySize) {
        this.display.setPixel(sushi.position, sushi.color)
      }
    }
  }

  private drawPlayer() {
    const onSushi = this.sushiItems.find(
      (s) => s.position === this.player.position
    )
    if (onSushi) {
      // Blinking highlight when overlapping sushi
      const blink = Math.sin(this.frameCount * 0.3) > 0
      if (blink) {
        this.display.setPixel(this.player.position, {
          r: 255,
          g: 255,
          b: 255,
        })
      } else {
        this.display.setPixel(this.player.position, onSushi.color)
      }
    } else {
      // Subtle pulse for player
      const p = Math.floor(Math.sin(this.frameCount * 0.1) * 30 + 225)
      this.display.setPixel(this.player.position, { r: p, g: p, b: p })
    }
  }

  // --- Input Actions ---

  startGame() {
    this.score = 0
    this.player.position = Math.floor(this.display.displaySize / 2)
    this.sushiItems = []
    this.grabLog = []
    this.timeLeft = this.maxTime
    this.frameCount = 0
    this.spawnTimer = 0
    this.beltSpeed = 18
    this.spawnInterval = 45
    this.gameState = GameState.PLAY
  }

  grab() {
    this.grabAction = true
  }
}
