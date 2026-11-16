export type Character = 'steve' | 'alex' | 'robo'
export type MissionKind = 'terminal' | 'secret' | 'quiz' | 'boss'

export interface Player {
  id: number
  name: string
  character: Character
  max_lives: number
  xp: number
}

export interface Mission {
  id: number
  code: string
  stage: number
  kind: MissionKind
  position: number
  title: string
  prompt: string
  category: string | null
  boss: number | null
  options: string[] | null
  xp: number
  reward: string | null
}

export interface SubmitResult {
  correct: boolean
  xp_earned: number
  total_xp: number
  message: string
  reward: string | null
  heart_bonus: boolean
  already_done: boolean
  explanation: string | null
  correct_answer: string | null
}

export interface InventoryItem {
  item: string
  quantity: number
}

export interface CompleteResult {
  score: number
  xp: number
  life_bonus: number
  rank: string
  position: number
  secrets: number
  achievements: string[]
}

export interface LeaderboardEntry {
  position: number
  name: string
  character: string
  score: number
  rank: string
  secrets: number
  seconds: number
}
