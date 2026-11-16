import { audio } from '../game/systems/AudioManager'
import { openBoard } from '../nav'
import { useGameStore } from '../store/gameStore'

export default function Navbar() {
  const page = useGameStore((s) => s.page)
  const setPage = useGameStore((s) => s.setPage)
  const quitToMenu = useGameStore((s) => s.quitToMenu)
  const muted = useGameStore((s) => s.settings.muted)
  const updateSettings = useGameStore((s) => s.updateSettings)
  const inGame = page === 'game'

  const link = 'btn btn-sm !m-0 !py-1.5 !text-[14px]'
  return (
    <nav className="fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-2 border-b border-line bg-black/55 px-3 pb-2 pt-[calc(0.5rem+env(safe-area-inset-top,0px))] backdrop-blur-sm">
      <button onClick={quitToMenu} className="font-pixel text-sm tracking-tight text-white" aria-label="LinuxCraft main menu">
        🐧 LINUX<span className="text-gold">CRAFT</span>
      </button>
      <div className="flex items-center gap-2">
        {page !== 'menu' && (
          <button className={link} onClick={quitToMenu}>
            {inGame ? 'Quit to menu' : 'Menu'}
          </button>
        )}
        {!inGame && (
          <>
            <button className={link} onClick={openBoard}>Leaderboard</button>
            <button className={link} onClick={() => setPage('settings')}>Settings</button>
          </>
        )}
        <button
          className={link}
          onClick={() => updateSettings({ muted: !muted })}
          aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
          onMouseEnter={() => audio.sfx('hover')}
        >
          {muted ? '🔇' : '🔊'}
        </button>
      </div>
    </nav>
  )
}
