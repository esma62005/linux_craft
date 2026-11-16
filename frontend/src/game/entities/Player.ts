import Phaser from 'phaser'

export class Player extends Phaser.Physics.Arcade.Sprite {
  readonly speed = 190

  constructor(scene: Phaser.Scene, x: number, y: number, texture: string) {
    super(scene, x, y, texture)
    scene.add.existing(this)
    scene.physics.add.existing(this)
    this.setOrigin(0.5, 1)
    const body = this.body as Phaser.Physics.Arcade.Body
    body.setSize(30, 16, false)
    body.setOffset(10, this.height - 16)
  }

  /** Move in a direction (already normalised) and play a little walking wobble. */
  walk(dir: Phaser.Math.Vector2, time: number): void {
    this.setVelocity(dir.x * this.speed, dir.y * this.speed)
    if (dir.lengthSq() > 0) {
      if (dir.x < -0.1) this.setFlipX(true)
      else if (dir.x > 0.1) this.setFlipX(false)
      this.setAngle(Math.sin(time / 70) * 4)
    } else {
      this.setAngle(0)
    }
    this.setDepth(this.y)
  }

  halt(): void {
    this.setVelocity(0, 0)
    this.setAngle(0)
  }
}
