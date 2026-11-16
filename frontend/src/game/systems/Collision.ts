import Phaser from 'phaser'

export interface WalkArea { minX: number; maxX: number; minY: number; maxY: number }

export const isNear = (a: { x: number; y: number }, b: { x: number; y: number }, dist: number): boolean =>
  Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y) <= dist

export const clampToArea = (p: { x: number; y: number }, area: WalkArea): void => {
  p.x = Phaser.Math.Clamp(p.x, area.minX, area.maxX)
  p.y = Phaser.Math.Clamp(p.y, area.minY, area.maxY)
}

/** An invisible static block (trees, rocks) that the player cannot walk through. */
export function addSolid(scene: Phaser.Scene, x: number, y: number, w: number, h: number): Phaser.GameObjects.Rectangle {
  const block = scene.add.rectangle(x, y - h / 2, w, h, 0x000000, 0)
  scene.physics.add.existing(block, true)
  return block
}
