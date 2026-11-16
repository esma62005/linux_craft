import { BOSSES } from '../data/stages'
import { useGameStore } from '../store/gameStore'
import { bossHpOf, bossIndexOf } from '../store/selectors'

export default function BossHealth() {
  const index = useGameStore(bossIndexOf)
  const hp = useGameStore((s) => bossHpOf(s, bossIndexOf(s)))
  const boss = BOSSES[index]
  return (
    <div className="pointer-events-none absolute left-1/2 top-12 z-10 w-[min(70%,360px)] -translate-x-1/2 text-center">
      <div className="font-pixel text-[15px] [text-shadow:2px_2px_0_#000]" style={{ color: boss.color }}>{boss.name}</div>
      <div className="hp mt-1" role="progressbar" aria-valuenow={hp} aria-valuemin={0} aria-valuemax={100} aria-label={`${boss.name} power`}>
        <i style={{ width: `${hp}%` }} />
      </div>
    </div>
  )
}
