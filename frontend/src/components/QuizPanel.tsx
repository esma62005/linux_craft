import { useEffect, useMemo, useState } from 'react'
import { STAGES } from '../data/stages'
import { gameEvents } from '../game/events'
import { audio } from '../game/systems/AudioManager'
import { useGameStore } from '../store/gameStore'
import { stageQuestions } from '../store/selectors'
import type { SubmitResult } from '../types'

const LETTERS = 'ABCD'

export default function QuizPanel() {
  const stage = useGameStore((s) => s.stage)
  const def = STAGES[stage]
  const open = useGameStore((s) => s.quizOpen)
  const missions = useGameStore((s) => s.missions)
  const quizIndex = useGameStore((s) => s.quizIndex)
  const busyGame = useGameStore((s) => s.busy)
  const submit = useGameStore((s) => s.submit)
  const recordQuiz = useGameStore((s) => s.recordQuiz)
  const loseLife = useGameStore((s) => s.loseLife)
  const nextQuestion = useGameStore((s) => s.nextQuestion)
  const finishStage = useGameStore((s) => s.finishStage)
  const finishGame = useGameStore((s) => s.finishGame)

  const questions = useMemo(() => stageQuestions({ missions, stage }), [missions, stage])
  const q = questions[quizIndex]
  const boss = def.mode === 'boss'

  const [picked, setPicked] = useState<number | null>(null)
  const [result, setResult] = useState<SubmitResult | null>(null)
  const [sending, setSending] = useState(false)

  useEffect(() => { setPicked(null); setResult(null) }, [quizIndex, stage])

  if (!open || !q || !q.options) return null
  const last = quizIndex === questions.length - 1
  const correctIndex = result?.correct_answer ? q.options.indexOf(result.correct_answer) : -1

  async function choose(i: number) {
    if (picked !== null || sending || !q) return
    setSending(true)
    setPicked(i)
    const r = await submit(q.code, String(i))
    setSending(false)
    if (!r) { setPicked(null); return }
    setResult(r)
    recordQuiz(q.code, r.correct)
    if (r.correct) {
      audio.sfx(boss ? 'hit' : 'ok')
      if (boss) gameEvents.emit('boss:hit')
    } else {
      audio.sfx('warn')
      loseLife()
    }
  }

  function next() {
    if (!last) nextQuestion()
    else if (boss) void finishGame()
    else finishStage()
  }

  return (
    <section className="panel" aria-label="Question">
      <h2>{boss ? `💀 ${q.category}` : `🛡️ Permissions Tower · Floor ${quizIndex + 1}/${questions.length}`}</h2>
      <div className="qbar" id="question">{q.prompt}</div>
      <div role="group" aria-labelledby="question">
        {q.options.map((o, i) => {
          const state = result ? (i === correctIndex ? 'ok' : i === picked ? 'no' : '') : ''
          return (
            <button key={o} className={`opt ${state}`} disabled={picked !== null} onMouseEnter={() => audio.sfx('hover')} onClick={() => void choose(i)}>
              <b>{LETTERS[i]}</b>
              {o}
            </button>
          )
        })}
      </div>
      {result && (
        <div aria-live="polite">
          <p>
            {result.correct ? `✅ Correct! +${result.xp_earned}.` : '❌ Wrong. You lost a heart.'} {result.explanation}
          </p>
          <button className="btn btn-go" autoFocus disabled={busyGame} onClick={next}>
            {last ? (boss ? 'Finish the battle ▶' : 'Reach the top ▶') : 'Next question ▶'}
          </button>
        </div>
      )}
    </section>
  )
}
