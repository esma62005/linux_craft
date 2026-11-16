import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { audio } from '../game/systems/AudioManager'
import { useGameStore } from '../store/gameStore'

export default function Dialogue() {
  const dialogue = useGameStore((s) => s.dialogue)
  const confirm = useGameStore((s) => s.confirmDialogue)
  const close = useGameStore((s) => s.closeDialogue)
  const [index, setIndex] = useState(0)

  useEffect(() => {
    setIndex(0)
  }, [dialogue])

  useEffect(() => {
    if (dialogue) audio.say(dialogue.lines[Math.min(index, dialogue.lines.length - 1)])
  }, [dialogue, index])

  const last = dialogue ? index >= dialogue.lines.length - 1 : true
  const primary = () => (last ? confirm() : setIndex((i) => i + 1))

  useEffect(() => {
    if (!dialogue) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <AnimatePresence>
      {dialogue && (
        <motion.div
          key={dialogue.npc}
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
          className="absolute inset-x-3 bottom-3 z-20 rounded-lg border-2 border-line bg-panel p-4"
          role="dialog"
          aria-label={`${dialogue.npc} is talking`}
        >
          <div className="font-pixel text-sm text-gold">{dialogue.npc}</div>
          <p className="my-2 min-h-[3.2em] text-lg leading-snug">{dialogue.lines[Math.min(index, dialogue.lines.length - 1)]}</p>
          <div className="flex flex-wrap justify-end gap-2">
            <button className="btn btn-sm !m-0" onClick={close}>Close</button>
            {last && !dialogue.action ? null : (
              <button className="btn btn-sm btn-go !m-0" autoFocus onClick={primary}>
                {last ? dialogue.action : 'Next ▶'}
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
