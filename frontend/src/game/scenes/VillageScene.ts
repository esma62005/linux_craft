import { WorldScene } from './WorldScene'

export class VillageScene extends WorldScene {
  constructor() {
    super({
      key: 'VillageScene', stage: 0, bg: 'bg_village',
      walk: { minX: 40, maxX: 920, minY: 410, maxY: 515 },
      spawn: { x: 110, y: 470 }, portal: { x: 860, y: 450 },
      solids: [
        { texture: 'tree', x: 250, y: 420 },
        { texture: 'tree', x: 700, y: 416 },
        { texture: 'rock', x: 400, y: 510 },
      ],
    })
  }
}
