import { BlockType, isSolid } from './BlockRegistry'

export const CHUNK_SIZE = 16
export const CHUNK_HEIGHT = 128

export class Chunk {
  readonly cx: number  // chunk X coordinate (world_x / CHUNK_SIZE)
  readonly cz: number  // chunk Z coordinate
  private data: Uint8Array  // flat array [x][z][y]

  constructor(cx: number, cz: number) {
    this.cx = cx
    this.cz = cz
    this.data = new Uint8Array(CHUNK_SIZE * CHUNK_SIZE * CHUNK_HEIGHT)
  }

  private index(lx: number, y: number, lz: number): number {
    return (lx * CHUNK_SIZE + lz) * CHUNK_HEIGHT + y
  }

  getBlock(lx: number, y: number, lz: number): BlockType {
    if (lx < 0 || lx >= CHUNK_SIZE || lz < 0 || lz >= CHUNK_SIZE || y < 0 || y >= CHUNK_HEIGHT) {
      return BlockType.Air
    }
    return this.data[this.index(lx, y, lz)] as BlockType
  }

  setBlock(lx: number, y: number, lz: number, type: BlockType): void {
    if (lx < 0 || lx >= CHUNK_SIZE || lz < 0 || lz >= CHUNK_SIZE || y < 0 || y >= CHUNK_HEIGHT) {
      return
    }
    this.data[this.index(lx, y, lz)] = type
  }

  isSolidAt(lx: number, y: number, lz: number): boolean {
    return isSolid(this.getBlock(lx, y, lz))
  }

  /** World X of the chunk's origin block */
  get worldX(): number { return this.cx * CHUNK_SIZE }
  /** World Z of the chunk's origin block */
  get worldZ(): number { return this.cz * CHUNK_SIZE }
}
