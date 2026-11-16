import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { STAGES } from '../data/stages'
import { audio, type MusicName } from '../game/systems/AudioManager'
import { gameEvents } from '../game/events'
import { completeGame, createPlayer } from '../services/playerService'
import { listMissions, submitMission } from '../services/missionService'
import type { Character, CompleteResult, InventoryItem, Mission, Player, SubmitResult } from '../types'

export type Page = 'menu' | 'game' | 'settings' | 'leaderboard' | 'victory' | 'gameover'

export interface Settings { volume: number; muted: boolean; narrator: boolean }
export interface Dialogue { npc: string; lines: string[]; action: string | null }

export interface GameState {
  page: Page
  settings: Settings
  player: Player | null
  lives: number
  xp: number
  secrets: number
  stage: number
  missions: Mission[]
  completed: Record<string, boolean>
  inventory: InventoryItem[]
  objectives: Record<number, boolean[]>
  stageComplete: boolean
  dialogue: Dialogue | null
  terminalOpen: boolean
  quizOpen: boolean
  quizIndex: number
  quizResults: Record<string, boolean>
  startedAt: number
  result: CompleteResult | null
  busy: boolean
  error: string | null

  setPage: (page: Page) => void
  updateSettings: (patch: Partial<Settings>) => void
  startGame: (name: string, character: Character, maxLives: number) => Promise<void>
  submit: (code: string, answer: string) => Promise<SubmitResult | null>
  loseLife: () => boolean
  tick: (stage: number, index: number) => void
  openNpcDialogue: () => void
  confirmDialogue: () => void
  openTask: () => void
  closeDialogue: () => void
  closeTerminal: () => void
  recordQuiz: (code: string, correct: boolean) => void
  nextQuestion: () => void
  finishStage: () => void
  advanceStage: () => void
  finishGame: () => Promise<void>
  quitToMenu: () => void
  clearError: () => void
}

const freshObjectives = () => Object.fromEntries(STAGES.map((s) => [s.id, s.objectives.map(() => false)])) as Record<number, boolean[]>

