import { useEffect, useRef, useState, useMemo } from 'react'
import type { Color } from './game/types'
import { GameState, SushiType, DISPLAY_SIZE, PIXEL_SIZE } from './game/types'
import { Display } from './game/Display'
import { Player } from './game/Player'
import { Animation } from './game/Animation'
import { Controller } from './game/Controller'
import type { SushiPiece } from './game/Sushi'

const SUSHI_INFO: Record<
  string,
  { label: string; color: string; points: number }
> = {
  [SushiType.SALMON]: {
    label: 'SALMON',
    color: 'rgb(250,100,70)',
    points: 1,
  },
  [SushiType.TUNA]: { label: 'TUNA', color: 'rgb(180,30,30)', points: 2 },
  [SushiType.TAMAGO]: {
    label: 'TAMAGO',
    color: 'rgb(255,210,50)',
    points: 2,
  },
  [SushiType.UNI]: { label: 'UNI', color: 'rgb(255,160,20)', points: 3 },
  [SushiType.WASABI]: {
    label: 'WASABI',
    color: 'rgb(50,220,50)',
    points: -1,
  },
}

function App() {
  const [displayBuffer, setDisplayBuffer] = useState<Color[]>([])
  const [score, setScore] = useState(0)
  const [gameState, setGameState] = useState<GameState>(GameState.TITLE)
  const [timeLeft, setTimeLeft] = useState(0)
  const [grabLog, setGrabLog] = useState<SushiPiece[]>([])

  const gameRef = useRef<{
    display: Display
    player: Player
    controller: Controller
    animation: Animation
  } | null>(null)

  useEffect(() => {
    const display = new Display()
    const player = new Player(
      { r: 255, g: 255, b: 255 },
      Math.floor(DISPLAY_SIZE / 2),
      DISPLAY_SIZE
    )
    const animation = new Animation()
    const controller = new Controller(display, player, animation)
    gameRef.current = { display, player, controller, animation }

    let animId: number
    const loop = () => {
      controller.update()
      setDisplayBuffer(display.getBuffer())
      setScore(controller.score)
      setGameState(controller.gameState)
      setTimeLeft(Math.max(0, Math.ceil(controller.timeLeft / 60)))
      setGrabLog([...controller.grabLog])
      animId = requestAnimationFrame(loop)
    }
    animId = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(animId)
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const game = gameRef.current
      if (!game) return
      const { controller, player } = game
      switch (e.key.toLowerCase()) {
        case 'a':
        case 'arrowleft':
          if (
            controller.gameState === GameState.PLAY ||
            controller.gameState === GameState.GRAB
          )
            player.move(-1)
          break
        case 'd':
        case 'arrowright':
          if (
            controller.gameState === GameState.PLAY ||
            controller.gameState === GameState.GRAB
          )
            player.move(1)
          break
        case ' ':
          e.preventDefault()
          if (
            controller.gameState === GameState.PLAY ||
            controller.gameState === GameState.GRAB
          )
            controller.grab()
          else if (
            controller.gameState === GameState.TITLE ||
            controller.gameState === GameState.GAME_OVER
          )
            controller.startGame()
          break
        case 'r':
          if (controller.gameState === GameState.GAME_OVER)
            controller.startGame()
          break
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const plateCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const type of Object.values(SushiType)) counts[type] = 0
    for (const item of grabLog)
      counts[item.type] = (counts[item.type] || 0) + 1
    return counts
  }, [grabLog])

  const isPlaying =
    gameState === GameState.PLAY || gameState === GameState.GRAB

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-wood-mid font-pixel">
      {/* Noren curtain */}
      <div className="relative z-10 w-full shrink-0 border-b-4 border-noren-dark bg-noren py-3.5 text-center">
        <span className="text-sm tracking-widest text-gold drop-shadow-[2px_2px_0_#5c1414]">
          SUSHI 1D
        </span>
        {/* Noren fringe */}
        <div
          className="absolute right-0 bottom-[-14px] left-0 h-2.5"
          style={{
            background:
              'repeating-linear-gradient(90deg,#8b2020 0px,#8b2020 28px,transparent 28px,transparent 36px)',
          }}
        />
      </div>

      {/* Interior: side panels + center game */}
      <div
        className="flex min-h-0 flex-1 flex-row"
        style={{
          background:
            'repeating-linear-gradient(0deg,#3d2b1f 0px,#3d2b1f 4px,#4a3428 4px,#4a3428 8px)',
        }}
      >
        {/* Left panel */}
        <div className="hidden w-40 shrink-0 flex-col items-center justify-center gap-6 border-r-4 border-wood-mid p-5 lg:flex">
          <Lantern kanji="寿" />
          <SakeShelf />
          <Lantern kanji="司" />
        </div>

        {/* Center stage */}
        <div className="flex min-w-0 flex-1 flex-col items-center justify-center py-3">
          <div className="flex w-full max-w-[660px] flex-col items-center">
            {/* HUD */}
            <div className="flex w-full items-center justify-between rounded-t border-3 border-b-0 border-wood-dark bg-wood-mid px-5 py-2.5">
              {isPlaying ? (
                <>
                  <span className="text-[10px] text-gold drop-shadow-[1px_1px_0_#000]">
                    SCORE {score}
                  </span>
                  <span className="text-[10px] text-red-400 drop-shadow-[1px_1px_0_#000]">
                    {timeLeft}s
                  </span>
                </>
              ) : gameState === GameState.GAME_OVER ? (
                <>
                  <span className="text-[10px] text-gold drop-shadow-[1px_1px_0_#000]">
                    FINAL
                  </span>
                  <span className="text-[10px] text-red-400 drop-shadow-[1px_1px_0_#000]">
                    TIME UP
                  </span>
                </>
              ) : (
                <span>&nbsp;</span>
              )}
            </div>

            {/* Belt */}
            <div className="w-full border-x-3 border-[#111] bg-belt px-5 py-1.5">
              {gameState === GameState.TITLE && (
                <p className="animate-[blink_1.2s_step-start_infinite] py-1 text-center text-[8px] text-gold">
                  PRESS SPACE
                </p>
              )}
              {gameState === GameState.GAME_OVER && (
                <p className="py-1 text-center text-[8px] text-red-400">
                  GAME OVER
                </p>
              )}
              <div
                className="flex overflow-hidden rounded-sm border-3 border-[#555] shadow-[0_0_10px_rgba(0,0,0,0.9),inset_0_0_4px_rgba(0,0,0,0.5)]"
                style={{
                  width: DISPLAY_SIZE * PIXEL_SIZE,
                  height: PIXEL_SIZE,
                }}
              >
                {displayBuffer.map((color, i) => (
                  <div
                    key={i}
                    className="shrink-0"
                    style={{
                      width: PIXEL_SIZE,
                      height: PIXEL_SIZE,
                      backgroundColor: `rgb(${color.r},${color.g},${color.b})`,
                    }}
                  />
                ))}
              </div>
              {gameState === GameState.GAME_OVER && (
                <p className="py-1.5 text-center text-sm text-gold drop-shadow-[2px_2px_0_#000]">
                  {score} PTS
                </p>
              )}
            </div>

            {/* Counter */}
            <div
              className="w-full border-x-3 border-t-3 border-x-[#5a4225] border-t-[#b8956a] px-5 py-2.5"
              style={{
                background:
                  'linear-gradient(180deg,#9d7f55 0%,#8b6f47 30%,#7a5f3a 60%,#6b5030 100%)',
              }}
            >
              <p className="text-center text-[6px] text-wood-dark drop-shadow-[1px_1px_0_rgba(255,255,255,0.15)]">
                {isPlaying
                  ? 'A/D MOVE  -  SPACE GRAB'
                  : gameState === GameState.GAME_OVER
                    ? 'PRESS SPACE TO PLAY AGAIN'
                    : ''}
              </p>
            </div>

            {/* Scoreboard */}
            <div className="flex w-full flex-col gap-1.5 border-x-3 border-[#111] bg-[#221810] px-5 py-3">
              <p className="border-b-2 border-wood-plank1 pb-1 text-[7px] tracking-wider text-tan">
                YOUR PLATES
              </p>
              {Object.values(SushiType).map((type) => {
                const info = SUSHI_INFO[type]
                return (
                  <div key={type} className="flex items-center gap-2">
                    <div
                      className="h-2.5 w-2.5 shrink-0 rounded-full border-2 border-[#555]"
                      style={{ backgroundColor: info.color }}
                    />
                    <span className="text-[5px] text-[#888]">{info.label}</span>
                    <span className="ml-auto text-[6px] text-gold">
                      x{plateCounts[type] || 0}
                      {info.points > 0
                        ? ` (+${info.points})`
                        : ` (${info.points})`}
                    </span>
                  </div>
                )
              })}
              <div className="mt-0.5 flex items-center justify-between border-t-2 border-wood-plank1 pt-1.5">
                <span className="text-[7px] text-tan">TOTAL</span>
                <span className="text-[11px] text-gold drop-shadow-[1px_1px_0_#000]">
                  {score}
                </span>
              </div>
            </div>

            {/* Base */}
            <div className="h-1.5 w-full rounded-b border-3 border-t-0 border-[#111] bg-wood-dark" />
          </div>
        </div>

        {/* Right panel */}
        <div className="hidden w-40 shrink-0 flex-col items-center justify-center gap-6 border-l-4 border-wood-mid p-5 lg:flex">
          <MenuBoard />
          <Lantern kanji="魚" />
        </div>
      </div>

      {/* Floor */}
      <div
        className="h-12 w-full shrink-0 border-t-4 border-wood-plank1 shadow-[inset_0_4px_8px_rgba(0,0,0,0.4)]"
        style={{
          background:
            'repeating-linear-gradient(90deg,#5a4225 0px,#5a4225 60px,#4d3820 60px,#4d3820 62px)',
        }}
      />
    </div>
  )
}

