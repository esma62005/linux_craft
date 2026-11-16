import { WorldScene } from './WorldScene'

export class TowerScene extends WorldScene {
  constructor() {
    super({
      key: 'TowerScene', stage: 2, bg: 'bg_tower',
      walk: { minX: 40, maxX: 920, minY: 410, maxY: 515 },
      spawn: { x: 110, y: 470 }, portal: { x: 860, y: 450 },
      solids: [
        { texture: 'crate', x: 280, y: 430 },
        { texture: 'rock', x: 700, y: 510 },
      ],
    })
  }
}
