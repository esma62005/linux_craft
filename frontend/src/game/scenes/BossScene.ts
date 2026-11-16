import Phaser from 'phaser'
import { gameEvents } from '../events'
import { Boss } from '../entities/Boss'

const TINTS = [0xb6ffb0, 0xffd0a0, 0xff9a9a]

/** The final arena: the hero faces the bosses; React drives the fight through events. */
export class BossScene extends Phaser.Scene {
  private boss!: Boss
  private hero!: Phaser.GameObjects.Image
  private bg!: Phaser.GameObjects.Image
  private unsubscribe: Array<() => void> = []

  constructor() {
    super('BossScene')
  }

  create(): void {
    const { width: W, height: H } = this.scale
    this.unsubscribe = []
    const index: number = this.registry.get('bossIndex') ?? 0

    this.bg = this.add.image(W / 2, H / 2, 'bg_boss').setDepth(-1000)
    this.bg.setScale(Math.max(W / this.bg.width, H / this.bg.height)).setTint(TINTS[index])
    this.add.rectangle(W / 2, 470, W, 130, 0x000000, 0.3).setDepth(-900)

    this.boss = new Boss(this, W / 2, 230, index)
    this.hero = this.add.image(190, 500, this.registry.get('character') ?? 'steve').setOrigin(0.5, 1).setScale(1.5).setFlipX(false)
    this.tweens.add({ targets: this.hero, y: this.hero.y - 5, yoyo: true, repeat: -1, duration: 700, ease: 'Sine.inOut' })
    this.add.rectangle(W / 2, H / 2, W, H, 0x02040c, 0.15).setDepth(100000)

    this.unsubscribe.push(
      gameEvents.on('boss:hit', () => {
        this.boss.hit()
        this.tweens.add({ targets: this.hero, x: this.hero.x + 90, yoyo: true, duration: 120, ease: 'Quad.out' })
      }),
      gameEvents.on('boss:miss', () => this.boss.attack()),
      gameEvents.on('boss:change', (i: number) => {
        this.boss.setBoss(i)
        this.bg.setTint(TINTS[i] ?? 0xffffff)
      }),
    )
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.unsubscribe.forEach((off) => off()))
  }
}
