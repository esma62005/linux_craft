import Phaser from 'phaser'
import { startStage } from '../stageRouter'

const BASE = import.meta.env.BASE_URL
const BACKGROUNDS = ['bg_village', 'bg_cave', 'bg_tower', 'bg_boss']
const CHARACTERS = ['steve', 'alex', 'robo', 'elder', 'miner', 'guardian']
const TILES = ['tree', 'rock', 'crate', 'portal']
const MONSTERS = ['boss0', 'boss1', 'boss2']

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super('PreloadScene')
  }

  preload(): void {
    const { width, height } = this.scale
    const frame = this.add.rectangle(width / 2, height / 2, 320, 22, 0x000000).setStrokeStyle(2, 0x2c5470)
    const bar = this.add.rectangle(width / 2 - 158, height / 2, 4, 14, 0x3fae2f).setOrigin(0, 0.5)
    this.add.text(width / 2, height / 2 - 40, 'LOADING WORLD…', { fontFamily: 'monospace', fontSize: '14px', color: '#9fb6c8' }).setOrigin(0.5)
    this.load.on('progress', (p: number) => { bar.width = 316 * p })
    this.load.once('complete', () => frame.destroy())

    this.load.setBaseURL(BASE)
    BACKGROUNDS.forEach((k) => this.load.image(k, `assets/backgrounds/${k}.jpg`))
    CHARACTERS.forEach((k) => this.load.image(k, `assets/characters/${k}.png`))
    TILES.forEach((k) => this.load.image(k, `assets/tiles/${k}.png`))
    MONSTERS.forEach((k) => this.load.image(k, `assets/monsters/${k}.png`))
  }

  create(): void {
    this.registry.set('ready', true)
    startStage(this.game, this.registry.get('stage') ?? 0)
  }
}
