import Phaser from 'phaser'
import { STAGES } from '../data/stages'

/** Stops every running scene and starts the one that belongs to the stage. */
export function startStage(game: Phaser.Game, stage: number): void {
  const key = STAGES[stage].scene
  game.registry.set('stage', stage)
  game.scene.getScenes(true).forEach((s) => {
    if (s.scene.key !== key) game.scene.stop(s.scene.key)
  })
  game.scene.start(key)
}
