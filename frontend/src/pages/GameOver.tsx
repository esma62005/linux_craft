import { motion } from 'framer-motion'
import { STAGES } from '../data/stages'
import { useGameStore } from '../store/gameStore'

export default function GameOver() {
  const stage = useGameStore((s) => s.stage)
  const xp = useGameStore((s) => s.xp)
  const quitToMenu = useGameStore((s) => s.quitToMenu)
  return (
    <div className="relative min-h-screen">
      <div className="fixed inset-0 -z-10 bg-cover bg-center opacity-50" style={{ backgroundImage: 'url(/assets/backgrounds/bg_boss.jpg)' }} aria-hidden="true" />
      <main className="mx-auto max-w-md px-4 pt-32">
        <motion.div initial={{ x: 0 }} animate={{ x: [0, -8, 8, -6, 6, 0] }} transition={{ duration: 0.4 }} className="panel text-center">
          <h2 className="!text-2xl">💀 Game over</h2>
          <p>The system crashed at {STAGES[stage].name} with {xp} points.</p>
          <button className="btn btn-go mt-3" onClick={quitToMenu}>Try again</button>
        </motion.div>
      </main>
    </div>
  )
}
