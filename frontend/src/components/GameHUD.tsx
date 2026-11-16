import { STAGES } from '../data/stages'
import { useGameStore } from '../store/gameStore'

export default function GameHUD() {
  const lives = useGameStore((s) => s.lives)
  const maxLives = useGameStore((s) => s.player?.max_lives ?? 6)
  const stage = useGameStore((s) => s.stage)
  const xp = useGameStore((s) => s.xp)
  const def = STAGES[stage]
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-2 p-2">
      <span className="text-[22px] tracking-[2px] text-[#ff3b3b] [text-shadow:2px_2px_0_#000]" role="img" aria-label={`${lives} of ${maxLives} hearts`}>
        {'♥'.repeat(lives)}{'♡'.repeat(Math.max(0, maxLives - lives))}
      </span>
      <div className="rounded-lg border-2 border-line bg-panel px-3 py-1.5 text-right text-[13px] leading-snug">
        <b className="text-gold">Stage {stage + 1}/{STAGES.length}</b> {def.icon}
        <br />
        {def.name} · {xp} pts
      </div>
    </div>
  )
}
