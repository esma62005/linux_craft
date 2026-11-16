import Phaser from 'phaser'

type Key = Phaser.Input.Keyboard.Key

export interface Keys { up: Key; down: Key; left: Key; right: Key; w: Key; a: Key; s: Key; d: Key; e: Key; space: Key }

/** Keys are registered WITHOUT capture, so typing in the terminal input is never blocked. */
export function createKeys(scene: Phaser.Scene): Keys {
  return scene.input.keyboard!.addKeys(
    { up: 'UP', down: 'DOWN', left: 'LEFT', right: 'RIGHT', w: 'W', a: 'A', s: 'S', d: 'D', e: 'E', space: 'SPACE' },
    false,
  ) as Keys
}

export function keyboardDirection(keys: Keys): Phaser.Math.Vector2 {
  const dir = new Phaser.Math.Vector2(0, 0)
  if (keys.left.isDown || keys.a.isDown) dir.x -= 1
  if (keys.right.isDown || keys.d.isDown) dir.x += 1
  if (keys.up.isDown || keys.w.isDown) dir.y -= 1
  if (keys.down.isDown || keys.s.isDown) dir.y += 1
  return dir.normalize()
}

/** Direction towards a tapped point (touch / mouse), zero when close enough. */
export function targetDirection(from: { x: number; y: number }, target: Phaser.Math.Vector2): Phaser.Math.Vector2 {
  const dir = new Phaser.Math.Vector2(target.x - from.x, target.y - from.y)
  return dir.length() > 6 ? dir.normalize() : dir.set(0, 0)
}
