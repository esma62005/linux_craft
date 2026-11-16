import type Phaser from 'phaser'
import { useEffect, useRef } from 'react'
import { STAGES } from '../data/stages'
import { createGame } from '../game/config'
import { gameEvents } from '../game/events'
import { startStage } from '../game/stageRouter'
import { audio } from '../game/systems/AudioManager'
import { useGameStore } from '../store/gameStore'
import { bossIndexOf, foundCount } from '../store/selectors'

/** Mounts the Phaser canvas and keeps it in sync with the Zustand store (via the event bus). */
export default function PhaserHost() {
  const holder = useRef<HTMLDivElement>(null)
  const gameRef = useRef<Phaser.Game | null>(null)

  const stage = useGameStore((s) => s.stage)
  const stageComplete = useGameStore((s) => s.stageComplete)
  const terminalOpen = useGameStore((s) => s.terminalOpen)
  const locked = useGameStore((s) => Boolean(s.dialogue || s.terminalOpen || s.quizOpen))
  const found = useGameStore(foundCount)
  const bossIndex = useGameStore(bossIndexOf)
  const prevBoss = useRef(bossIndex)

  // Create / destroy the game
  useEffect(() => {
    if (!holder.current) return
    const s = useGameStore.getState()
    const game = createGame(holder.current, {
      stage: s.stage,
      character: s.player?.character ?? 'steve',
      dark: STAGES[s.stage].darkness(foundCount(s)),
      stageComplete: s.stageComplete,
      bossIndex: bossIndexOf(s),
    })
    gameRef.current = game
    const off = [
      gameEvents.on('npc:interact', () => useGameStore.getState().openNpcDialogue()),
      gameEvents.on('portal:enter', () => useGameStore.getState().advanceStage()),
    ]
    return () => {
      off.forEach((f) => f())
      game.destroy(true)
      gameRef.current = null
    }
  }, [])

  // Registry values must be set BEFORE the scene (re)starts, so these effects come first.
  useEffect(() => {
    const alpha = STAGES[stage].darkness(found)
    gameRef.current?.registry.set('dark', alpha)
    gameEvents.emit('dark:set', alpha)
  }, [stage, found])

  useEffect(() => { gameRef.current?.registry.set('stageComplete', stageComplete) }, [stageComplete])

  useEffect(() => {
    gameRef.current?.registry.set('bossIndex', bossIndex)
    if (stage === 3 && prevBoss.current !== bossIndex) {
      gameEvents.emit('boss:change', bossIndex)
      audio.sfx('roar')
    }
    prevBoss.current = bossIndex
  }, [bossIndex, stage])

  useEffect(() => {
    const game = gameRef.current
    if (!game) return
    game.registry.set('stage', stage)
    if (game.registry.get('ready')) startStage(game, stage)
  }, [stage])

  useEffect(() => { gameEvents.emit('ui:lock', locked) }, [locked])

  // Terminal = overlay scene on top of the paused world
  useEffect(() => {
    const game = gameRef.current
    if (!game || !game.registry.get('ready')) return
    const key = STAGES[stage].scene
    if (terminalOpen) {
      game.scene.pause(key)
      game.scene.run('TerminalScene')
    } else if (game.scene.isActive('TerminalScene')) {
      game.scene.stop('TerminalScene')
      game.scene.resume(key)
    }
  }, [terminalOpen, stage])

  return <div ref={holder} className="aspect-video w-full overflow-hidden rounded-lg border-2 border-line bg-[#0b1020]" aria-label="Game world" />
}
