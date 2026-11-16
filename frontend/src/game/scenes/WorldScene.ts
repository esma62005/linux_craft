import Phaser from 'phaser'
import { STAGES } from '../../data/stages'
import { gameEvents } from '../events'
import { NPC } from '../entities/NPC'
import { Player } from '../entities/Player'
import { addSolid, clampToArea, isNear, type WalkArea } from '../systems/Collision'
import { createKeys, keyboardDirection, targetDirection, type Keys } from '../systems/Movement'

export interface SolidDef { texture: 'tree' | 'rock' | 'crate'; x: number; y: number }

export interface WorldConfig {
  key: string
  stage: number
  bg: string
  walk: WalkArea
  spawn: { x: number; y: number }
  portal: { x: number; y: number }
  solids: SolidDef[]
}

const SOLID_SIZE: Record<SolidDef['texture'], [number, number]> = { tree: [26, 14], rock: [44, 20], crate: [44, 22] }

/** Shared behaviour of the walkable stages: movement, NPC talk, portal, darkness. */
export abstract class WorldScene extends Phaser.Scene {
  protected player!: Player
  protected npc!: NPC
  private portal!: Phaser.GameObjects.Image
  private portalLabel!: Phaser.GameObjects.Text
  private prompt!: Phaser.GameObjects.Text
  private dark!: Phaser.GameObjects.Rectangle
  private keys!: Keys
  private target: Phaser.Math.Vector2 | null = null
  private locked = false
  private portalOpen = false
  private portalLatch = false
  private unsubscribe: Array<() => void> = []
  private readonly cfg: WorldConfig

  constructor(cfg: WorldConfig) {
    super(cfg.key)
    this.cfg = cfg
  }

  create(): void {
    const { width: W, height: H } = this.scale
    const walk = this.cfg.walk
    this.target = null
    this.locked = false
    this.portalOpen = false
    this.portalLatch = false
    this.unsubscribe = []

    const bg = this.add.image(W / 2, H / 2, this.cfg.bg).setDepth(-1000)
    bg.setScale(Math.max(W / bg.width, H / bg.height))
    this.add
      .rectangle((walk.minX + walk.maxX) / 2, (walk.minY + walk.maxY) / 2 - 14, walk.maxX - walk.minX + 60, walk.maxY - walk.minY + 40, 0x000000, 0.24)
      .setStrokeStyle(2, 0xffffff, 0.14)
      .setDepth(-900)

    const solids: Phaser.GameObjects.Rectangle[] = []
    this.cfg.solids.forEach((s) => {
      this.add.image(s.x, s.y, s.texture).setOrigin(0.5, 1).setDepth(s.y)
      const [w, h] = SOLID_SIZE[s.texture]
      solids.push(addSolid(this, s.x, s.y, w, h))
    })

    const npcDef = STAGES[this.cfg.stage].npc
    this.npc = new NPC(this, { id: npcDef.id, name: npcDef.name, texture: npcDef.texture, x: npcDef.x, y: npcDef.y })
    this.npc.setInteractive({ useHandCursor: true })
    solids.push(this.npc.solid)

    this.portal = this.add.image(this.cfg.portal.x, this.cfg.portal.y, 'portal').setOrigin(0.5, 1).setDepth(this.cfg.portal.y).setAlpha(0.28).setTint(0x555555)
    this.portalLabel = this.add
      .text(this.cfg.portal.x, this.cfg.portal.y - 96, 'Locked', { fontFamily: 'LCPixel, monospace', fontSize: '12px', color: '#9fb6c8', stroke: '#000', strokeThickness: 4 })
      .setOrigin(0.5, 1)
      .setDepth(99990)

    this.player = new Player(this, this.cfg.spawn.x, this.cfg.spawn.y, this.registry.get('character') ?? 'steve')
    this.physics.add.collider(this.player, solids)

    this.prompt = this.add
      .text(0, 0, 'Press E or tap to talk', { fontFamily: 'LCPixel, monospace', fontSize: '12px', color: '#f7b928', stroke: '#000', strokeThickness: 4 })
      .setOrigin(0.5, 1)
      .setDepth(99991)
      .setVisible(false)

    this.dark = this.add.rectangle(W / 2, H / 2, W, H, 0x02040c, this.registry.get('dark') ?? 0).setDepth(100000)

    this.keys = createKeys(this)
    this.input.on('pointerdown', this.onPointer, this)

    this.unsubscribe.push(
      gameEvents.on('ui:lock', (locked: boolean) => {
        this.locked = locked
        if (locked) { this.target = null; this.player.halt() }
      }),
      gameEvents.on('dark:set', (alpha: number) => {
        this.tweens.add({ targets: this.dark, fillAlpha: alpha, duration: 1400 })
      }),
      gameEvents.on('stage:complete', () => this.openPortal(true)),
    )
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.off('pointerdown', this.onPointer, this)
      this.unsubscribe.forEach((off) => off())
    })

    if (this.registry.get('stageComplete')) this.openPortal(false)
  }

  private onPointer(pointer: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]): void {
    if (this.locked) return
    if (over.includes(this.npc)) {
      if (isNear(this.player, this.npc, 100)) gameEvents.emit('npc:interact', this.npc.id)
      else this.target = new Phaser.Math.Vector2(this.npc.x, this.npc.y + 30)
      return
    }
    this.target = new Phaser.Math.Vector2(pointer.worldX, Phaser.Math.Clamp(pointer.worldY, this.cfg.walk.minY, this.cfg.walk.maxY))
  }

  private openPortal(animate: boolean): void {
    this.portalOpen = true
    this.portal.clearTint().setAlpha(1)
    this.portalLabel.setText('Next stage').setColor('#4fd8e8')
    this.npc.setMarkerVisible(true)
    if (animate) {
      this.cameras.main.flash(300, 79, 216, 232)
      this.tweens.add({ targets: this.portal, scale: { from: 0.6, to: 1 }, duration: 500, ease: 'Back.out' })
    }
    this.tweens.add({ targets: this.portal, angle: 360, duration: 6000, repeat: -1 })
  }

  update(time: number): void {
    if (!this.player) return
    if (this.locked) { this.player.halt(); return }

    let dir = keyboardDirection(this.keys)
    if (dir.lengthSq() > 0) this.target = null
    else if (this.target) {
      dir = targetDirection(this.player, this.target)
      if (dir.lengthSq() === 0) this.target = null
    }
    this.player.walk(dir, time)
    clampToArea(this.player, this.cfg.walk)

    const near = isNear(this.player, this.npc, 100)
    this.prompt.setVisible(near).setPosition(this.npc.x, this.npc.y - this.npc.height - 38)
    if (near && (Phaser.Input.Keyboard.JustDown(this.keys.e) || Phaser.Input.Keyboard.JustDown(this.keys.space))) {
      gameEvents.emit('npc:interact', this.npc.id)
    }

    if (this.portalOpen && !this.portalLatch && isNear(this.player, this.portal, 56)) {
      this.portalLatch = true
      gameEvents.emit('portal:enter')
    }
  }
}
