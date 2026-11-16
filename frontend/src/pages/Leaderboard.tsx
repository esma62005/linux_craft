import { useEffect } from 'react'
import { rankFor } from '../data/items'
import { audio } from '../game/systems/AudioManager'
import { useLeaderboard } from '../hooks/useLeaderboard'
import { leaveBoard } from '../nav'

const MEDALS = ['🥇', '🥈', '🥉']

/** Big-screen board for the projector: http://<ip>:8000/#board */
export default function Leaderboard() {
  const { entries, live, loaded } = useLeaderboard(10)
  useEffect(() => { audio.play('menu') }, [])

  return (
    <div className="relative min-h-screen">
      <div className="fixed inset-0 -z-10 bg-cover bg-center opacity-60" style={{ backgroundImage: 'url(/assets/backgrounds/bg_village.jpg)' }} aria-hidden="true" />
      <main className="mx-auto max-w-3xl px-4 pt-24 pb-10">
        <div className="panel">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-pixel !text-[15px] leading-relaxed">🏆 LinuxCraft Live Leaderboard</h2>
            <span className={`text-xs ${live ? 'text-[#6dff6d]' : 'text-muted'}`}>{live ? '● live' : '○ refreshing every 5 s'}</span>
          </div>
          {loaded && entries.length === 0 ? (
            <p className="py-6 text-center text-xl text-muted">Waiting for the first player…</p>
          ) : (
            <table className="board mt-2">
              <tbody>
                {entries.map((e) => (
                  <tr key={`${e.position}-${e.name}-${e.score}`} className="text-[clamp(16px,3vw,24px)]">
                    <td className="w-12">{MEDALS[e.position - 1] ?? `${e.position}.`}</td>
                    <td>{e.name}</td>
                    <td className="text-right">{e.score} XP</td>
                    <td className="hidden text-right text-muted sm:table-cell">{e.rank || rankFor(e.score)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <button className="btn btn-sm mt-4" onClick={leaveBoard}>Back</button>
        </div>
      </main>
    </div>
  )
}
