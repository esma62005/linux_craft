import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { CHARACTERS, DIFFICULTIES } from '../data/stages'
import { audio } from '../game/systems/AudioManager'
import { openBoard } from '../nav'
import { useGameStore } from '../store/gameStore'
import type { Character } from '../types'

type View = 'menu' | 'new' | 'how' | 'about' | 'exit'

const INFO: Record<'how' | 'about' | 'exit', { title: string; body: string }> = {
  how: {
    title: 'How to play',
    body: 'Walk to the characters and press E to talk. Type real Linux commands in the Terminal to find keys and ore, answer permission questions in the tower, then defeat the Kernel Monster. Every wrong answer costs one heart. Type help in the terminal for the list of commands.',
  },
  about: {
    title: 'About',
    body: 'LinuxCraft is a Minecraft-style game that teaches Linux and cybersecurity basics in 3–5 minutes. Built for the university Open Day. The terminal is a safe simulator: it never runs real commands.',
  },
  exit: { title: 'Thanks for playing!', body: 'Come back soon and keep exploring Linux.' },
}

export default function MainMenu() {
  const [view, setView] = useState<View>('menu')
  const [name, setName] = useState('')
  const [character, setCharacter] = useState<Character>('steve')
  const [lives, setLives] = useState(6)
  const busy = useGameStore((s) => s.busy)
  const error = useGameStore((s) => s.error)
  const startGame = useGameStore((s) => s.startGame)
  const setPage = useGameStore((s) => s.setPage)

  useEffect(() => { audio.play('menu') }, [])

  const hover = () => audio.sfx('hover')
  const click = (fn: () => void) => () => { audio.sfx('click'); fn() }
  const start = () => { audio.sfx('start'); void startGame(name.trim() || 'Steve', character, lives) }

  return (
    <div className="relative min-h-screen">
      <div className="fixed inset-0 -z-10 bg-[#241b4a] bg-cover bg-top" style={{ backgroundImage: 'url(/assets/backgrounds/bg_title.jpg)' }} aria-hidden="true" />
      <h1 className="sr-only">LinuxCraft – The Terminal Quest</h1>
      <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-start px-4 pt-[44vh] max-[900px]:portrait:pt-[68vw]">
        <AnimatePresence mode="wait">
          <motion.div key={view} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
            {view === 'menu' && (
              <div className="space-y-2.5">
                <button className="btn btn-go" onMouseEnter={hover} onClick={click(() => setView('new'))}>▶ Play</button>
                <button className="btn" onMouseEnter={hover} onClick={click(() => setView('how'))}>How to play</button>
                <button className="btn" onMouseEnter={hover} onClick={click(openBoard)}>Live leaderboard</button>
                <button className="btn" onMouseEnter={hover} onClick={click(() => setPage('settings'))}>Settings</button>
                <button className="btn" onMouseEnter={hover} onClick={click(() => setView('about'))}>About</button>
                <button className="btn" onMouseEnter={hover} onClick={click(() => setView('exit'))}>Exit</button>
              </div>
            )}

            {view === 'new' && (
              <form className="panel space-y-3" onSubmit={(e) => { e.preventDefault(); start() }}>
                <h2>Your player</h2>
                <label className="stat block" htmlFor="name">Name on the leaderboard</label>
                <input id="name" className="field" maxLength={14} autoComplete="off" placeholder="Steve" autoFocus value={name} onChange={(e) => setName(e.target.value)} />
                <label className="stat block" htmlFor="char">Character</label>
                <select id="char" className="field" value={character} onChange={(e) => setCharacter(e.target.value as Character)}>
                  {CHARACTERS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                </select>
                <label className="stat block" htmlFor="diff">Difficulty</label>
                <select id="diff" className="field" value={lives} onChange={(e) => setLives(Number(e.target.value))}>
                  {DIFFICULTIES.map((d) => <option key={d.lives} value={d.lives}>{d.label}</option>)}
                </select>
                {error && <p role="alert" className="text-sm text-[#ff9b9b]">{error}</p>}
                <button type="submit" className="btn btn-go" disabled={busy}>{busy ? 'Connecting…' : 'Start the quest'}</button>
                <button type="button" className="btn" onClick={click(() => setView('menu'))}>Back</button>
              </form>
            )}

            {(view === 'how' || view === 'about' || view === 'exit') && (
              <div className="panel">
                <h2>{INFO[view].title}</h2>
                <p>{INFO[view].body}</p>
                <button className="btn mt-3" onClick={click(() => setView('menu'))}>Back</button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}