/* === Decorative components === */

function Lantern({ kanji }: { kanji: string }) {
  return (
    <div className="flex w-8 flex-col items-center">
      <div className="h-4 w-0.5 bg-[#555]" />
      <div className="flex h-10 w-7 items-center justify-center rounded border-3 border-[#aa2222] bg-[#cc3333] shadow-[0_0_12px_rgba(255,80,40,0.3)]">
        <span className="text-[8px] text-gold drop-shadow-[1px_1px_0_#5c1414]">
          {kanji}
        </span>
      </div>
      <div className="h-2.5 w-1 rounded-b bg-[#cc3333]" />
    </div>
  )
}

function MenuBoard() {
  return (
    <div className="flex w-[120px] flex-col gap-1.5 border-3 border-wood-plank1 bg-wood-dark p-2.5">
      <p className="border-b-2 border-wood-plank1 pb-1 text-center text-[6px] text-tan">
        MENU
      </p>
      {Object.values(SushiType).map((type) => {
        const info = SUSHI_INFO[type]
        return (
          <div key={type} className="flex items-center gap-1">
            <div
              className="h-1.5 w-1.5 shrink-0 border border-[#444]"
              style={{ backgroundColor: info.color }}
            />
            <span className="text-[5px] text-[#888]">{info.label}</span>
            <span className="ml-auto text-[5px] text-gold">
              {info.points > 0 ? `+${info.points}` : info.points}
            </span>
          </div>
        )
      })}
    </div>
  )
}

function SakeShelf() {
  const bottles = [
    { neck: '#556b2f', body: '#2e4a1e' },
    { neck: '#8b4513', body: '#5a2d0c' },
    { neck: '#556b2f', body: '#3a5a2a' },
  ]
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-[5px] text-[#665533]">SAKE</span>
      <div className="flex gap-1.5">
        {bottles.map((b, i) => (
          <div key={i} className="flex w-2.5 flex-col items-center">
            <div
              className="h-2 w-1 rounded-t"
              style={{ backgroundColor: b.neck }}
            />
            <div
              className="h-[18px] w-2.5 rounded-b"
              style={{ backgroundColor: b.body }}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

export default App
