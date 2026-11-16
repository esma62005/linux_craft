import Phaser from 'phaser'

export interface NpcConfig { id: string; name: string; texture: string; x: number; y: number }

/** A villager with a floating "!" marker and an invisible solid block at its feet. */
export class NPC extends Phaser.GameObjects.Sprite {
  readonly id: string
  readonly solid: Phaser.GameObjects.Rectangle
  private marker: Phaser.GameObjects.Text
  private nameTag: Phaser.GameObjects.Text

  constructor(scene: Phaser.Scene, cfg: NpcConfig) {
    super(scene, cfg.x, cfg.y, cfg.texture)
    this.id = cfg.id
    scene.add.existing(this)
    this.setOrigin(0.5, 1).setDepth(cfg.y)

    this.solid = scene.add.rectangle(cfg.x, cfg.y - 8, 34, 16, 0x000000, 0)
    scene.physics.add.existing(this.solid, true)

    this.marker = scene.add
      .text(cfg.x, cfg.y - this.height - 14, '!', { fontFamily: 'LCPixel, monospace', fontSize: '28px', color: '#f7b928', stroke: '#000', strokeThickness: 5 })
      .setOrigin(0.5, 1)
      .setDepth(99990)
    scene.tweens.add({ targets: this.marker, y: this.marker.y - 8, yoyo: true, repeat: -1, duration: 600, ease: 'Sine.inOut' })

    this.nameTag = scene.add
      .text(cfg.x, cfg.y + 4, cfg.name, { fontFamily: 'LCPixel, monospace', fontSize: '11px', color: '#ffffff', stroke: '#000', strokeThickness: 4 })
      .setOrigin(0.5, 0)
      .setDepth(99990)
  }

  setMarkerVisible(visible: boolean): void {
    this.marker.setVisible(visible)
  }
}
