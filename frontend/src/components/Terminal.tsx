import { useEffect, useRef, useState } from 'react'
import { GOALS } from '../data/fileSystems'
import { STAGES } from '../data/stages'
import { audio } from '../game/systems/AudioManager'
import { useGameStore } from '../store/gameStore'
import { execute, type Line } from '../terminal/engine'

const WELCOME: Line[] = [{ text: 'Welcome to LinuxCraft OS. Type help to list commands.', kind: 'g' }]
const KIND_CLASS: Record<string, string> = { u: 't-u', p: 't-p', e: 't-e', g: 't-g', '': '' }

/** Educational simulator: commands run against a virtual file system, never on the real machine. */
export default function Terminal() {
  const stage = useGameStore((s) => s.stage)
  const def = STAGES[stage]
  const open = useGameStore((s) => s.terminalOpen)
  const stageComplete = useGameStore((s) => s.stageComplete)
  const playerName = useGameStore((s) => s.player?.name ?? 'steve')
  const closeTerminal = useGameStore((s) => s.closeTerminal)
  const advanceStage = useGameStore((s) => s.advanceStage)

  const [lines, setLines] = useState<Line[]>(WELCOME)
  const [cwd, setCwd] = useState<string[]>(def.home ?? [])
  const [value, setValue] = useState('')
  const [busy, setBusy] = useState(false)
  const history = useRef<string[]>([])
  const cursor = useRef(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const logRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!open) return
    panelRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    const t = window.setTimeout(() => inputRef.current?.focus(), 50)
    return () => window.clearTimeout(t)
  }, [open])
  useEffect(() => { logRef.current?.scrollTo({ top: logRef.current.scrollHeight }) }, [lines, open])
  useEffect(() => {
    if (stageComplete) setLines((l) => [...l, { text: '✅ Stage complete! Close the terminal and walk into the portal.', kind: 'g' }])
  }, [stageComplete])

  const user = playerName.toLowerCase().replace(/\W/g, '') || 'steve'
  const prompt = `${user}@linuxcraft:/${cwd.join('/')}$ `
  const push = (...more: Line[]) => setLines((l) => [...l, ...more])

  async function run(raw: string) {
    const line = raw.trim()
    if (!line || busy || !def.fs || !def.home) return
    history.current.push(line)
    cursor.current = history.current.length
    audio.sfx('proc')

    const res = execute(line, { fs: def.fs, home: def.home, cwd })
    const store = useGameStore.getState()
    setCwd(res.cwd)
    if (res.clear) setLines([])
    else setLines((l) => [...l, { text: prompt + line, kind: 'u' }, ...res.lines])

    if (res.lines.some((l) => l.kind === 'e')) audio.sfx('err')
    if (res.lines[0]?.text.includes('command not found')) audio.say('Incorrect command. Try again!')
    if (res.flags.includes('hidden')) audio.sfx('find')
    res.flags.forEach((f) => { const idx = def.triggers[f]; if (idx !== undefined) store.tick(stage, idx) })

    for (const path of res.reads) {
      const code = GOALS[path]
      if (!code || useGameStore.getState().completed[code]) continue
      setBusy(true)
      const result = await store.submit(code, path)
      setBusy(false)
      if (!result) { push({ text: 'Server not reachable. The file was read, but the points were not saved. Try again.', kind: 'e' }); continue }
      if (!result.correct || result.already_done) continue
      const secret = path.endsWith('chest.txt')
      if (secret) {
        audio.sfx('secret')
        audio.secretSting(def.music as never)
        audio.say('Secret room discovered!')
        push({ text: `🗝️ Secret room discovered! +${result.xp_earned} points and +1 heart`, kind: 'g' })
      } else {
        audio.sfx('unlock')
        push({ text: `✨ Collected! +${result.xp_earned} points`, kind: 'g' })
      }
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    e.stopPropagation()
    if (e.key === 'Escape') { closeTerminal(); return }
    if (e.key === 'Enter') {
      const v = value
      setValue('')
      void run(v)
      return
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      cursor.current = Math.max(0, cursor.current - 1)
      setValue(history.current[cursor.current] ?? '')
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      cursor.current = Math.min(history.current.length, cursor.current + 1)
      setValue(history.current[cursor.current] ?? '')
      return
    }
    audio.keyPress()
  }

  if (!open) return null
  return (
    <section ref={panelRef} className="panel !p-3" aria-label="Terminal" onClick={() => inputRef.current?.focus()}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="!m-0 font-pixel !text-[13px]">Terminal</h2>
        <button className="btn btn-sm !m-0 !py-1" onClick={closeTerminal}>Close (Esc)</button>
      </div>
      <div ref={logRef} className="term" role="log" aria-live="polite">
        {lines.map((l, i) => (
          <pre key={i} className={KIND_CLASS[l.kind]}>{l.text}</pre>
        ))}
      </div>
      <div className="term-row">
        <span className="t-u whitespace-nowrap">{prompt}</span>
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label="Terminal input"
        />
      </div>
      {stageComplete && stage < STAGES.length - 1 && (
        <button className="btn btn-go mt-3" onClick={advanceStage}>Next stage ▶</button>
      )}
    </section>
  )
}
