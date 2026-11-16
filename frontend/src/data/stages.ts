import { FS1, FS2, type Dir } from './fileSystems'

export type StageMode = 'terminal' | 'quiz' | 'boss'

export interface NpcDef {
  id: string
  name: string
  texture: string
  x: number
  y: number
  lines: string[]
  action: string
  doneLine: string
}

export interface StageDef {
  id: number
  name: string
  icon: string
  bg: string
  scene: string
  music: string
  narration: string
  mode: StageMode
  title: string
  description: string
  hint: string
  objectives: string[]
  /** terminal stages: which objective a learning event ticks */
  triggers: Record<string, number>
  openObjective?: number
  completeObjective?: number
  fs?: Dir
  home?: string[]
  itemIcon: string
  npc: NpcDef
  darkness: (found: number) => number
}

export const STAGES: StageDef[] = [
  {
    id: 0, name: 'Linux Village', icon: '🏠', bg: 'bg_village', scene: 'VillageScene', music: 'village',
    narration: 'Welcome, Linux Explorer! The village is dark. Find the keys.',
    mode: 'terminal', title: 'Find the keys', description: 'Explore with ls, cd and cat. Start with: cat readme.txt',
    hint: 'Use commands: ls, cd, cat, pwd … (type help)',
    objectives: ['Open the Terminal', 'Use basic Linux commands', 'Find hidden files', 'Collect 3 keys to open the gate'],
    triggers: { any: 1, hidden: 2 }, openObjective: 0, completeObjective: 3,
    fs: FS1, home: ['home', 'steve'], itemIcon: '🔑',
    npc: {
      id: 'elder', name: 'Elder Tux', texture: 'elder', x: 560, y: 420,
      lines: [
        'The village is dark and the gate is locked, traveler.',
        'Three keys are hidden in the computer. Open the terminal and look around.',
        'Hidden files start with a dot. Try: cat readme.txt',
      ],
      action: 'Open the terminal',
      doneLine: 'You found all the keys! Step into the portal to continue.',
    },
    darkness: (k) => Math.max(0, 0.62 - 0.18 * k),
  },
  {
    id: 1, name: 'File System Dungeon', icon: '⛏️', bg: 'bg_cave', scene: 'DungeonScene', music: 'term',
    narration: 'You entered the dungeon. Look for hidden rooms.',
    mode: 'terminal', title: 'Find the hidden ore', description: 'Three files hold ore. Start with: cat entrance/map.txt',
    hint: 'Use commands: ls, cd, cat, pwd, find, grep -r … (type help)',
    objectives: ['Read the cave map', 'Search with find or grep', 'Collect 3 ore blocks'],
    triggers: { map: 0, search: 1 }, completeObjective: 2,
    fs: FS2, home: ['cave'], itemIcon: '💎',
    npc: {
      id: 'miner', name: 'Old Miner', texture: 'miner', x: 520, y: 430,
      lines: [
        'Careful in here. Three ore blocks are buried deep in the tunnels.',
        'You do not need a pickaxe, only the terminal. find and grep can search every tunnel at once.',
      ],
      action: 'Open the terminal',
      doneLine: 'All the ore is yours. The portal is open.',
    },
    darkness: (k) => Math.max(0, 0.4 - 0.1 * k),
  },
  {
    id: 2, name: 'Permissions Tower', icon: '🗼', bg: 'bg_tower', scene: 'TowerScene', music: 'tower',
    narration: 'Welcome to the Permissions Tower.',
    mode: 'quiz', title: 'Climb the tower', description: 'Answer each question about file permissions to climb one floor.',
    hint: 'chmod changes permissions: r = 4, w = 2, x = 1.',
    objectives: [], triggers: {}, itemIcon: '🛡️',
    npc: {
      id: 'guardian', name: 'Tower Guardian', texture: 'guardian', x: 500, y: 430,
      lines: ['Only those who understand permissions may climb.', 'Every wrong answer costs you a heart.'],
      action: 'Climb the tower',
      doneLine: 'You reached the top. The portal leads to the final boss.',
    },
    darkness: () => 0.25,
  },
  {
    id: 3, name: 'Final Boss: Kernel', icon: '💀', bg: 'bg_boss', scene: 'BossScene', music: 'boss',
    narration: 'Boss battle! Defeat the bosses.',
    mode: 'boss', title: 'Defeat 3 bosses', description: 'The Bug, The Firewall and the Kernel Monster. Answer correctly to damage them.',
    hint: 'Each correct answer weakens the boss.',
    objectives: [], triggers: {}, itemIcon: '💀',
    npc: {
      id: 'kernel', name: 'Kernel Monster', texture: 'boss2', x: 480, y: 250,
      lines: ['I am the Kernel. I run everything here.', 'Answer correctly and my power fades. Fail, and the system crashes.'],
      action: 'Fight!',
      doneLine: '',
    },
    darkness: () => 0.15,
  },
]

export const BOSSES = [
  { name: 'The Bug', color: '#5ccf3f' },
  { name: 'The Firewall', color: '#ff9a2a' },
  { name: 'Kernel Monster', color: '#d62a1c' },
]

export const CHARACTERS = [
  { id: 'steve', label: '🧑 Steve' },
  { id: 'alex', label: '👩 Alex' },
  { id: 'robo', label: '🤖 Robo' },
] as const

export const DIFFICULTIES = [
  { lives: 8, label: 'Easy · 8 hearts' },
  { lives: 6, label: 'Normal · 6 hearts' },
  { lives: 4, label: 'Hard · 4 hearts' },
] as const
