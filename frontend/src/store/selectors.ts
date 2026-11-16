import type { GameState } from './gameStore'

type S = Pick<GameState, 'missions' | 'stage' | 'completed' | 'quizIndex' | 'quizResults'>

/** Quiz / boss questions of the current stage, in order. */
export const stageQuestions = (s: Pick<GameState, 'missions' | 'stage'>) =>
  s.missions.filter((m) => m.stage === s.stage && (m.kind === 'quiz' || m.kind === 'boss')).sort((a, b) => a.position - b.position)

/** Number of terminal goals (keys / ore) collected in the current stage. */
export const foundCount = (s: S): number =>
  s.missions.filter((m) => m.stage === s.stage && m.kind === 'terminal' && s.completed[m.code]).length

export const terminalGoalCount = (s: Pick<GameState, 'missions' | 'stage'>): number =>
  s.missions.filter((m) => m.stage === s.stage && m.kind === 'terminal').length

/** Which boss (0..2) the current boss question belongs to. */
export const bossIndexOf = (s: S): number => {
  const list = stageQuestions({ missions: s.missions, stage: 3 })
  const q = list[Math.min(s.quizIndex, Math.max(0, list.length - 1))]
  return q?.boss ?? 0
}

/** Remaining boss power in percent: 100 minus the share of its questions answered correctly. */
export const bossHpOf = (s: Pick<GameState, 'missions' | 'quizResults'>, boss: number): number => {
  const group = s.missions.filter((m) => m.kind === 'boss' && m.boss === boss)
  if (group.length === 0) return 100
  const ok = group.filter((m) => s.quizResults[m.code]).length
  return Math.round(100 - (100 * ok) / group.length)
}
