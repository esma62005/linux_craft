import Phaser from 'phaser'

/** Overlay launched on top of the paused world while the terminal is open: dark glass with falling code. */
export class TerminalScene extends Phaser.Scene {
  private columns: Phaser.GameObjects.Text[] = []
  private speeds: number[] = []

  constructor() {
    super('TerminalScene')
  }

  create(): void {
    const { width, height } = this.scale
    this.columns = []
    this.speeds = []
    this.add.rectangle(width / 2, height / 2, width, height, 0x02060a, 0.8)
    const make = () => Array.from({ length: 12 }, () => '01$#/~.ls'[Math.floor(Math.random() * 9)]).join('\n')
    for (let x = 6; x < width; x += 22) {
      const col = this.add
        .text(x, Math.random() * height, make(), { fontFamily: 'monospace', fontSize: '14px', color: '#2bff6b', lineSpacing: 2 })
        .setAlpha(0.18 + Math.random() * 0.4)
      this.columns.push(col)
      this.speeds.push(30 + Math.random() * 70)
    }
  }

  update(_: number, delta: number): void {
    const { height } = this.scale
    this.columns.forEach((col, i) => {
      col.y += (this.speeds[i] * delta) / 1000
      if (col.y > height) col.y = -col.height
    })
  }
}
