import { useMemo } from 'react'
import { BOSSES, STAGES } from '../data/stages'
import { useGameStore } from '../store/gameStore'
import { foundCount, stageQuestions, terminalGoalCount } from '../store/selectors'

const NO_OBJECTIVES: boolean[] = []

export default function QuestPanel() {
  const stage = useGameStore((s) => s.stage)
  const def = STAGES[stage]
  const objectives = useGameStore((s) => s.objectives[s.stage]) ?? NO_OBJECTIVES
  const found = useGameStore(foundCount)
  const total = useGameStore(terminalGoalCount)
  const missions = useGameStore((s) => s.missions)
  const questions = useMemo(() => stageQuestions({ missions, stage }), [missions, stage])
  const quizIndex = useGameStore((s) => s.quizIndex)
  const quizResults = useGameStore((s) => s.quizResults)
  const stageComplete = useGameStore((s) => s.stageComplete)
  const advanceStage = useGameStore((s) => s.advanceStage)
  const busy = useGameStore((s) => s.busy)
  const finishGame = useGameStore((s) => s.finishGame)
  const openTask = useGameStore((s) => s.openTask)
  const taskOpen = useGameStore((s) => s.terminalOpen || s.quizOpen)

  return (
    <div className="panel">
      {def.mode === 'terminal' && (
        <div className="inline-block rounded-lg border-2 border-line bg-panel px-3 py-1 text-xl font-bold text-gold" aria-label={`${found} of ${total} collected`}>
          {def.itemIcon} {found}/{total}
        </div>
      )}
      {def.mode === 'quiz' && (
        <div className="inline-block rounded-lg border-2 border-line px-3 py-1 text-xl font-bold text-gold">
          {def.itemIcon} Floor {Math.min(quizIndex + (stageComplete ? 0 : 1), questions.length)}/{questions.length}
        </div>
      )}
      <h2 className="mt-3">{def.title}</h2>
      <p>{def.description}</p>

      {def.mode === 'terminal' && (
        <ul className="m-0 list-none p-0">
          {def.objectives.map((o, i) => (
            <li key={o} className={`objective my-1.5 ${objectives[i] ? 'done' : ''}`}>{o}</li>
          ))}
        </ul>
      )}

      {def.mode === 'boss' && (
        <ol className="m-0 list-none p-0">
          {questions.map((q, i) => (
            <li key={q.code} className="my-2 flex items-center justify-between gap-2 text-[15px]">
              <span style={{ color: BOSSES[q.boss ?? 0].color }}>{i + 1}. {q.category}</span>
              <span
                className={`grid h-5 w-5 place-items-center rounded-full border-2 text-xs ${quizResults[q.code] ? 'border-[#4cd04c] text-[#4cd04c]' : 'border-muted'}`}
                aria-label={quizResults[q.code] ? 'defeated' : 'open'}
              >
                {quizResults[q.code] ? '✓' : ''}
              </span>
            </li>
          ))}
        </ol>
      )}

      <div className="mt-3 rounded-md bg-black/40 p-2.5 text-sm text-muted">💡 {stageComplete ? 'Stage complete! Walk into the glowing portal or press the button.' : def.hint}</div>

      {!stageComplete && !taskOpen && (
        <button className="btn btn-go mt-3" onClick={openTask}>
          {def.mode === 'terminal' ? '⌨️ Open terminal' : def.mode === 'quiz' ? '🛡️ Start questions' : '⚔️ Fight!'}
        </button>
      )}

      {stageComplete && stage < STAGES.length - 1 && (
        <button className="btn btn-go mt-3" onClick={advanceStage}>Next stage ▶</button>
      )}
      {stageComplete && stage === STAGES.length - 1 && (
        <button className="btn btn-go mt-3" disabled={busy} onClick={() => void finishGame()}>See my results ▶</button>
      )}
    </div>
  )
}
