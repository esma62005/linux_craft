import Phaser from 'phaser'

export class Boss extends Phaser.GameObjects.Image {
  private idle?: Phaser.Tweens.Tween

  constructor(scene: Phaser.Scene, x: number, y: number, index: number) {
    super(scene, x, y, `boss${index}`)
    scene.add.existing(this)
    this.setScale(1.7)
    this.startIdle()
  }

  private startIdle(): void {
    this.idle?.stop()
    this.idle = this.scene.tweens.add({ targets: this, y: this.y - 14, yoyo: true, repeat: -1, duration: 900, ease: 'Sine.inOut' })
  }

  setBoss(index: number): void {
    this.setTexture(`boss${index}`)
    this.scene.tweens.add({ targets: this, scale: { from: 2.4, to: 1.7 }, duration: 450, ease: 'Back.out' })
    this.scene.cameras.main.shake(300, 0.006)
  }

  /** The player answered correctly. */
  hit(): void {
    this.setTintFill(0xffffff)
    this.scene.time.delayedCall(90, () => this.clearTint())
    this.scene.tweens.add({ targets: this, alpha: { from: 0.35, to: 1 }, duration: 90, repeat: 3 })
    this.scene.cameras.main.shake(160, 0.005)
  }

  /** The player answered wrongly: the boss strikes back. */
  attack(): void {
    this.scene.tweens.add({ targets: this, scale: { from: 1.7, to: 2.3 }, yoyo: true, duration: 160, ease: 'Quad.out' })
    this.scene.cameras.main.flash(220, 255, 40, 20)
    this.scene.cameras.main.shake(260, 0.009)
  }
}
