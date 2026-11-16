import { Suspense, lazy, useEffect } from 'react'
import Navbar from './components/Navbar'
import { audio } from './game/systems/AudioManager'
import GameOver from './pages/GameOver'
import Leaderboard from './pages/Leaderboard'
import MainMenu from './pages/MainMenu'
import Settings from './pages/Settings'
import Victory from './pages/Victory'
import { useGameStore } from './store/gameStore'

// Phaser is large: load the game page only when the player starts.
const GamePage = lazy(() => import('./pages/GamePage'))

export default function App() {
  const page = useGameStore((s) => s.page)
  const setPage = useGameStore((s) => s.setPage)
  const settings = useGameStore((s) => s.settings)

  useEffect(() => { audio.configure(settings.volume, settings.muted, settings.narrator) }, [settings])

  // #board opens the projector leaderboard directly
  useEffect(() => {
    const sync = () => {
      const s = useGameStore.getState()
      if (location.hash === '#board') setPage('leaderboard')
      else if (s.page === 'leaderboard') setPage('menu')
    }
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [setPage])

  return (
    <>
      <Navbar />
      {page === 'menu' && <MainMenu />}
      {page === 'settings' && <Settings />}
      {page === 'leaderboard' && <Leaderboard />}
      {page === 'victory' && <Victory />}
      {page === 'gameover' && <GameOver />}
      {page === 'game' && (
        <Suspense fallback={<div className="grid min-h-screen place-items-center font-pixel text-muted">Loading…</div>}>
          <GamePage />
        </Suspense>
      )}
    </>
  )
}
