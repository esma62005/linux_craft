import { useEffect } from 'react'
import BossHealth from '../components/BossHealth'
import Dialogue from '../components/Dialogue'
import GameHUD from '../components/GameHUD'
import Inventory from '../components/Inventory'
import PhaserHost from '../components/PhaserHost'
import QuestPanel from '../components/QuestPanel'
import QuizPanel from '../components/QuizPanel'
import Terminal from '../components/Terminal'
import { STAGES } from '../data/stages'
import { audio, type MusicName } from '../game/systems/AudioManager'
import { useGameStore } from '../store/gameStore'
import { bossHpOf, bossIndexOf } from '../store/selectors'

export default function GamePage() {
  const stage = useGameStore((s) => s.stage)
  const def = STAGES[stage]
  const error = useGameStore((s) => s.error)
  const clearError = useGameStore((s) => s.clearError)
  const bossHp = useGameStore((s) => bossHpOf(s, bossIndexOf(s)))

  // Music + narrator on every stage; the boss stage starts with the boss talking.
  useEffect(() => {
    audio.play(def.music as MusicName)
    audio.say(def.narration)
    if (def.mode === 'boss') useGameStore.getState().openNpcDialogue()
  }, [stage, def])

  // The boss music speeds up as its power drops.
  useEffect(() => {
    if (stage === 3) audio.play('boss', bossHp > 70 ? 1 : bossHp > 30 ? 1.12 : 1.25)
  }, [stage, bossHp])

  return (
    <div className="relative min-h-screen">
      <div
        className="fixed inset-0 -z-10 bg-cover bg-center opacity-60 blur-sm"
        style={{ backgroundImage: `url(/assets/backgrounds/${def.bg}.jpg)` }}
        aria-hidden="true"
      />
      <main className="mx-auto grid max-w-[1180px] gap-3 px-3 pb-8 pt-[calc(4rem+env(safe-area-inset-top,0px))] lg:grid-cols-[1fr_310px]">
        <div className="min-w-0 space-y-3">
          <div className="relative">
            <PhaserHost />
            <GameHUD />
            {def.mode === 'boss' && <BossHealth />}
            <Dialogue />
          </div>
          {def.mode === 'terminal' && <Terminal key={stage} />}
          {def.mode !== 'terminal' && <QuizPanel key={stage} />}
          <p className="px-1 text-sm text-muted">
            Move with the arrow keys or WASD, or tap where you want to go. Press E next to a character to talk.
          </p>
        </div>
        <aside className="space-y-3">
          <QuestPanel />
          <Inventory />
        </aside>
      </main>
      {error && (
        <div role="alert" className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-lg rounded-lg border-2 border-danger bg-[#2a0d0d] p-3 text-sm">
          {error} <button className="underline" onClick={clearError}>Dismiss</button>
        </div>
      )}
    </div>
  )
}