const addItem = (items: InventoryItem[], item: string): InventoryItem[] =>
  items.some((i) => i.item === item)
    ? items.map((i) => (i.item === item ? { ...i, quantity: i.quantity + 1 } : i))
    : [...items, { item, quantity: 1 }]

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      page: 'menu',
      settings: { volume: 0.7, muted: false, narrator: true },
      player: null,
      lives: 6,
      xp: 0,
      secrets: 0,
      stage: 0,
      missions: [],
      completed: {},
      inventory: [],
      objectives: freshObjectives(),
      stageComplete: false,
      dialogue: null,
      terminalOpen: false,
      quizOpen: false,
      quizIndex: 0,
      quizResults: {},
      startedAt: 0,
      result: null,
      busy: false,
      error: null,

      setPage: (page) => set({ page }),

      updateSettings: (patch) => {
        const settings = { ...get().settings, ...patch }
        audio.configure(settings.volume, settings.muted, settings.narrator)
        set({ settings })
      },

      startGame: async (name, character, maxLives) => {
        set({ busy: true, error: null })
        try {
          const [player, missions] = await Promise.all([createPlayer(name, character, maxLives), listMissions()])
          set({
            player, missions, lives: maxLives, xp: 0, secrets: 0, stage: 0, completed: {}, inventory: [],
            objectives: freshObjectives(), stageComplete: false, dialogue: null, terminalOpen: false, quizOpen: false,
            quizIndex: 0, quizResults: {}, startedAt: Date.now(), result: null, busy: false, page: 'game',
          })
          audio.sfx('start')
        } catch {
          set({ busy: false, error: 'Cannot reach the game server. Start the backend (uvicorn app.main:app --port 8000) and try again.' })
        }
      },

      tick: (stage, index) => {
        const list = get().objectives[stage]
        if (!list || list[index] === undefined || list[index]) return
        const next = [...list]
        next[index] = true
        set({ objectives: { ...get().objectives, [stage]: next } })
      },

      submit: async (code, answer) => {
        const { player, missions } = get()
        const mission = missions.find((m) => m.code === code)
        if (!player || !mission) return null
        try {
          const res = await submitMission(mission.id, player.id, answer)
          if (res.correct && !res.already_done) {
            set((s) => ({
              xp: res.total_xp,
              completed: { ...s.completed, [code]: true },
              inventory: res.reward ? addItem(s.inventory, res.reward) : s.inventory,
              lives: res.heart_bonus ? Math.min(s.player?.max_lives ?? s.lives, s.lives + 1) : s.lives,
              secrets: s.secrets + (mission.kind === 'secret' ? 1 : 0),
            }))
            const s = get()
            const def = STAGES[s.stage]
            if (def.mode === 'terminal' && !s.stageComplete) {
              const goals = s.missions.filter((m) => m.stage === s.stage && m.kind === 'terminal')
              if (goals.every((m) => s.completed[m.code])) {
                if (def.completeObjective !== undefined) get().tick(s.stage, def.completeObjective)
                get().finishStage()
              }
            }
          }
          return res
        } catch {
          set({ error: 'The server did not answer. Check that the backend is running.' })
          return null
        }
      },

      loseLife: () => {
        const lives = Math.max(0, get().lives - 1)
        set({ lives })
        gameEvents.emit('boss:miss')
        if (lives <= 0) {
          audio.play(null)
          set({ page: 'gameover', quizOpen: false, terminalOpen: false, dialogue: null })
          return true
        }
        return false
      },

      openNpcDialogue: () => {
        const { stage, stageComplete } = get()
        const npc = STAGES[stage].npc
        const lines = stageComplete && npc.doneLine ? [npc.doneLine] : npc.lines
        set({ dialogue: { npc: npc.name, lines, action: stageComplete ? null : npc.action } })
        audio.sfx('click')
      },

      confirmDialogue: () => {
        const { dialogue, stage } = get()
        if (!dialogue) return
        const def = STAGES[stage]
        set({ dialogue: null })
        if (!dialogue.action) return
        if (def.mode === 'terminal') {
          set({ terminalOpen: true })
          if (def.openObjective !== undefined) get().tick(stage, def.openObjective)
        } else {
          set({ quizOpen: true })
        }
      },

      openTask: () => {
        const { stage, stageComplete } = get()
        if (stageComplete) return
        const def = STAGES[stage]
        set({ dialogue: null })
        if (def.mode === 'terminal') {
          set({ terminalOpen: true })
          if (def.openObjective !== undefined) get().tick(stage, def.openObjective)
        } else {
          set({ quizOpen: true })
        }
      },

      closeDialogue: () => set({ dialogue: null }),
      closeTerminal: () => set({ terminalOpen: false }),
      recordQuiz: (code, correct) => set((s) => ({ quizResults: { ...s.quizResults, [code]: correct } })),
      nextQuestion: () => set((s) => ({ quizIndex: s.quizIndex + 1 })),

      finishStage: () => {
        set({ stageComplete: true, quizOpen: false })
        gameEvents.emit('stage:complete')
        audio.sfx('win')
      },

      advanceStage: () => {
        const next = get().stage + 1
        if (next >= STAGES.length) return
        set({ stage: next, stageComplete: false, dialogue: null, terminalOpen: false, quizOpen: false, quizIndex: 0 })
      },

      finishGame: async () => {
        const { player, lives, startedAt } = get()
        if (!player) return
        set({ busy: true, error: null })
        try {
          const result = await completeGame(player.id, lives, Math.round((Date.now() - startedAt) / 1000))
          set({ result, busy: false, page: 'victory', quizOpen: false })
          audio.play('victory')
          audio.sfx('boom')
          window.setTimeout(() => audio.sfx('fire'), 600)
        } catch {
          set({ busy: false, error: 'Could not save your score. Check the server and press the button again.' })
        }
      },

      quitToMenu: () => {
        set({ page: 'menu', dialogue: null, terminalOpen: false, quizOpen: false })
        audio.play('menu' as MusicName)
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'linuxcraft-settings',
      partialize: (s) => ({ settings: s.settings }),
    },
  ),
)
