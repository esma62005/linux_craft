import { motion } from 'framer-motion'
import { CHARACTERS } from '../data/stages'
import { useLeaderboard } from '../hooks/useLeaderboard'
import { useGameStore } from '../store/gameStore'

export default function Victory() {
  const result = useGameStore((s) => s.result)
  const player = useGameStore((s) => s.player)
  const lives = useGameStore((s) => s.lives)
  const startedAt = useGameStore((s) => s.startedAt)
  const quitToMenu = useGameStore((s) => s.quitToMenu)
  const { entries, loaded } = useLeaderboard(5)
  if (!result || !player) return null

  const seconds = Math.round((Date.now() - startedAt) / 1000)
  const avatar = CHARACTERS.find((c) => c.id === player.character)?.label.split(' ')[0] ?? '🧑'

  return (
    <div className="relative min-h-screen">
      <div className="fixed inset-0 -z-10 bg-cover bg-center opacity-70" style={{ backgroundImage: 'url(/assets/backgrounds/bg_village.jpg)' }} aria-hidden="true" />
      <main className="mx-auto max-w-4xl px-4 pb-10 pt-24">
        <motion.h1
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 160, damping: 12 }}
          className="my-2 text-center font-pixel text-[clamp(22px,6vw,42px)] text-[#5dff4a] [text-shadow:3px_3px_0_#1a5a10,5px_5px_0_#000]"
        >
          SYSTEM RESTORED!
        </motion.h1>
        <p className="mb-4 text-center text-xl font-bold text-white [text-shadow:2px_2px_0_#000]">
          The village is bright again. You are now a {result.rank}!
        </p>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-3">
            <div className="panel !border-gold font-mono leading-8">
              {avatar} <b>{player.name}</b><br />
              Rank: {result.rank}<br />
              Secret rooms: {result.secrets}/2<br />
              Score: {result.score} XP · Time: {seconds}s<br />
              Hearts left: {lives} (+{result.life_bonus})<br />
              {result.achievements.map((a) => <span key={a} className="block text-[#6dff6d]">✓ {a}</span>)}
            </div>
            <button className="btn btn-go" onClick={quitToMenu}>Play again</button>
          </div>

          <div className="space-y-3">
            <div className="panel">
              <div className="stat">⭐ Your score<b>{result.score}</b></div>
              <div className="stat mt-2">🏅 Position on the leaderboard<b>#{result.position}</b></div>
            </div>
            <div className="panel">
              <h2>🏆 Leaderboard</h2>
              {loaded && entries.length === 0 ? (
                <p className="stat">No scores yet.</p>
              ) : (
                <table className="board">
                  <tbody>
                    {entries.map((e) => {
                      const me = e.name === player.name && e.score === result.score
                      return (
                        <tr key={`${e.position}-${e.name}`} className={me ? 'me' : ''}>
                          <td>{e.position}.</td>
                          <td>{me ? 'You' : e.name}</td>
                          <td className="text-right">{e.score}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
