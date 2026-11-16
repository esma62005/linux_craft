import Phaser from 'phaser'
import { BossScene } from './scenes/BossScene'
import { DungeonScene } from './scenes/DungeonScene'
import { PreloadScene } from './scenes/PreloadScene'
import { TerminalScene } from './scenes/TerminalScene'
import { TowerScene } from './scenes/TowerScene'
import { VillageScene } from './scenes/VillageScene'

export const GAME_WIDTH = 960
export const GAME_HEIGHT = 540

export interface InitialState {
  stage: number
  character: string
  dark: number
  stageComplete: boolean
  bossIndex: number
}

export function createGame(parent: HTMLElement, initial: InitialState): Phaser.Game {
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: '#0b1020',
    pixelArt: true,
    physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 0 }, debug: false } },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [PreloadScene, VillageScene, DungeonScene, TowerScene, BossScene, TerminalScene],
  })
  Object.entries(initial).forEach(([key, value]) => game.registry.set(key, value))
  return game
}
