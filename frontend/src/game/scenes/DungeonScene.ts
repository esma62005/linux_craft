import { WorldScene } from './WorldScene'

export class DungeonScene extends WorldScene {
  constructor() {
    super({
      key: 'DungeonScene', stage: 1, bg: 'bg_cave',
      walk: { minX: 40, maxX: 920, minY: 410, maxY: 515 },
      spawn: { x: 110, y: 470 }, portal: { x: 860, y: 450 },
      solids: [
        { texture: 'rock', x: 260, y: 425 },
        { texture: 'crate', x: 350, y: 505 },
        { texture: 'rock', x: 690, y: 420 },
      ],
    })
  }
}
