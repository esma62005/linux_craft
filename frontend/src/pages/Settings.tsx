import { audio } from '../game/systems/AudioManager'
import { useGameStore } from '../store/gameStore'

export default function Settings() {
  const settings = useGameStore((s) => s.settings)
  const update = useGameStore((s) => s.updateSettings)
  const setPage = useGameStore((s) => s.setPage)

  return (
    <div className="relative min-h-screen">
      <div className="fixed inset-0 -z-10 bg-cover bg-center opacity-70" style={{ backgroundImage: 'url(/assets/backgrounds/bg_village.jpg)' }} aria-hidden="true" />
      <main className="mx-auto max-w-md px-4 pt-24">
        <div className="panel space-y-4">
          <h2>Settings</h2>
          <label className="block">
            <span className="stat">Volume ({Math.round(settings.volume * 100)}%)</span>
            <input
              type="range" min={0} max={1} step={0.05} value={settings.volume}
              className="mt-1 w-full accent-grass"
              onChange={(e) => update({ volume: Number(e.target.value) })}
              onMouseUp={() => audio.sfx('ok')}
            />
          </label>
          <label className="flex items-center justify-between gap-3">
            <span>Mute all sounds</span>
            <input type="checkbox" className="h-5 w-5 accent-grass" checked={settings.muted} onChange={(e) => update({ muted: e.target.checked })} />
          </label>
          <label className="flex items-center justify-between gap-3">
            <span>Narrator voice</span>
            <input type="checkbox" className="h-5 w-5 accent-grass" checked={settings.narrator} onChange={(e) => update({ narrator: e.target.checked })} />
          </label>
          <p className="text-sm text-muted">The narrator uses your browser’s text-to-speech. Install an English male voice on the Open Day computer for the best result.</p>
          <button className="btn btn-go" onClick={() => setPage('menu')}>Back</button>
        </div>
      </main>
    </div>
  )
}
