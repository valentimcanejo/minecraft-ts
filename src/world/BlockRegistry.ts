export const enum BlockType {
  Air = 0,
  Grass = 1,
  Dirt = 2,
  Stone = 3,
  Sand = 4,
  Wood = 5,
  Leaves = 6,
  Bedrock = 7,
}

export interface BlockDef {
  name: string
  // UV tile indices [col, row] for each face: [top, bottom, side] or [all]
  // Texture atlas is 4x4 tiles (16 tiles total)
  topUV: [number, number]
  bottomUV: [number, number]
  sideUV: [number, number]
  solid: boolean
  color: number  // fallback color while no texture atlas
}

export const BLOCKS: Record<BlockType, BlockDef> = {
  [BlockType.Air]: {
    name: 'Air',
    topUV: [0, 0], bottomUV: [0, 0], sideUV: [0, 0],
    solid: false,
    color: 0x000000,
  },
  [BlockType.Grass]: {
    name: 'Grass',
    topUV: [0, 0], bottomUV: [1, 0], sideUV: [2, 0],
    solid: true,
    color: 0x4a7c3f,
  },
  [BlockType.Dirt]: {
    name: 'Dirt',
    topUV: [1, 0], bottomUV: [1, 0], sideUV: [1, 0],
    solid: true,
    color: 0x8b5e3c,
  },
  [BlockType.Stone]: {
    name: 'Stone',
    topUV: [3, 0], bottomUV: [3, 0], sideUV: [3, 0],
    solid: true,
    color: 0x888888,
  },
  [BlockType.Sand]: {
    name: 'Sand',
    topUV: [0, 1], bottomUV: [0, 1], sideUV: [0, 1],
    solid: true,
    color: 0xd4c07a,
  },
  [BlockType.Wood]: {
    name: 'Wood',
    topUV: [1, 1], bottomUV: [1, 1], sideUV: [2, 1],
    solid: true,
    color: 0x6b4c2a,
  },
  [BlockType.Leaves]: {
    name: 'Leaves',
    topUV: [3, 1], bottomUV: [3, 1], sideUV: [3, 1],
    solid: true,
    color: 0x2d6e1e,
  },
  [BlockType.Bedrock]: {
    name: 'Bedrock',
    topUV: [0, 2], bottomUV: [0, 2], sideUV: [0, 2],
    solid: true,
    color: 0x333333,
  },
}

export function isSolid(block: BlockType): boolean {
  return BLOCKS[block]?.solid ?? false
}
